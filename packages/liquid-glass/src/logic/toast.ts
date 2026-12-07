import { shallowRef, readonly } from 'vue'
import { glassId } from './model'
export type GlassToastItem = {
  id: string
  title: string
  description?: string
  kind: 'info' | 'success' | 'error' | 'pending'
  duration: number
  action?: { label: string; run: () => void }
}
export type GlassToastOptions = Partial<Omit<GlassToastItem, 'title' | 'id'>> & { id?: string }
export function createGlassToaster() {
  const items = shallowRef<GlassToastItem[]>([])
  const timers = new Map<string, { timer?: ReturnType<typeof setTimeout>; end: number; left: number }>()
  function pause(id: string) {
    const clock = timers.get(id)
    if (!clock?.timer) return
    clearTimeout(clock.timer)
    clock.left = Math.max(0, clock.end - Date.now())
    clock.timer = undefined
  }
  function resume(id: string) {
    const clock = timers.get(id)
    if (!clock || clock.timer || !Number.isFinite(clock.left)) return
    clock.end = Date.now() + clock.left
    clock.timer = setTimeout(() => dismiss(id), clock.left)
  }
  function dismiss(id?: string) {
    if (id === undefined) {
      for (const key of timers.keys()) pause(key)
      timers.clear()
      items.value = []
      return
    }
    pause(id)
    timers.delete(id)
    items.value = items.value.filter((x) => x.id !== id)
  }
  function show(title: string, options: GlassToastOptions = {}) {
    const id = options.id ?? glassId('toast'),
      duration = options.duration ?? 4000
    pause(id)
    const item: GlassToastItem = { ...options, title, id, kind: options.kind ?? 'info', duration }
    if (items.value.some((x) => x.id === id))
      items.value = items.value.map((x) => (x.id === id ? item : x))
    else items.value = [item, ...items.value]
    timers.set(id, { left: duration > 0 ? duration : Infinity, end: 0 })
    resume(id)
    return id
  }
  const success = (title: string, options?: GlassToastOptions) =>
    show(title, { ...options, kind: 'success' })
  const error = (title: string, options?: GlassToastOptions) =>
    show(title, { ...options, kind: 'error' })
  async function promise<T>(
    work: Promise<T>,
    labels: {
      pending: string
      success: string | ((value: T) => string)
      error: string | ((reason: unknown) => string)
    },
    options?: GlassToastOptions,
  ) {
    const id = show(labels.pending, { ...options, kind: 'pending', duration: 0 })
    const owner = timers.get(id)
    try {
      const value = await work
      if (timers.get(id) === owner)
        success(typeof labels.success === 'function' ? labels.success(value) : labels.success, {
          ...options,
          id,
        })
      return value
    } catch (reason) {
      if (timers.get(id) === owner)
        error(typeof labels.error === 'function' ? labels.error(reason) : labels.error, {
          ...options,
          id,
        })
      throw reason
    }
  }
  return { items: readonly(items), show, success, error, promise, dismiss, pause, resume }
}
export type GlassToasterApi = ReturnType<typeof createGlassToaster>
export const toast = createGlassToaster()
