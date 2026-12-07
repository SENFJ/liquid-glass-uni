import {
  getCurrentInstance,
  inject,
  onBeforeUnmount,
  provide,
  watch,
  type InjectionKey,
  type Ref,
} from 'vue'
// #ifdef APP-PLUS
import { onBackPress } from '@dcloudio/uni-app'
// #endif

type Dismiss = () => void
const androidOverlays: InjectionKey<Dismiss[]> = Symbol('android overlay stack')

// Page lifecycle hooks belong to the page. Injection keeps each navigator entry's stack isolated.
export function useGlassAndroidBack() {
  // #ifdef APP-PLUS
  if (typeof uni === 'undefined') return
  const device = uni.getSystemInfoSync()
  if ((device.osName || device.platform)?.toLowerCase() !== 'android') return
  const overlays: Dismiss[] = []
  provide(androidOverlays, overlays)
  onBackPress((e) => {
    const close = overlays[overlays.length - 1]
    if (e.from !== 'backbutton' || !close) return false
    close()
    return true
  })
  // #endif
}

export function useGlassDismiss(open: Ref<boolean>, close: Dismiss) {
  // #ifdef APP-PLUS
  const overlays = inject(androidOverlays, undefined)
  if (!overlays) return
  const remove = () => {
    const i = overlays.indexOf(close)
    if (i >= 0) overlays.splice(i, 1)
  }
  watch(
    open,
    (show) => {
      remove()
      if (show) overlays.push(close)
    },
    { flush: 'sync', immediate: true },
  )
  onBeforeUnmount(remove)
  // #endif
  void open
  void close
}

export type Box = {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}
export type Measure = () => Promise<Box | undefined>

export function useMeasure(selector: string | (() => string)): Measure {
  const proxy = getCurrentInstance()?.proxy
  return () =>
    new Promise((resolve) => {
      if (!proxy) {
        resolve(undefined)
        return
      }
      const target = typeof selector === 'function' ? selector() : selector
      // #ifdef H5
      const host = proxy.$el as HTMLElement | undefined
      const el = host?.matches?.(target) ? host : host?.querySelector?.<HTMLElement>(target)
      if (el) {
        resolve(el.getBoundingClientRect())
        return
      }
      // #endif
      if (typeof uni === 'undefined' || typeof uni.createSelectorQuery !== 'function') {
        resolve(undefined)
        return
      }
      uni
        .createSelectorQuery()
        .in(proxy)
        .select(target)
        .boundingClientRect((r) => resolve((r || undefined) as Box | undefined))
        .exec()
    })
}

export function onGlassWindowResize(handler: () => void): () => void {
  if (typeof uni !== 'undefined' && typeof uni.onWindowResize === 'function') {
    uni.onWindowResize(handler)
    return () => uni.offWindowResize?.(handler)
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }
  return () => {}
}

export function glassWindow() {
  if (typeof uni !== 'undefined' && (typeof uni.getWindowInfo === 'function' || typeof uni.getSystemInfoSync === 'function')) {
    const info = uni.getWindowInfo?.() ?? uni.getSystemInfoSync()
    const safe = info.safeAreaInsets
    return {
      width: info.windowWidth,
      height: info.windowHeight,
      top: safe?.top || 0,
      bottom: safe?.bottom || 0,
      left: safe?.left || 0,
      right: safe?.right || 0,
    }
  }
  if (typeof window !== 'undefined') {
    return {
      width: window.innerWidth,
      height: window.innerHeight,
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    }
  }
  return { width: 0, height: 0, top: 0, bottom: 0, left: 0, right: 0 }
}

const bounded = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max))
export function sidePlacement(anchor: Box, w: number, h: number, offset: number, align: number) {
  const win = glassWindow(),
    pad = 8,
    min = pad + win.left,
    max = win.width - pad - win.right
  const width = Math.min(w, Math.max(1, max - min)),
    right = anchor.right + offset,
    left = anchor.left - offset - width
  const preferred =
    right + width <= max || (left < min && max - anchor.right >= anchor.left - min) ? right : left
  const x = bounded(preferred, min, max - width),
    y = bounded(anchor.top + align, win.top + pad, win.height - win.bottom - pad - h)
  return {
    left: x - anchor.left,
    top: y - anchor.top,
    width,
    maxHeight: Math.max(40, win.height - win.bottom - win.top - 2 * pad),
  }
}
