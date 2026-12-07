import type { ControlConfig } from './specs'
import { saturate } from '../physics'

// At rest RangeSlider's 132-unit lens is inset by its half width on the track.
export function sliderStart(
  fraction: number,
  touch: number,
  width: number,
  size: ControlConfig['size'],
) {
  const unit = { sm: 8, md: 12, lg: 18, xl: 26 }[size ?? 'md'] / 32,
    half = 66 * unit
  const center = Math.min(width - half, Math.max(half, fraction * width))
  return Math.abs(touch * width - center) > half + 8 * unit ? touch : fraction
}
export function switchPosition(initial: number, dx: number, width: number) {
  return saturate(initial + dx / ((width * 47) / 137))
}
// The native App bridge still reports form values to Vue. The view tracks the finger
// immediately, so shader frames never have to wait for that round trip.
export function localControlDrag(
  host: HTMLElement,
  config: () => ControlConfig,
  paint: (patch?: Partial<ControlConfig>) => void,
) {
  if (typeof PointerEvent === 'undefined') return
  let finger: number | null = null,
    origin = 0,
    start = 0,
    width = 0,
    dragged = false
  function down(e: PointerEvent) {
    if (
      finger !== null ||
      e.button !== 0 ||
      host.hasAttribute('disabled') ||
      host.getAttribute('aria-disabled') === 'true'
    )
      return
    const c = config(),
      box = host.getBoundingClientRect()
    if (!box.width) return
    width = box.width
    origin = e.clientX
    finger = e.pointerId
    dragged = false
    const f = saturate((origin - box.left) / width)
    start = c.kind === 'slider' ? sliderStart(c.fraction ?? 0, f, width, c.size) : Number(!!c.checked)
    try {
      host.setPointerCapture(finger)
    } catch {}
    paint(c.kind === 'slider' ? { active: true, fraction: start } : { active: true })
  }
  function move(e: PointerEvent) {
    if (e.pointerId !== finger) return
    const c = config(),
      dx = e.clientX - origin
    if (c.kind === 'slider') paint({ active: true, fraction: saturate(start + dx / width) })
    if (c.kind === 'switch' && (dragged || Math.abs(dx) >= 3)) {
      dragged = true
      paint({ active: true, dragPos: switchPosition(start, dx, width) })
    }
  }
  function clear() {
    if (finger !== null) {
      finger = null
      paint()
    }
  }
  function end(e: PointerEvent) {
    if (e.pointerId === finger) clear()
  }
  host.addEventListener('pointerdown', down)
  host.addEventListener('pointermove', move)
  host.addEventListener('pointerup', end)
  host.addEventListener('pointercancel', end)
  host.addEventListener('lostpointercapture', end)
  window.addEventListener('blur', clear)
  return () => {
    host.removeEventListener('pointerdown', down)
    host.removeEventListener('pointermove', move)
    host.removeEventListener('pointerup', end)
    host.removeEventListener('pointercancel', end)
    host.removeEventListener('lostpointercapture', end)
    window.removeEventListener('blur', clear)
  }
}
