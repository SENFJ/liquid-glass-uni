// Resting outer height in CSS pixels, shared by Vue, native WeChat tabs and the renderers.
export const CONTROL_HEIGHT = /** @type {const} */ ({ sm: 32, md: 40, lg: 48, xl: 56 })

/** @param {keyof typeof CONTROL_HEIGHT} [size] */
export function controlStyle(size = 'md') {
  return { '--lg-control-height': (CONTROL_HEIGHT[size] ?? CONTROL_HEIGHT.md) + 'px' }
}
