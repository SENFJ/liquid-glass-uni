import { createUniforms, fillLens, lensProgram } from './gpu'
// One shared WebGL2 context draws every glass control and copies the result into each control's
// own <canvas>, so a page full of controls never runs into the browser's GPU context limit.
//
// A view supplies its scene as two Canvas2D layers — `bg` (what sits beneath the
// glass: tracks, fills, labels) and `fg` (crisp content above it) — plus one lens in
// design units. The lens shader is a port of the hero slider's glass pass.
//
// Plain WebGL2, no dependencies. It was written on three.js (WebGPURenderer on its WebGL
// backend, the shader as a TSL node graph), and this draws the same pixels: FRAGMENT is the GLSL
// three made of that graph, statement for statement, with its variables given names.
import { HANDED_ON, LIGHT, stepSpring, type Spring } from '../engine'
import type { LensState } from '../physics'
import { glassTokens, type GlassThemeName, type GlassTokens } from './tokens'

export type GlassViewSpec = {
  /** Canvas size in CSS px. */
  width: number
  height: number
  /** CSS px per design unit. */
  unit: number
  /** Advance animation; return true while anything still moves. */
  step?: (dt: number, reducedMotion: boolean) => boolean
  /** Paint both layers (contexts are cleared and scaled to CSS px) and return the lens. */
  draw: (
    bg: CanvasRenderingContext2D,
    fg: CanvasRenderingContext2D,
    tokens: GlassTokens,
    theme: GlassThemeName,
  ) => LensState
  /** 1 = foreground hides inside the clear lens so the refracted backdrop shows (segmented labels). */
  fgUnderLens?: number
  /** Rim highlight leans toward the cursor. Off = fixed studio lighting. */
  cursorLight?: boolean
  /** Redraw every frame even while nothing moves (the naive loop the site's demo compares against). */
  alwaysRender?: boolean
}

/** Running totals for one view: GPU passes and main-thread time spent in them. */
export type GlassViewStats = { renders: number; ms: number }

export type GlassViewHandle = {
  invalidate: () => void
  dispose: () => void
  stats: () => GlassViewStats
}

type View = {
  drawn: boolean
  readiness?: (ok: boolean) => void
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  spec: () => GlassViewSpec
  bgCanvas: HTMLCanvasElement
  fgCanvas: HTMLCanvasElement
  bgTex: WebGLTexture | null
  fgTex: WebGLTexture | null
  u: ReturnType<typeof createUniforms>
  devW: number
  devH: number
  dpr: number
  dirty: boolean
  visible: boolean
  surface: string
  /** Last lens centre in design units, for aiming the cursor light. */
  lensX: number
  lensY: number
  /** Where the cursor light last pointed, in half degrees (9999 = nowhere yet). */
  aim: number
  /** Last lens half size in design units, as drawn (0 while it is hidden). */
  lensHx: number
  lensHy: number
  /** Pointer light (LIGHT in engine.ts): how bright, where from the lens centre (CSS px), and why. */
  light: { glow: Spring; x: number; y: number; press: boolean; key: boolean }
  renders: number
  renderMs: number
}

function makeLayer() {
  const canvas = document.createElement('canvas')
  canvas.width = 2
  canvas.height = 2
  return canvas
}

function themeOf(el: HTMLElement): GlassThemeName {
  // The nearest data-theme wins; otherwise a Tailwind/shadcn-style class="dark" on <html>.
  const scoped = el.closest('[data-theme]')?.getAttribute('data-theme')
  if (scoped) return scoped === 'dark' ? 'dark' : 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

async function createRuntime() {
  const glCanvas = document.createElement('canvas')
  const context = glCanvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  })
  if (!context) throw new Error('WebGL2 is not available')
  const gl = context
  let glW = 0
  let glH = 0
  const gpu = lensProgram(gl)
  const { setUp, upload } = gpu
  let alive = setUp()

  const views = new Set<View>()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  // The loop runs only while a control moves, a view is dirty or the cursor light changes;
  // at rest it stops completely, and whatever can change a control wakes it.
  let raf = 0
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(tick)
  }

  // A lost context takes the program and every texture with it. When it comes back they are
  // made again. The controls restore their interactive CSS surfaces in the meantime.
  glCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    alive = false
    for (const v of views) {
      v.ctx.clearRect(0, 0, v.devW, v.devH)
      if (v.drawn) {
        v.drawn = false
        v.readiness?.(false)
      }
    }
  })
  glCanvas.addEventListener('webglcontextrestored', () => {
    for (const v of views) {
      v.bgTex = v.fgTex = null
      v.dirty = true
    }
    glW = glCanvas.width
    glH = glCanvas.height
    alive = setUp()
    wake()
  })

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      for (const v of views) {
        if (v.canvas === entry.target) {
          v.visible = entry.isIntersecting
          if (v.visible) v.dirty = true
        }
      }
    }
    wake()
  })
  // Theme switches anywhere re-render every view.
  const themeChanged = () => {
    views.forEach((v) => (v.dirty = true))
    wake()
  }
  new MutationObserver(themeChanged).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
    subtree: true,
  })
  // class="dark" is only watched on <html> (a subtree class watch would fire on every re-render).
  new MutationObserver(themeChanged).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  function resizeLayers(v: View, spec: GlassViewSpec) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const devW = Math.max(2, Math.round(spec.width * dpr))
    const devH = Math.max(2, Math.round(spec.height * dpr))
    if (devW === v.devW && devH === v.devH && dpr === v.dpr) return
    v.devW = devW
    v.devH = devH
    v.dpr = dpr
    v.canvas.width = devW
    v.canvas.height = devH
    for (const c of [v.bgCanvas, v.fgCanvas]) {
      c.width = devW
      c.height = devH
    }
  }

  // Cursor light, shared by every view. `mix` fades in on the first move and out when the
  // pointer leaves the window, so touch-only or idle pages keep the original fixed lighting.
  const pointer = { x: 0, y: 0, active: false, moved: false, mix: 0 }
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
      pointer.moved = true
      wake()
    },
    { passive: true },
  )
  // Scrolling moves the controls under a still cursor.
  window.addEventListener(
    'scroll',
    () => {
      pointer.moved = true
      wake()
    },
    { passive: true, capture: true },
  )
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.active = false
    pointer.moved = true
    wake()
  })
  // A control answers a press by writing to the refs its `step` reads, and tells no one:
  // any press or release on the page starts the loop, which stops again if nothing moved.
  for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'pointerout'] as const) {
    window.addEventListener(type, wake, { passive: true, capture: true })
  }

  // Pointer light (LIGHT in engine.ts), as the kit's own engine does it: a held pointer (or
  // Space / Enter on the focused control) lights the glass where the press landed, and the light
  // stays at that point of the glass until it lets go. It follows nothing.
  const beam = { x: 0, y: 0, over: null as EventTarget | null, id: -1 }
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!LIGHT.on || e.pointerId !== beam.id) return
      beam.x = e.clientX
      beam.y = e.clientY
      beam.over = e.target
    },
    { passive: true, capture: true },
  )
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (!LIGHT.on || e.button !== 0 || HANDED_ON.has(e)) return
      beam.x = e.clientX
      beam.y = e.clientY
      beam.over = e.target
      beam.id = e.pointerId
    },
    { passive: true, capture: true },
  )
  const lift = (e: PointerEvent) => {
    if (e.pointerId !== beam.id) return
    beam.id = -1
    for (const v of views) v.light.press = false
  }
  window.addEventListener('pointerup', lift, { passive: true, capture: true })
  window.addEventListener('pointercancel', lift, { passive: true, capture: true })
  const key = (e: KeyboardEvent) => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    const down = e.type === 'keydown'
    if (down && (!LIGHT.on || e.repeat)) return
    const focused = document.activeElement
    for (const v of views) {
      const host = v.canvas.parentElement
      const held = down && !!focused && !!host && (host.contains(focused) || focused.contains(host))
      if (held && !v.light.key && !v.light.press) v.light.x = v.light.y = 0
      v.light.key = held
    }
    wake()
  }
  window.addEventListener('keydown', key, true)
  window.addEventListener('keyup', key, true)
  window.addEventListener(
    'focusout',
    () => {
      for (const v of views) v.light.key = false
      wake()
    },
    true,
  )

  /** Works out and advances a view's pointer light. `changed`: it must be drawn again; `moving`: it still changes. */
  function pointerLight(v: View, spec: GlassViewSpec, dt: number, still: boolean) {
    const l = v.light
    const u = v.u.light
    if (!LIGHT.on && l.glow.x === 0 && u[3] === 0) return { changed: false, moving: false }
    // (Only a held pointer that has not lit this glass yet can light it: no other frame measures it.)
    if (LIGHT.on && v.lensHx > 0 && beam.id !== -1 && !l.press) {
      const rect = v.canvas.getBoundingClientRect()
      const cx = rect.left + v.lensX * spec.unit
      const cy = rect.top + v.lensY * spec.unit
      const host = v.canvas.parentElement
      const over =
        Math.abs(beam.x - cx) <= v.lensHx * spec.unit &&
        Math.abs(beam.y - cy) <= v.lensHy * spec.unit &&
        !!host &&
        beam.over instanceof Node &&
        host.contains(beam.over) &&
        !host.matches(':disabled, [data-disabled], [aria-disabled="true"]')
      if (over) {
        l.press = true
        l.x = beam.x - cx
        l.y = beam.y - cy
      }
    }
    const held = l.press || l.key
    const target = LIGHT.on && held ? LIGHT.press : 0
    let moving = false
    if (still) {
      l.glow.x = target
      l.glow.v = 0
    } else {
      moving = stepSpring(
        l.glow,
        target,
        held
          ? {
              omega: (2 * Math.PI) / Math.max(LIGHT.rise, 0.01),
              zeta: Math.min(1, Math.max(0.05, 1 - LIGHT.riseBounce)),
            }
          : { omega: (2 * Math.PI) / Math.max(LIGHT.fade, 0.01), zeta: 1 },
        dt,
      )
    }
    const shine = Math.min(1, Math.max(0, l.glow.x))
    const strength = themeOf(v.canvas) === 'dark' ? LIGHT.strengthDark : LIGHT.strength
    const span = Math.min(
      Math.max(LIGHT.sizeMin, LIGHT.sizeMax),
      Math.max(LIGHT.sizeMin, LIGHT.size * 2 * Math.max(v.lensHx, v.lensHy) * spec.unit),
    )
    const next =
      shine > 0
        ? [
            l.x / spec.unit,
            l.y / spec.unit,
            span / spec.unit,
            shine * Math.min(1, Math.max(0, strength)),
          ]
        : [0, 0, 1, 0]
    const changed = next[0] !== u[0] || next[1] !== u[1] || next[2] !== u[2] || next[3] !== u[3]
    if (changed) for (let i = 0; i < 4; i++) u[i] = next[i]
    return { changed, moving }
  }

  /** Aims the cursor light. False when it lands where it already was: nothing to draw again. */
  function aimLight(v: View, spec: GlassViewSpec) {
    const rect = v.canvas.getBoundingClientRect()
    const dx = pointer.x - (rect.left + v.lensX * spec.unit)
    const dy = pointer.y - (rect.top + v.lensY * spec.unit)
    const d = Math.hypot(dx, dy)
    // The light turns in half-degree steps (one step is less than a level of rim light on an
    // 8-bit screen): a cursor moving far from a control leaves it as it is.
    const aim = d > 0.5 ? Math.round(Math.atan2(dy, dx) * (360 / Math.PI)) : v.aim
    const mix = spec.cursorLight ? pointer.mix : 0
    const same = mix === v.u.lightMix && (mix === 0 || aim === v.aim)
    if (aim !== v.aim) {
      v.aim = aim
      v.u.lightDir[0] = Math.cos((aim * Math.PI) / 360)
      v.u.lightDir[1] = Math.sin((aim * Math.PI) / 360)
    }
    v.u.lightMix = mix
    return !same
  }

  function present(v: View) {
    if (!alive || !v.bgTex || !v.fgTex) return
    // The shared GL canvas only grows, and each view is drawn into its top-left corner. Sizing
    // it to every view in turn gave it a new drawing buffer for each control on each frame: the
    // costliest call of a page with several controls.
    if (glW < v.devW || glH < v.devH) {
      glW = glCanvas.width = Math.max(glW, v.devW)
      glH = glCanvas.height = Math.max(glH, v.devH)
    }
    gl.viewport(0, glH - v.devH, v.devW, v.devH)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, v.bgTex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, v.fgTex)
    gpu.draw(v.u)
    v.ctx.clearRect(0, 0, v.devW, v.devH)
    v.ctx.drawImage(glCanvas, 0, 0, v.devW, v.devH, 0, 0, v.devW, v.devH)
    if (!v.drawn) {
      v.drawn = true
      v.readiness?.(true)
    }
  }

  function render(v: View, refresh: boolean) {
    const t0 = performance.now()
    const spec = v.spec()
    resizeLayers(v, spec)
    const theme = themeOf(v.canvas)
    const tokens = glassTokens[theme]

    const bg = v.bgCanvas.getContext('2d')!
    const fg = v.fgCanvas.getContext('2d')!
    for (const ctx of [bg, fg]) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, v.devW, v.devH)
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0)
    }
    const lens = spec.draw(bg, fg, tokens, theme)
    if (alive) {
      v.bgTex = upload(v.bgTex, 0, v.bgCanvas, true)
      v.fgTex = upload(v.fgTex, 1, v.fgCanvas, false)
    }

    if (refresh || !v.surface)
      v.surface = getComputedStyle(v.canvas).getPropertyValue('--glass-surface').trim() || tokens.surface
    fillLens(v.u, lens, spec, v.devW, v.devH, v.dpr, tokens, v.surface)
    v.lensX = lens.x
    v.lensY = lens.y
    v.lensHx = lens.visible === false ? 0 : lens.hx * lens.stretchX
    v.lensHy = lens.visible === false ? 0 : lens.hy * lens.stretchY
    aimLight(v, spec)
    present(v)
    v.renders++
    v.renderMs += performance.now() - t0
  }

  let last = 0
  function tick(now: number) {
    raf = 0
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
    last = now
    const mixTarget = pointer.active ? 1 : 0
    const mixBefore = pointer.mix
    pointer.mix = reducedMotion.matches
      ? mixTarget
      : pointer.mix + (mixTarget - pointer.mix) * Math.min(1, dt * 6)
    if (Math.abs(pointer.mix - mixTarget) < 0.002) pointer.mix = mixTarget
    const relight = pointer.moved || pointer.mix !== mixBefore
    pointer.moved = false
    let running = pointer.mix !== mixTarget
    for (const v of views) {
      const spec = v.spec()
      const moving = spec.step?.(dt, reducedMotion.matches) ?? false
      if (moving) running = true
      if (!v.visible) continue
      const lit = pointerLight(v, spec, dt, reducedMotion.matches)
      if (lit.moving) running = true
      if (moving || v.dirty || spec.alwaysRender) {
        const refresh = v.dirty
        v.dirty = false
        render(v, refresh)
        // A naive view asks for another frame always.
        if (spec.alwaysRender) running = true
      } else if (relight && v.devW > 0) {
        // Only the light moved: re-shade with the existing layers, no redraw or upload.
        const spec = v.spec()
        if ((spec.cursorLight && aimLight(v, spec)) || lit.changed) present(v)
      } else if (lit.changed && v.devW > 0) {
        present(v)
      }
    }
    if (running) raf = requestAnimationFrame(tick)
    else last = 0
  }
  wake()

  return {
    async createView(
      canvas: HTMLCanvasElement,
      spec: () => GlassViewSpec,
      readiness?: (ok: boolean) => void,
    ): Promise<GlassViewHandle> {
      const view: View = {
        drawn: false,
        readiness,
        canvas,
        ctx: canvas.getContext('2d', { willReadFrequently: false })!,
        spec,
        bgCanvas: makeLayer(),
        fgCanvas: makeLayer(),
        bgTex: null,
        fgTex: null,
        u: createUniforms(),
        devW: 0,
        devH: 0,
        dpr: 0,
        dirty: true,
        visible: true,
        surface: '',
        lensX: 0,
        lensY: 0,
        aim: 9999,
        lensHx: 0,
        lensHy: 0,
        light: { glow: { x: 0, v: 0 }, x: 0, y: 0, press: false, key: false },
        renders: 0,
        renderMs: 0,
      }
      views.add(view)
      io.observe(canvas)
      resizeLayers(view, spec())
      wake()
      return {
        invalidate: () => {
          view.dirty = true
          wake()
        },
        stats: () => ({ renders: view.renders, ms: view.renderMs }),
        dispose: () => {
          views.delete(view)
          io.unobserve(canvas)
          gl.deleteTexture(view.bgTex)
          gl.deleteTexture(view.fgTex)
        },
      }
    },
  }
}

let runtime: ReturnType<typeof createRuntime> | null = null

/** Lazily creates the shared renderer (client only). */
export function getGlassRuntime() {
  runtime ??= createRuntime()
  return runtime
}
