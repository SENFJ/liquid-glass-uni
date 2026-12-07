// The original renderer uses individual CSS transforms. Older Android System WebViews
// support the same affine transforms through the combined transform property.
type Transform = { base: string; inline: string; translate: string; scale: string }
const fallback = new WeakMap<HTMLElement, Transform>()
function apply(el: HTMLElement, part: 'translate' | 'scale', value: string) {
  if (part in el.style) {
    el.style[part] = value
    return
  }
  let state = fallback.get(el)
  if (!state) {
    if (!value) return
    const inline = el.style.transform,
      base = inline || getComputedStyle(el).transform
    state = { inline, base: base === 'none' ? '' : base, translate: '', scale: '' }
  }
  state[part] = value
  const args = (s: string) => (s.match(/calc\([^)]*\)|[^\s]+/g) ?? []).join(',')
  el.style.transform = [
    state.translate && 'translate(' + args(state.translate) + ')',
    state.scale && 'scale(' + args(state.scale) + ')',
    state.base,
  ]
    .filter(Boolean)
    .join(' ')
  if (state.translate || state.scale) fallback.set(el, state)
  else {
    el.style.transform = state.inline
    fallback.delete(el)
  }
}
export const setViewTranslate = (el: HTMLElement, value: string) => apply(el, 'translate', value)
export const setViewScale = (el: HTMLElement, value: string) => apply(el, 'scale', value)
export const setTranslate = (el: HTMLElement, x: number, y: number) =>
  setViewTranslate(el, x.toFixed(3) + 'px ' + y.toFixed(3) + 'px')
export const setScale = (el: HTMLElement, x: number, y = x) =>
  setViewScale(el, x.toFixed(5) + ' ' + y.toFixed(5))

// Both Path2D and a canvas context can receive this subpath, including WeChat's native context.
export function roundedPath(
  path: CanvasPath,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const r = Math.max(0, Math.min(radius, w / 2, h / 2))
  if (typeof path.roundRect === 'function') {
    path.roundRect(x, y, w, h, r)
    return
  }
  path.moveTo(x + r, y)
  path.arcTo(x + w, y, x + w, y + h, r)
  path.arcTo(x + w, y + h, x, y + h, r)
  path.arcTo(x, y + h, x, y, r)
  path.arcTo(x, y, x + w, y, r)
  path.closePath()
}
