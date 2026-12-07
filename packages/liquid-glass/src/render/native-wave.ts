import {
  defaultStyle,
  duration,
  makeParticles,
  newFront,
  particleAt,
  rimLumps,
  waveFront,
} from './glass-wave-model'
import { WaveRenderer, type RendererOptions, type ScreenSlot } from './glass-wave-renderer'
import { SWEEP, paletteOf, type SweepFrom } from './sweep-tuning'
import type { Box } from '../logic/platform'

/** Both native backends use the H5 wave field, dispersion, particle trajectories and colour curve. */
export function nativeWave(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  origin: Box | undefined,
  from: SweepFrom,
  options: RendererOptions = {},
) {
  const scale = Math.max(0.6, Math.min(2.2, Math.sqrt((width * height) / (393 * 852))))
  const w = width / scale,
    h = height / scale
  const type = from === 'center' ? 'center' : from === 'left' || from === 'right' ? 'horizontal' : 'vertical'
  const flipX = from === 'right',
    flipY = from === 'top'
  const style = Object.assign(
    defaultStyle(type),
    { anticipation: 0, pull: 0, inhale: 0, gatherGlow: 0, gatherDots: 0, cornerRadius: 0 },
    SWEEP.wave,
  )
  style.palette = paletteOf(SWEEP.colors, SWEEP.palette)
  style.hairlineWidth /= Math.sqrt(scale)
  style.particleSize /= Math.sqrt(scale)
  const x = (origin ? origin.left + origin.width / 2 : width / 2) / scale
  const y = (origin ? origin.top + origin.height / 2 : height / 2) / scale
  const wide = Math.min(w - 48, 345),
    tall = Math.min(h / 2, 240)
  const source =
    type === 'horizontal'
      ? { x: -20, y: y - tall / 2, w: 40, h: tall }
      : type === 'vertical'
        ? { x: x - wide / 2, y: h - 20, w: wide, h: 40 }
        : origin
          ? {
              x: origin.left / scale,
              y: origin.top / scale,
              w: origin.width / scale,
              h: origin.height / scale,
            }
          : { x: x - 29, y: y - 29, w: 58, h: 58 }
  const renderer = new WaveRenderer(canvas, { alpha: true, ...options })
  if (!renderer.ok) throw new Error('Wave canvas unavailable')
  const front = newFront(),
    particles = makeParticles(style),
    total = duration(style)
  const dots = { data: new Float32Array(particles.length * 3), count: 0 },
    spot = { x: 0, y: 0, a: 0 }
  return {
    flipX,
    flipY,
    setScreen(image: HTMLCanvasElement, slot: ScreenSlot) {
      renderer.setScreen(image, w, h, style.blur, slot)
    },
    hold(box: Pick<Box, 'left' | 'top' | 'width' | 'height'>) {
      const sx = canvas.width / width,
        sy = canvas.height / height
      const x = flipX ? width - box.left - box.width : box.left
      const y = flipY ? box.top : height - box.top - box.height
      renderer.holdContent(
        Math.round(x * sx),
        Math.round(y * sy),
        Math.ceil(box.width * sx),
        Math.ceil(box.height * sy),
      )
    },
    draw(elapsedMs: number) {
      const t = Math.min(1, elapsedMs / (total * 1000))
      if (t >= 1 || renderer.lost) return false
      waveFront(t, source, w, h, style, null, front)
      let count = 0
      for (const particle of particles) {
        particleAt(particle, front, source, style, spot)
        if (spot.a <= 0.002) continue
        dots.data[count * 3] = spot.x
        dots.data[count * 3 + 1] = spot.y
        dots.data[count * 3 + 2] = Math.floor(particle.size * 10) + Math.min(spot.a, 0.999)
        count++
      }
      dots.count = count
      renderer.setSize(w, h)
      renderer.setBlur(style.blur)
      renderer.render(front, style, rimLumps(t * total, w, h, 0, style.rimPulse), dots, {
        floor: 0,
        gain: 1,
        round: true,
        release: 60,
        previousAhead: true,
      })
      return true
    },
    dispose() {
      renderer.dispose()
    },
  }
}
