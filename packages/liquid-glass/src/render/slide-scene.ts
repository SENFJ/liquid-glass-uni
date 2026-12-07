import { clamp, lerp, smooth } from './engine'
import { slideMark, type SlideOptions } from './slide-motion'
import { slidePose, type SlideMotion } from './slide-shape'
import type { GlassViewSpec } from './controls/runtime'
import { hexToRgb } from './controls/tokens'
export type SlideLook = SlideOptions & {
  label: string
  status: string
  color: string
  height: number
  fontSize: number
  iconSize: number
}
export const SLIDE_PAD = 16
// The mini program can paint its own label, fill and elastic outline into the lens texture.
export function slideScene(
  m: SlideMotion,
  width: number,
  read: () => SlideLook,
  step: (dt: number) => boolean,
): GlassViewSpec {
  const h = read().height,
    d = h - 8,
    pad = SLIDE_PAD,
    unit = d / 80
  return {
    width: width + pad * 2,
    height: h + pad * 2,
    unit,
    step,
    draw(bg, fg) {
      const v = read(),
        s = slidePose(m, h),
        cy = h / 2,
        cx = 4 + s.shown + d / 2
      const press = clamp(m.press.x),
        frost = 1 - press,
        dissolve = clamp(m.dissolve.x)
      const font = '500 ' + v.fontSize + 'px "PingFang SC",Roboto,sans-serif'
      const text = (
        ctx: CanvasRenderingContext2D,
        content: string,
        x: number,
        ink: string | CanvasGradient,
        opacity: number,
        align: CanvasTextAlign = 'center',
      ) => {
        if (!content || opacity <= 0) return
        ctx.save()
        ctx.globalAlpha = opacity
        ctx.font = font
        ctx.textAlign = align
        ctx.textBaseline = 'middle'
        ctx.fillStyle = ink
        ctx.fillText(content, x, cy)
        ctx.restore()
      }
      bg.save()
      fg.save()
      bg.translate(pad, pad)
      fg.translate(pad, pad)
      const left = s.off - s.lead,
        right = width + s.stretch,
        reach = s.reach
      const rise = (x: number, amp: number) => amp * Math.exp(-(((x - cx) / reach) ** 2))
      function outline(a: number, b: number, r: number, amp: number, neck = 0) {
        const end = Math.max(a, b),
          tail = end - neck
        bg.beginPath()
        for (const sign of [-1, 1]) {
          const y = (x: number) => cy + sign * (r + rise(x, amp))
          const n = Math.max(1, Math.ceil((tail - a) / 6))
          if (sign < 0) {
            bg.moveTo(a, y(a))
            for (let i = 1; i <= n; i++) {
              const x = lerp(a, tail, i / n)
              bg.lineTo(x, y(x))
            }
            if (neck > 0) {
              const mid = (end + tail) / 2,
                waist = cy + sign * (r - Math.min(0.2 * neck, 0.74 * r))
              bg.bezierCurveTo(mid, waist, mid, waist, end, y(end))
            }
            bg.bezierCurveTo(
              end + r * 1.333,
              y(end),
              end + r * 1.333,
              cy + r + rise(end, amp),
              end,
              cy + r + rise(end, amp),
            )
          } else {
            if (neck > 0) {
              const mid = (end + tail) / 2,
                waist = cy + sign * (r - Math.min(0.2 * neck, 0.74 * r))
              bg.bezierCurveTo(mid, waist, mid, waist, tail, y(tail))
            }
            for (let i = n - 1; i >= 0; i--) {
              const x = lerp(a, tail, i / n)
              bg.lineTo(x, y(x))
            }
            bg.bezierCurveTo(
              a - r * 1.333,
              y(a),
              a - r * 1.333,
              cy - r - rise(a, amp),
              a,
              cy - r - rise(a, amp),
            )
          }
        }
        bg.closePath()
      }
      outline(left + h / 2, right - h / 2, h / 2, s.amp)
      bg.fillStyle = 'rgba(0,0,0,' + 0.06 * (1 - dissolve) + ')'
      bg.fill()
      text(
        bg,
        v.label,
        (width + h) / 2 + s.shift,
        v.state === 'error' ? '#d93c39' : v.shimmers ? '#999999' : '#525252',
        s.fade,
      )
      if (v.shimmers && s.fade > 0.01 && m.press.x > 0.025) {
        bg.font = font
        const w = bg.measureText(v.label).width,
          mid = (width + h) / 2 + s.shift,
          reach = v.label.length * 2
        if (w && reach) {
          const at = mid + ((Date.now() % 2000) / 2000 - 0.5) * 1.5 * w
          const band = bg.createLinearGradient(at - reach, 0, at + reach, 0)
          band.addColorStop(0, 'rgba(0,0,0,0)')
          band.addColorStop(0.5, '#171717')
          band.addColorStop(1, 'rgba(0,0,0,0)')
          text(bg, v.label, mid, band, s.fade)
        }
      }
      text(bg, v.status, left - 12, '#171717', smooth(0.5, 1, s.c), 'right')
      const fillAlpha = v.fill ? lerp(press, 1, clamp((Math.max(s.tailAt, s.headAt) - 0.5) / 6)) : 0
      if (fillAlpha > 0.01) {
        bg.save()
        const a = 4 + s.off + s.back + d / 2,
          b = a + Math.max(s.tailAt, s.headAt)
        outline(a, b, d / 2, 0.8 * s.amp, Math.max(0, s.gap))
        bg.globalAlpha = fillAlpha
        bg.fillStyle = v.color
        bg.fill()
        bg.clip()
        text(bg, v.label, (width + h) / 2 + s.shift, '#fff', s.fade * fillAlpha)
        bg.restore()
      }
      const swell = 1 + 0.12 * clamp(m.press.x, -0.12, 1.15)
      const rgb = hexToRgb(v.color),
        tone =
          '#' +
          rgb
            .map((c) =>
              Math.round(255 * lerp(1, c, dissolve))
                .toString(16)
                .padStart(2, '0'),
            )
            .join('')
      fg.translate(cx, cy)
      fg.scale(v.iconSize / 24, v.iconSize / 24)
      fg.translate(-12, -12)
      const spin = clamp(m.spin.x)
      fg.strokeStyle = dissolve > 0.5 || (v.fill && press > 0.5) ? '#fff' : '#171717'
      fg.lineWidth = 2.25
      fg.lineCap = 'round'
      fg.lineJoin = 'round'
      if (!v.customIcon || m.swap.x > 0.01) {
        const mark = slideMark(clamp(m.morph.x))
        fg.globalAlpha = (1 - spin) * (v.customIcon ? clamp(m.swap.x) : 1)
        fg.beginPath()
        fg.moveTo(mark[0], mark[1])
        fg.lineTo(mark[2], mark[3])
        fg.lineTo(mark[4], mark[5])
        fg.stroke()
      }
      if (spin > 0.01) {
        const t = (Date.now() * Math.PI) / 500
        fg.globalAlpha = spin
        fg.beginPath()
        fg.arc(12, 12, 9, t, t + Math.PI * 1.65)
        fg.stroke()
      }
      fg.restore()
      bg.restore()
      return {
        x: (pad + cx) / unit,
        y: (pad + cy) / unit,
        hx: 40 * swell,
        hy: 40 * swell,
        radius: 40 * swell,
        bevel: lerp(33.6, 55.8, press),
        refract: lerp(6, 37, press) * 0.9 * lerp(0.06, 1, press),
        mag: 0.12 * press,
        disp: 0.12 * press,
        blurCenter: lerp(0.35, 4, frost),
        blurEdge: lerp(2.2, 4, frost),
        frost,
        rim: 0.55,
        caustic: 0.08,
        inner: 0.1,
        topRefl: 0.3,
        shadowOpacity: 0.12 * lerp(0.55, 1, press),
        shadowSoftness: 30.6 * lerp(0.6, 1, press),
        shadowOffset: 19.8 * lerp(0.5, 1, press),
        stretchX: s.stretchX,
        stretchY: s.stretchY,
        shiftX: 0,
        frostCenter: tone,
        frostEdge: tone,
      }
    },
  }
}
