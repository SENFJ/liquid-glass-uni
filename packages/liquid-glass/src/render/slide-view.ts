import { slidePose } from './slide-shape'
// View-layer adapter of bilalgursen/liquid-glass@240f035 (MIT).
// Its track, membrane, optical uniforms and masks follow glass-slide-to-confirm.tsx.
import { drawAround, drawDom } from '../components/dom-snapshot'
import {
  clamp,
  getGlassEngine,
  lerp,
  mixRgb,
  smooth,
  surfaceColorOf,
  type GlassView,
  type Rgb,
} from './engine'
import { createSlideMotion, slidePath as markPath, HINT_EVERY, type SlideOptions } from './slide-motion'
import { installGlassStyles } from './host'
import { setScale, setTranslate } from './view-platform'

const OPTION_UNITS = 80,
  OPTICS = (OPTION_UNITS * 1.35) / 120,
  SWELL = 0.12
const OVERFLOW = 16
const FILL_BULGE = 0.8,
  NECK_SLOPE = 0.2,
  NECK_PINCH = 0.74,
  FILL_SHOWN = 6,
  REST = 'inset(8px 0 round 999px)'
const SWAP_SCALE = 0.25,
  SWAP_BLUR = 4,
  SHIMMER = { reach: 75, seconds: 2, spread: 2 }

export function mountSlide(marker: HTMLElement, initial: SlideOptions, confirm: () => void) {
  const root = marker.closest<HTMLElement>('[data-glass-confirm]')
  if (!root) return
  installGlassStyles()
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'position:absolute;z-index:30;max-width:none;pointer-events:none;width:0;height:0'
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const part = (name: string) => root.querySelector<HTMLElement>(`[data-glass-slide="${name}"]`)
  const track = part('track')
  const bed = part('bed')
  const label = part('label')
  const fill = part('fill')
  const copy = part('copy')
  const status = part('status')
  const thumb = part('thumb')
  const disc = part('disc')
  const done = part('done')
  const mark = part('mark')
  const glyph = part('glyph')
  const spinner = part('spinner')
  const check = part('check')
  if (
    !track ||
    !bed ||
    !label ||
    !fill ||
    !copy ||
    !status ||
    !thumb ||
    !disc ||
    !done ||
    !mark ||
    !spinner ||
    !check
  )
    return
  // The default chevron bends into the check; a custom `icon` fades to it instead.
  root.prepend(canvas)
  function stroke(container: HTMLElement, role: 'ink' | 'check' | 'spinner') {
    const ns = 'http://www.w3.org/2000/svg',
      svg = document.createElementNS(ns, 'svg'),
      path = document.createElementNS(ns, 'path')
    svg.setAttribute('viewBox', '0 0 24 24')
    svg.style.cssText = 'display:block;width:var(--slide-icon);height:var(--slide-icon)'
    for (const [name, value] of Object.entries({
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': role === 'spinner' ? '2.5' : '2.25',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    }))
      svg.setAttribute(name, value)
    if (role === 'ink') path.setAttribute('data-glass-slide', 'ink')
    if (role === 'spinner') svg.setAttribute('data-glass-spin', '')
    path.setAttribute(
      'd',
      role === 'spinner' ? 'M21 12a9 9 0 1 1-6.22-8.56' : markPath(role === 'check' ? 1 : 0),
    )
    svg.appendChild(path)
    container.appendChild(svg)
    return svg
  }
  const marksAdded = [stroke(check, 'check'), stroke(spinner, 'spinner')]
  if (glyph && !initial.customIcon) marksAdded.push(stroke(glyph, 'ink'))
  const ink = mark.querySelector('[data-glass-slide="ink"]')
  const checkPath = check.querySelector('path')
  let engine =
    typeof ResizeObserver === 'function' && typeof IntersectionObserver === 'function'
      ? getGlassEngine()
      : null
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  // Geometry (CSS px): track width and height, thumb diameter and inset, the thumb's travel.
  let W = 0
  let h = 0
  let d = 0
  let pad = 0
  let travel = 1
  let color: Rgb = [1, 1, 1]
  /** The fill's colour: the glass takes it on a success. */
  let fillColor: Rgb = [0.2, 0.57, 1]
  let surface: Rgb = [1, 1, 1]

  const motion = createSlideMotion(initial, confirm, () =>
    engine?.light(view, { on: disc, press: true, brief: true }),
  )
  const { press, spin, dissolve, morph, swap } = motion
  let lensOn = false,
    valueNow = '',
    stretchX = 1,
    stretchY = 1,
    shown = 0,
    margin = 8,
    rim = 8,
    shaped = false,
    bulged = false,
    fillVeil = '',
    marks = ''
  // The label's shimmer: its band runs while the label shows (not once the track has drawn in,
  // nor out of view, nor with reduced motion).
  let faded = false
  let shimmering = false
  let bands: Animation[] = []
  const syncShimmer = () => {
    const band = part('band')
    const lit = band?.firstElementChild
    const on =
      !!band &&
      !!lit &&
      typeof band.animate === 'function' &&
      motion.options.shimmers &&
      view.visible &&
      !faded &&
      !reduced.matches
    if (on === shimmering) return
    shimmering = on
    bands.forEach((one) => one.cancel())
    bands = []
    if (!on || !band || !lit) return
    // The band and the lit label under it move against each other: the label stays where it is.
    const to = `translateX(${SHIMMER.reach}%)`
    const from = `translateX(${-SHIMMER.reach}%)`
    const timing = { duration: SHIMMER.seconds * 1000, iterations: Infinity }
    bands = [
      band.animate({ transform: [from, to] }, timing),
      lit.animate({ transform: [to, from] }, timing),
    ]
  }
  /**
   * The band in the glass's picture of the track. The picture cannot see a mask, so the band is
   * left out of it and painted here: the lit label, cut to where the band is now, and only ahead
   * of the fill, which covers the label behind the thumb.
   *
   * The lit label itself is the same on every frame: only the band moves over it. So its picture
   * is taken once, kept (`litPicture`), and copied out for each frame before the band's shape is
   * cut from the copy. It is taken again when anything it is drawn from changes: its size, its
   * text, its colour or font, the page's language, a font that has loaded, or the colours read
   * again (a theme). On a thumb that is dragged this is one picture of the track a frame, not two.
   */
  let scratch: HTMLCanvasElement | null = null
  let litPicture: HTMLCanvasElement | null = null
  let litKey = ''
  const forgetLit = () => void (litKey = '')
  const paintBand = (back: CanvasRenderingContext2D, origin: DOMRect) => {
    const band = shimmering ? part('band') : null
    const lit = band?.firstElementChild
    if (!band || !lit) return
    const at = lit.getBoundingClientRect()
    const lane = band.getBoundingClientRect()
    const wide = Math.ceil(at.width)
    const tall = Math.ceil(at.height)
    const pen = (scratch ??= document.createElement('canvas')).getContext('2d')
    const ink = (litPicture ??= document.createElement('canvas')).getContext('2d')
    if (!pen || !ink || !wide || !tall) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    scratch.width = Math.ceil(wide * dpr)
    scratch.height = Math.ceil(tall * dpr)
    const look = getComputedStyle(lit)
    // (Its size in whole px: the box it is read from moves with the band, and its width wavers in the fourth decimal as it does.)
    const key = `${wide}|${tall}|${dpr}|${lit.textContent}|${look.color}|${look.font}|${look.letterSpacing}|${look.textTransform}|${look.direction}|${document.documentElement.lang}`
    if (key !== litKey) {
      litKey = key
      litPicture.width = scratch.width
      litPicture.height = scratch.height
      ink.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawDom(ink, lit, { origin: at })
    }
    pen.drawImage(litPicture, 0, 0)
    pen.setTransform(dpr, 0, 0, dpr, 0, 0)
    const mid = lane.left + lane.width / 2 - at.left
    const half = SHIMMER.spread * (lit.textContent ?? '').length
    const light = pen.createLinearGradient(mid - half, 0, mid + half, 0)
    light.addColorStop(0, 'rgba(0,0,0,0)')
    light.addColorStop(0.5, '#000')
    light.addColorStop(1, 'rgba(0,0,0,0)')
    pen.globalCompositeOperation = 'destination-in'
    pen.fillStyle = light
    pen.fillRect(0, 0, wide, tall)
    back.save()
    if (fillVeil !== 'hidden') {
      const ahead = fill.getBoundingClientRect().right - origin.left
      back.beginPath()
      back.rect(ahead, -1e4, 2e4, 2e4)
      back.clip()
    }
    back.globalAlpha = Number(label.style.opacity || 1)
    back.drawImage(scratch, at.left - origin.left, at.top - origin.top, wide, tall)
    back.restore()
  }

  const measure = () => {
    W = root.offsetWidth
    h = root.offsetHeight
    d = thumb.offsetWidth
    pad = (h - d) / 2
    travel = Math.max(1, W - h)
    margin = Math.max(0, -bed.offsetTop)
    rim = Math.max(0, pad - fill.offsetTop)
    root.style.setProperty('--glass-slide-ink', getComputedStyle(fill).color)
    copy.style.width = `${W - h}px`
    motion.size(W, h, d)
    if (engine) {
      const c = engine.resolveColor(getComputedStyle(disc).backgroundColor)
      color = [c[0], c[1], c[2]]
      const f = engine.resolveColor(getComputedStyle(done).backgroundColor)
      fillColor = [f[0], f[1], f[2]]
      const page = engine.resolveColor(surfaceColorOf(root.parentElement))
      surface = [page[0], page[1], page[2]]
    }
  }

  /** Writes the springs to the DOM: thumb, fill, both labels, the retreating track. */
  const write = () => {
    const pose = slidePose(motion, h)
    const { p, c, off, r, at, back, tailAt, headAt, gap, shift, lead, stretch, amp, reach } = pose
    shown = pose.shown
    stretchX = pose.stretchX
    stretchY = pose.stretchY
    setScale(disc, stretchX, stretchY)
    const fade = String(+pose.fade.toFixed(3))
    setTranslate(thumb, shown, 0)
    track.style.left = `${(off - lead).toFixed(2)}px`
    track.style.right = `${(-stretch).toFixed(2)}px`
    setTranslate(fill, off + back, 0)
    fill.style.width = `${(Math.max(tailAt, headAt) + d).toFixed(2)}px`
    // The fill's outline: the tail's pill and the thumb's disc, joined by a bridge that thins as
    // they pull apart. Its long edges rise with the track's bell, a little less.
    const lift = amp * FILL_BULGE
    if (gap > 0.5 || lift > 0.02) {
      const a = tailAt + r
      const b = headAt + r
      const rise = (at: number) => lift * Math.exp(-(((at - b) / reach) ** 2))
      const steps = Math.max(1, Math.round((a - r) / 6))
      let upper = ''
      let lower = ''
      for (let i = 0; i <= steps; i++) {
        const at = r + ((a - r) * i) / steps
        const up = rise(at)
        upper += `L${at.toFixed(1)} ${(rim - up).toFixed(2)}`
        lower = `L${at.toFixed(1)} ${(rim + d + up).toFixed(2)}${lower}`
      }
      let end = a
      let over = ''
      let under = ''
      if (gap > 0.5) {
        const waist = Math.min(NECK_SLOPE * gap, NECK_PINCH * r)
        const mid = (a + gap / 2).toFixed(1)
        const top = (rim + waist).toFixed(2)
        const low = (rim + d - waist).toFixed(2)
        over = `C${mid} ${top} ${mid} ${top} ${b.toFixed(1)} ${(rim - rise(b)).toFixed(2)}`
        under = `C${mid} ${low} ${mid} ${low} ${a.toFixed(1)} ${(rim + d + rise(a)).toFixed(2)}`
        end = b
      }
      const first = rise(r)
      const last = rise(end)
      const cap = (by: number) => `A${r} ${(r + by).toFixed(2)} 0 0 1 `
      fill.style.clipPath = `path('M${r} ${(rim - first).toFixed(2)}${upper}${over}${cap(last)}${end.toFixed(1)} ${(rim + d + last).toFixed(2)}${under}${lower}${cap(first)}${r} ${(rim - first).toFixed(2)}Z')`
      shaped = true
    } else if (shaped) {
      fill.style.clipPath = REST
      shaped = false
    }
    // Lying only under the thumb, the fill would just fringe its edge: under the flat disc it
    // waits hidden, and under the glass it shows only as far as the glass is clear, so the
    // frosting lens never rims itself in blue. It comes out over its first few pixels of reach.
    const out = Math.max(tailAt, headAt) - 0.5
    // A bare track (`fill={false}`) never shows it.
    const show = motion.options.fill ? lerp(lensOn ? clamp(press.x) : 0, 1, clamp(out / FILL_SHOWN)) : 0
    const veil = show < 0.01 ? 'hidden' : show > 0.99 ? '' : String(+show.toFixed(3))
    if (veil !== fillVeil) {
      fillVeil = veil
      fill.style.visibility = veil === 'hidden' ? 'hidden' : ''
      fill.style.opacity = veil === 'hidden' ? '' : veil
    }
    // The track's outline: a pill whose long edges rise in a bell around the thumb.
    const width = W - off + lead + stretch
    if (amp > 0.02 && width - h > 1) {
      const R = h / 2
      const centre = pad + shown + d / 2 - off + lead
      const rise = (at: number) => amp * Math.exp(-(((at - centre) / reach) ** 2))
      const steps = Math.max(2, Math.round((width - h) / 6))
      let upper = ''
      let lower = ''
      for (let i = 0; i <= steps; i++) {
        const at = R + ((width - h) * i) / steps
        const up = rise(at)
        upper += `L${at.toFixed(1)} ${(margin - up).toFixed(2)}`
        lower = `L${at.toFixed(1)} ${(margin + h + up).toFixed(2)}${lower}`
      }
      const start = rise(R)
      const end = rise(width - R)
      const cap = (by: number) => `A${R} ${(R + by).toFixed(2)} 0 0 1 `
      bed.style.clipPath = `path('M${R} ${(margin - start).toFixed(2)}${upper}${cap(end)}${(width - R).toFixed(1)} ${(margin + h + end).toFixed(2)}${lower}${cap(start)}${R} ${(margin - start).toFixed(2)}Z')`
      bulged = true
    } else if (bulged) {
      bed.style.clipPath = REST
      bulged = false
    }
    setTranslate(label, shift, 0)
    label.style.opacity = fade
    faded = +fade < 0.01
    // The copy on the fill stays exactly over the label, wherever the fill starts.
    setTranslate(copy, shift - off - back, 0)
    copy.style.opacity = fade
    status.style.opacity = String(+smooth(0.5, 1, c).toFixed(3))
    const s = +clamp(spin.x).toFixed(3)
    const u = +clamp(dissolve.x).toFixed(3)
    const k = +clamp(morph.x).toFixed(3)
    // How far the check has taken the icon's place.
    const v = +clamp(swap.x).toFixed(3)
    const next = `${s} ${u} ${k} ${v} ${lensOn}`
    if (next !== marks) {
      marks = next
      // Without the glass the success colour comes in a little ahead of the disc's fading, and
      // leaves a little after it. With the glass, the glass itself takes the fill's colour.
      done.style.opacity = lensOn ? '0' : String(+Math.sqrt(u).toFixed(3))
      // The grey track gives way under it, so no grey rim shows around the disc.
      bed.style.opacity = u > 0 ? String(+(1 - u).toFixed(3)) : ''
      // Left to its classes until it dissolves, so the glass can still hide it.
      disc.style.opacity = u > 0 && !lensOn ? String(+(1 - u).toFixed(3)) : ''
      mark.style.opacity = String(+((1 - s) * (1 - v)).toFixed(3))
      spinner.style.opacity = String(s)
      check.style.opacity = String(+((1 - s) * v).toFixed(3))
      if (ink && checkPath) {
        const d = markPath(k)
        ink.setAttribute('d', d)
        checkPath.setAttribute('d', d)
      } else if (glyph) {
        // A custom icon and the check swap in place: one shrinks, blurs and fades as the other comes in.
        const leave = v > 0 && v < 1
        setScale(glyph, leave ? lerp(1, SWAP_SCALE, v) : 1)
        glyph.style.filter = leave ? `blur(${+(SWAP_BLUR * v).toFixed(2)}px)` : ''
        setScale(check, leave ? lerp(SWAP_SCALE, 1, v) : 1)
        check.style.filter = leave ? `blur(${+(SWAP_BLUR * (1 - v)).toFixed(2)}px)` : ''
      }
    }
    const now = String(Math.round(p * 100))
    if (now !== valueNow) root.setAttribute('aria-valuenow', (valueNow = now))
  }

  const stopLens = () => {
    if (!lensOn) return
    lensOn = false
    press.x = press.v = 0
    delete root.dataset.glassMoving
    delete root.dataset.glassTraveling
    view.dirty = true
  }
  const startLens = () => {
    if (lensOn || !engine || !view.visible || reduced.matches) return
    measure()
    lensOn = true
  }

  const tick = (dt: number, still: boolean) => {
    if (still) stopLens()
    const { moving, clear } = motion.step(dt, still, lensOn)
    if (lensOn) {
      if (!clear) delete root.dataset.glassTraveling
      else if ('glassMoving' in root.dataset) root.dataset.glassTraveling = ''
    }
    write()
    syncShimmer()
    return moving || (shimmering && lensOn && press.x > 0.05)
  }
  let raf = 0
  let last = 0
  const loop = (now: number) => {
    raf = 0
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
    last = now
    if (tick(dt, reduced.matches)) raf = requestAnimationFrame(loop)
    else last = 0
  }
  const wake = () => {
    if (engine) engine.wake()
    else if (!raf) raf = requestAnimationFrame(loop)
  }

  const view: GlassView = {
    canvas,
    ctx,
    dirty: false,
    visible: false,
    step: tick,
    lens: (refresh) => {
      if (!lensOn || !engine) return null
      // A theme switch (or anything else that asks for the colours again): the thumb is glass at
      // rest too, so it re-reads its own colour, the fill's and the page's here.
      if (refresh) {
        measure()
        forgetLit()
      }
      const p = clamp(press.x, -0.12, 1.15)
      const pc = clamp(press.x)
      const frost = 1 - pc
      // Room for the thumb's shadow on either side: its far, soft part reaches about 0.6 of the
      // thumb's width past its edge while it is held, and the canvas fades out over its last 14 px.
      // A thumb that ended in success is lit past its edge (the engine's halo, which fades over
      // some 70 px): the canvas keeps that much more room, or the light would be cut off square
      // a little above the thumb. It is made as the slide ends, not as the success shows: a
      // canvas that changes size takes its picture of the page again, and that must not be the
      // frame the thumb swells on.
      const spill = motion.options.state !== 'idle' ? 72 : 0
      const padX = Math.round(d * 0.75 + 12) + OVERFLOW + spill
      const padTop = Math.round(d * 0.3 + 6) + spill
      const padBottom = Math.round(d * 1.1 + 8) + spill
      const box = root.getBoundingClientRect()
      const cx = pad + shown + d / 2
      const gl = engine
      return {
        left: -padX,
        top: -padTop,
        width: W + 2 * padX,
        height: h + padTop + padBottom,
        unit: d / OPTION_UNITS,
        cx: padX + cx,
        cy: padTop + h / 2,
        hx: (d / 2) * (1 + SWELL * p) * stretchX,
        hy: (d / 2) * (1 + SWELL * p) * stretchY,
        radius: 999,
        bodyX: 0,
        bevel: lerp(OPTION_UNITS * 0.42, 62 * OPTICS, pc),
        shadow: 0.12 * lerp(0.55, 1, pc),
        shadowSoftness: 34 * OPTICS * lerp(0.6, 1, pc),
        shadowOffset: 22 * OPTICS * lerp(0.5, 1, pc),
        strength: 1,
        color: mixRgb(color, fillColor, clamp(dissolve.x)),
        surface,
        edgeClear: 0,
        refraction: {
          // What lies beneath the thumb: the track, the label and the fill.
          paint: (back) => {
            back.translate(padX, padTop)
            drawDom(back, root, {
              origin: box,
              skip: (el) =>
                el === canvas || el === thumb || (el as HTMLElement).dataset.glassSlide === 'band',
              onStale: () => {
                view.dirty = true
                gl.wake()
              },
            })
            paintBand(back, box)
          },
          refract: lerp(6, 37, pc) * OPTICS * lerp(0.06, 1, pc),
          magnify: 0.12 * pc,
          dispersion: 0.12 * pc,
          blurCenter: lerp(0.35, 4, frost),
          blurEdge: lerp(2.2, 4, frost),
          frost,
          // The track is painted whole on every frame the thumb moves, and the thumb reads only
          // what lies around it: only that part is uploaded.
          part: true,
        },
        cursorLight: true,
        pointerLight: true,
        // With `mirror`, what the thumb's rim mirrors while it is held (clear): the page around the track.
        reflection: motion.options.mirror
          ? {
              height: d,
              paint: (around, reach) => {
                drawAround(
                  around,
                  document.body,
                  {
                    left: box.left - padX,
                    top: box.top - padTop,
                    width: W + 2 * padX,
                    height: h + padTop + padBottom,
                  },
                  reach,
                  {
                    skip: (el) => el === canvas || el === thumb || el.hasAttribute('data-glass-skip'),
                    onStale: () => {
                      view.dirty = true
                      gl.wake()
                    },
                  },
                )
              },
            }
          : undefined,
        screenX: box.left + cx,
        screenY: box.top + h / 2,
      }
    },
    // The flat disc hides only once the lens has drawn its first frame. The icon takes the
    // fill's text colour only while the glass is clear, never on the frosted glass at rest.
    drawn: () => {
      if (!lensOn || 'glassMoving' in root.dataset) return
      root.dataset.glassMoving = ''
      if (motion.input !== 'none' || press.x > 0.05) root.dataset.glassTraveling = ''
    },
    // The GPU context is gone: the plain disc takes over, on our own loop.
    lost: () => {
      engine = null
      stopLens()
      wake()
    },
  }

  let left = 0
  const down = (e: PointerEvent) => {
    if (e.button !== 0) return
    left = root.getBoundingClientRect().left
    if (!motion.down(e.pointerId, e.clientX - left, e.timeStamp)) return
    try {
      root.setPointerCapture(e.pointerId)
    } catch {}
    root.style.cursor = 'grabbing'
    startLens()
    wake()
  }
  // Older embedded WebViews may expose TouchEvent without PointerEvent.
  let touchId: number | undefined
  const pick = (e: TouchEvent) =>
    Array.from(e.changedTouches).find((t) => touchId === undefined || t.identifier === touchId)
  const touchDown = (e: TouchEvent) => {
    if (touchId !== undefined) return
    const t = pick(e)
    if (!t) return
    left = root.getBoundingClientRect().left
    if (motion.down(t.identifier, t.clientX - left, e.timeStamp)) {
      touchId = t.identifier
      startLens()
      wake()
    }
  }
  const touchMove = (e: TouchEvent) => {
    const t = pick(e)
    if (t && touchId === t.identifier && motion.move(t.identifier, t.clientX - left, e.timeStamp)) wake()
  }
  const touchUp = (e: TouchEvent) => {
    const t = pick(e)
    if (t && touchId === t.identifier) {
      motion.up(t.identifier, e.timeStamp, e.type === 'touchcancel')
      touchId = undefined
      wake()
    }
  }
  const touchOnly = typeof PointerEvent === 'undefined'
  const move = (e: PointerEvent) => {
    if (motion.move(e.pointerId, e.clientX - left, e.timeStamp)) {
      if (motion.input !== 'drag') root.style.cursor = ''
      wake()
    }
  }
  const up = (e: PointerEvent) => {
    if (motion.up(e.pointerId, e.timeStamp, e.type !== 'pointerup')) {
      root.style.cursor = ''
      wake()
    }
  }
  const keyDown = (e: KeyboardEvent) => {
    if (motion.key(e.key, e.repeat)) {
      e.preventDefault()
      startLens()
      wake()
    }
  }
  const keyUp = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      motion.releaseKey()
      wake()
    }
  }
  const blur = () => {
    touchId = undefined
    motion.cancel()
    root.style.cursor = ''
    wake()
  }
  const visibility = () => {
    if (document.hidden) blur()
  }
  const resize = () => {
    measure()
    write()
    if (lensOn) view.dirty = true
    wake()
  }
  const seen = (visible: boolean) => {
    view.visible = visible
    if (visible) {
      startLens()
      view.dirty = true
      wake()
    }
    syncShimmer()
  }
  const io =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entry]) => seen(entry.isIntersecting))
      : undefined
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : undefined
  if (touchOnly) {
    root.addEventListener('touchstart', touchDown, { passive: true })
    root.addEventListener('touchmove', touchMove, { passive: true })
    root.addEventListener('touchend', touchUp)
    root.addEventListener('touchcancel', touchUp)
  }
  root.addEventListener('pointerdown', down)
  root.addEventListener('pointermove', move)
  root.addEventListener('pointerup', up)
  root.addEventListener('pointercancel', up)
  root.addEventListener('lostpointercapture', up)
  root.addEventListener('keydown', keyDown)
  root.addEventListener('keyup', keyUp)
  root.addEventListener('blur', blur)
  window.addEventListener('blur', blur)
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', visibility)
  document.fonts?.addEventListener('loadingdone', forgetLit)
  io?.observe(root)
  ro?.observe(root)
  const nudge = setInterval(() => {
    if (view.visible && !reduced.matches && !document.hidden && motion.nudge()) wake()
  }, HINT_EVERY)
  measure()
  write()
  engine?.add(view)
  if (!io) seen(true)
  return {
    update(value: SlideOptions) {
      motion.update(value)
      syncShimmer()
      wake()
    },
    dispose() {
      engine?.remove(view)
      cancelAnimationFrame(raf)
      clearInterval(nudge)
      bands.forEach((a) => a.cancel())
      io?.disconnect()
      ro?.disconnect()
      window.removeEventListener('blur', blur)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', visibility)
      document.fonts?.removeEventListener('loadingdone', forgetLit)
      if (touchOnly) {
        root.removeEventListener('touchstart', touchDown)
        root.removeEventListener('touchmove', touchMove)
        root.removeEventListener('touchend', touchUp)
        root.removeEventListener('touchcancel', touchUp)
      }
      root.removeEventListener('pointerdown', down)
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerup', up)
      root.removeEventListener('pointercancel', up)
      root.removeEventListener('lostpointercapture', up)
      root.removeEventListener('keydown', keyDown)
      root.removeEventListener('keyup', keyUp)
      root.removeEventListener('blur', blur)
      root.style.cursor = ''
      delete root.dataset.glassMoving
      delete root.dataset.glassTraveling
      root.style.removeProperty('--glass-slide-ink')
      canvas.remove()
      marksAdded.forEach((el) => el.remove())
    },
  }
}
