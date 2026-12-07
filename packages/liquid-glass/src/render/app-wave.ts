import { drawDom } from '../components/dom-snapshot'
import { surfaceColorOf } from './engine'
import { nativeWave } from './native-wave'
import type { SweepFrom } from './sweep-tuning'

/** WKWebViews without View Transitions still have the DOM and can draw both scenes into the original lens. */
export async function waveInView(origin: Element, from: SweepFrom, change: () => Promise<void>) {
  if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await change()
    return
  }
  const width = innerWidth,
    height = innerHeight,
    dpr = Math.min(2, devicePixelRatio || 1)
  const canvas = document.createElement('canvas')
  const rect = origin.getBoundingClientRect()
  const flipX = from === 'right',
    flipY = from === 'top'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.setAttribute('data-glass-skip', '')
  canvas.style.cssText =
    'position:fixed;inset:0;z-index:2147483000;pointer-events:none;width:100vw;height:100vh;transform:scale(' +
    (flipX ? -1 : 1) +
    ',' +
    (flipY ? -1 : 1) +
    ')'
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const take = () => {
    const picture = document.createElement('canvas')
    picture.width = canvas.width
    picture.height = canvas.height
    const ctx = picture.getContext('2d')!
    ctx.setTransform(
      flipX ? -dpr : dpr,
      0,
      0,
      flipY ? -dpr : dpr,
      flipX ? picture.width : 0,
      flipY ? picture.height : 0,
    )
    ctx.fillStyle = surfaceColorOf(document.body)
    ctx.fillRect(0, 0, width, height)
    drawDom(ctx, document.body, {
      origin: { left: 0, top: 0 },
      region: { left: 0, top: 0, right: width, bottom: height },
      skip: (el) => el.hasAttribute('data-glass-skip'),
    })
    return picture
  }
  let wave: ReturnType<typeof nativeWave> | undefined
  try {
    wave = nativeWave(canvas, width, height, rect, from)
    wave.setScreen(take(), 'content')
    document.body.appendChild(canvas)
    await change()
    if (document.hidden) return
    wave.setScreen(take(), 'revealed')
    const start = performance.now()
    await new Promise<void>((resolve) => {
      function finish() {
        document.removeEventListener('visibilitychange', finish)
        resolve()
      }
      document.addEventListener('visibilitychange', finish)
      const tick = (now: number) => {
        if (!document.hidden && canvas.isConnected && wave?.draw(now - start)) requestAnimationFrame(tick)
        else finish()
      }
      requestAnimationFrame(tick)
    })
  } catch {
    const ring = document.createElement('div'),
      radius = Math.hypot(width, height)
    ring.setAttribute('aria-hidden', 'true')
    ring.style.cssText =
      'position:fixed;z-index:2147483000;pointer-events:none;box-sizing:border-box;border-radius:50%;border:7px solid #d9d9ff96;box-shadow:0 0 18px #94c4fbaa,inset 0 0 14px #d2aaf49a;left:' +
      (rect.left + rect.width / 2 - radius) +
      'px;top:' +
      (rect.top + rect.height / 2 - radius) +
      'px;width:' +
      2 * radius +
      'px;height:' +
      2 * radius +
      'px;'
    document.body.appendChild(ring)
    try {
      const anim = ring.animate(
        [
          { transform: 'scale(.015)', opacity: 0.8 },
          { transform: 'scale(1)', opacity: 0 },
        ],
        { duration: 760, easing: 'cubic-bezier(.18,.62,.33,1)' },
      )
      anim.onfinish = anim.oncancel = () => ring.remove()
    } catch {
      ring.remove()
    }
    await change()
  } finally {
    canvas.remove()
    wave?.dispose()
  }
}
