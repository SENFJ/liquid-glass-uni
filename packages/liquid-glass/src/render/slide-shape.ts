import { clamp, smooth } from './engine'
import type { createSlideMotion } from './slide-motion'
export type SlideMotion = ReturnType<typeof createSlideMotion>
// All distances are logical pixels, independent of the canvas backing scale.
export function slidePose(m: SlideMotion, h: number) {
  const d = h - 8,
    pad = 4,
    r = d / 2,
    travel = m.travel
  const p = clamp(m.x.x / travel),
    c = clamp(m.collapse.x),
    off = travel * c
  const push = m.input === 'drag' ? 0 : Math.max(0, -m.x.x)
  const squash = Math.min(0.2, (1.15 * push) / d)
  const shown = Math.max(m.x.x, -(pad + r * squash))
  const back = Math.min(0, shown + r * squash),
    tailAt = Math.max(0, m.tail.x - off - back),
    headAt = Math.max(0, shown - off - back)
  const gap = headAt - tailAt,
    shift = 12 * p,
    speed = clamp(Math.abs(m.x.v) / (22 * d))
  const lead = Math.min(16, 0.75 * Math.min(pad, Math.max(0, -shown))),
    stretch = Math.min(16, 0.78 * Math.max(0, shown - travel))
  const stretchX = (1 + 0.2 * speed) * (1 - squash) * (1 + 0.12 * m.popX.x),
    stretchY = (1 - 0.12 * speed) * (1 + 0.6 * squash) * (1 + 0.12 * m.popY.x)
  const fade = (1 - 0.7 * p) * (1 - smooth(0, 1 / 3, c)),
    amp = Math.max(0, m.swell.x) * 0.043 * h * (1 + 0.8 * speed),
    reach = 1.35 * r
  return {
    d,
    r,
    p,
    c,
    off,
    at: shown,
    shown,
    back,
    tailAt,
    headAt,
    gap,
    shift,
    lead,
    stretch,
    stretchX,
    stretchY,
    fade,
    amp,
    reach,
  }
}
