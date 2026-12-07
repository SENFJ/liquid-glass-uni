// Vue control view adapter for bilalgursen/liquid-glass@240f035 (MIT).
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
  type Spring,
} from '../physics'
import { drawTrack, roundRect, scaleOptics } from './draw'
import type { GlassViewSpec } from './runtime'

export type ControlKind = 'slider' | 'switch' | 'checkbox'
export type ControlConfig = {
  kind: ControlKind
  size?: 'sm' | 'md' | 'lg' | 'xl'
  fraction?: number
  checked?: boolean
  active?: boolean
  dragPos?: number | null
  color?: string
  shape?: string
  lensScale?: number
  refraction?: number
  knobBounce?: number
  swell?: number
  restFrost?: number
  dispersion?: number
  rimIntensity?: number
  magnification?: number
  motionStretch?: number
  motionSmoothing?: number
  pressSpeed?: number
  pressBounce?: number
}
export type ControlView = GlassViewSpec & { left: number; top: number }

const TRACK = 32
const LENS = { w: 245, h: 120 }
const REST = { w: 132, h: 68 }
const PRESS_LEAD = 22
const MARGIN = { x: 80, top: 80, bottom: 220 }
export function sliderView(initial: ControlConfig) {
  const sim = {
    value: { x: initial.fraction ?? 0, v: 0 },
    press: { x: 0, v: 0 },
    stretch: 0,
    pressed: false,
  }
  return (props: ControlConfig, areaW: number): ControlView => {
    const {
      fraction = 0,
      color,
      restFrost = 1,
      refraction = 37,
      dispersion = 0.12,
      rimIntensity = 0.55,
      magnification = 0,
      motionStretch = 3,
      motionSmoothing = 30,
      pressSpeed = PRESS.omega,
      pressBounce = 1 - PRESS.zeta,
    } = props
    const unit = { sm: 8, md: 12, lg: 18, xl: 26 }[props.size ?? 'md'] / TRACK
    const length = Math.max(areaW / unit, 1),
      areaH = REST.h * unit + 8
    sim.pressed = !!props.active
    const optics = { ...sliderOptics, refraction, dispersion, rimIntensity, magnification }

    const glassCenter = () => {
      const s = sim
      const lens = pressedLens(s.press.x, REST, LENS, restFrost, optics)
      const pc = saturate(s.press.x)
      const inset = lens.hx * (1 - 0.44 * pc)
      return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * pc)) }
    }

    return {
      left: -MARGIN.x * unit,
      top: areaH / 2 - MARGIN.top * unit,
      width: areaW + MARGIN.x * 2 * unit,
      height: (MARGIN.top + MARGIN.bottom) * unit,
      unit,
      cursorLight: true,
      step(dt, reduced) {
        const s = sim
        const pressTarget = s.pressed ? 1 : 0
        if (reduced) {
          s.value = { x: fraction, v: 0 }
          s.press = { x: pressTarget, v: 0 }
          s.stretch = 0
          return false
        }
        const moving = stepSpring(s.value, fraction, Math.max(motionSmoothing, 0.01), 1, dt)
        // Velocity-driven squash & stretch
        const speed = s.value.v * length
        const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * motionStretch))
        s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18)
        const zeta = Math.min(1, Math.max(0.05, 1 - pressBounce))
        const pressing = stepSpring(s.press, pressTarget, Math.max(pressSpeed, 0.01), zeta, dt)
        return moving || pressing || Math.abs(s.stretch) > 1e-4
      },
      draw(bg, _fg, tokens) {
        const s = sim
        drawTrack(bg, {
          x: MARGIN.x * unit,
          y: MARGIN.top * unit,
          length: areaW,
          height: TRACK * unit,
          fillEnd: (MARGIN.x + s.value.x * length) * unit,
          track: tokens.track,
          accent: color ?? tokens.accent,
        })
        const { lens, x } = glassCenter()
        return {
          ...lens,
          x: MARGIN.x + x,
          y: MARGIN.top,
          stretchX: 1 + Math.abs(s.stretch),
          stretchY: 1 - Math.abs(s.stretch) * 0.45,
          shiftX: s.stretch * -60,
          // The resting thumb is a white pill in both themes; it turns to glass only while held.
          frostCenter: '#ffffff',
          frostEdge: '#e9ebef',
        }
      },
    }
  }
}

export function switchView(initial: ControlConfig) {
  const TRACK = { w: 137, h: 60 },
    KNOB = { w: 81, h: 51 },
    PAD = (TRACK.h - KNOB.h) / 2
  const MARGIN = { x: 60, top: 50, bottom: 130 },
    travel = TRACK.w - KNOB.w - PAD * 2
  const sim = {
    pos: { x: initial.checked ? 1 : 0, v: 0 },
    press: { x: 0, v: 0 },
    dragPos: null as number | null,
    pressed: false,
  }
  return (props: ControlConfig): ControlView => {
    const { checked: on, color, lensScale = 1.55, refraction = 26, knobBounce = 0.3 } = props
    const h = props.size === 'sm' ? 22 : props.size === 'lg' ? 36 : 28,
      unit = h / TRACK.h,
      w = TRACK.w * unit
    sim.dragPos = props.dragPos ?? null
    sim.pressed = !!props.active
    return {
      left: -MARGIN.x * unit,
      top: -MARGIN.top * unit,
      width: (TRACK.w + MARGIN.x * 2) * unit,
      height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
      unit,
      cursorLight: true,
      step(dt, reduced) {
        const s = sim
        const target = s.dragPos ?? (on ? 1 : 0)
        if (reduced) {
          s.pos = { x: target, v: 0 }
          s.press = { x: s.pressed ? 1 : 0, v: 0 }
          return false
        }
        // The knob swells into the clear lens while it crosses the track, then settles.
        const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08
        const a =
          s.dragPos !== null
            ? stepSpring(s.pos, target, 40, 1, dt)
            : stepSpring(s.pos, target, 15, 1 - knobBounce, dt)
        const b = stepSpring(s.press, s.pressed || travelling ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
        return a || b
      },
      draw(bg, _fg, tokens) {
        const s = sim
        drawTrack(bg, {
          x: MARGIN.x * unit,
          y: (MARGIN.top + TRACK.h / 2) * unit,
          length: w,
          height: h,
          fillEnd: (MARGIN.x + TRACK.w) * unit,
          track: tokens.track,
          accent: color ?? tokens.accent,
          fillOpacity: saturate(s.pos.x),
        })
        const k = (KNOB.h * lensScale) / 120
        const o = { ...scaleOptics(sliderOptics, k), refraction, cornerRadius: 999 }
        const lens = pressedLens(s.press.x, KNOB, { w: KNOB.w * lensScale, h: KNOB.h * lensScale }, 1, o)
        return {
          ...lens,
          x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
          y: MARGIN.top + TRACK.h / 2,
          stretchX: 1,
          stretchY: 1,
          shiftX: 0,
          // The resting knob stays a white pill in both themes.
          frostCenter: '#ffffff',
          frostEdge: '#e9ebef',
        }
      },
    }
  }
}

export function checkboxView(initial: ControlConfig) {
  const BOX = 100,
    MARGIN = { x: 40, top: 40, bottom: 120 },
    CAP = 1.2,
    REST_BEND = 0.55
  const sim = { fill: { x: initial.checked ? 1 : 0, v: 0 }, press: { x: 0, v: 0 } }
  return (props: ControlConfig): ControlView => {
    const { checked: on, active, swell = 1.18, color } = props
    const box = props.size === 'sm' ? 18 : props.size === 'lg' ? 28 : 22
    const radius = props.shape === 'circle' ? BOX / 2 : 30,
      unit = box / BOX
    const size = {
      width: (BOX + MARGIN.x * 2) * unit,
      height: (BOX + MARGIN.top + MARGIN.bottom) * unit,
    }
    return {
      left: -MARGIN.x * unit,
      top: -MARGIN.top * unit,
      ...size,
      unit,
      cursorLight: true,
      step(dt, reduced) {
        const s = sim
        if (reduced) {
          s.fill = { x: on ? 1 : 0, v: 0 }
          s.press = { x: active ? 1 : 0, v: 0 }
          return false
        }
        const a = stepSpring(s.fill, on ? 1 : 0, 18, 1, dt)
        const b = stepSpring(s.press, active ? 1 : 0, PRESS.omega, PRESS.zeta, dt)
        return a || b
      },
      draw(bg, _fg, tokens) {
        const s = sim
        const x = MARGIN.x * unit
        const y = MARGIN.top * unit
        const r = (radius / BOX) * box
        // Recessed box, accent fill, then the mark — all beneath the glass.
        roundRect(bg, x, y, box, box, r)
        bg.fillStyle = tokens.well
        bg.fill()
        const p = saturate(s.fill.x)
        if (p > 0) {
          bg.save()
          bg.globalAlpha = p
          roundRect(bg, x, y, box, box, r)
          bg.fillStyle = color ?? tokens.accent
          bg.fill()
          bg.strokeStyle = '#fff'
          bg.lineWidth = box * 0.095
          bg.lineCap = 'round'
          bg.lineJoin = 'round'
          bg.beginPath()
          bg.moveTo(x + box * 0.26, y + box * 0.51)
          bg.lineTo(x + box * 0.43, y + box * 0.67)
          bg.lineTo(x + box * 0.75, y + box * 0.34)
          bg.stroke()
          bg.restore()
        }
        const scaled = scaleOptics(sliderOptics, (BOX * CAP * swell) / 120)
        const o = {
          ...scaled,
          restRefraction: scaled.refraction * REST_BEND,
          cornerRadius: radius * CAP * swell,
        }
        const lens = pressedLens(
          s.press.x,
          { w: BOX * CAP, h: BOX * CAP },
          { w: BOX * CAP * swell, h: BOX * CAP * swell },
          0,
          o,
        )
        lens.radius = radius * (lens.hy / (BOX / 2))
        return {
          ...lens,
          x: MARGIN.x + BOX / 2,
          y: MARGIN.top + BOX / 2,
          stretchX: 1,
          stretchY: 1,
          shiftX: 0,
        }
      },
    }
  }
}
