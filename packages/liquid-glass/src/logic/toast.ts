import { shallowRef, readonly } from 'vue'
import { glassId } from './model'

export type GlassToastKind = 'default' | 'info' | 'success' | 'warning' | 'error' | 'loading' | 'pending'

export type GlassToastActionConfig = {
  label: string
  run?: () => unknown
  onAction?: () => unknown
}

export type GlassToastCancelConfig = {
  label: string
  onCancel?: () => unknown
}

export type GlassToastItem<TData = unknown> = {
  id: string
  title: string
  description?: string
  kind: GlassToastKind
  duration: number
  data?: TData
  action?: GlassToastActionConfig
  cancel?: GlassToastCancelConfig
  leaving?: boolean
  swipeDirection?: 'left' | 'right' | 'up' | 'down'
}

export type GlassToastOptions<TData = unknown> = Partial<
  Omit<GlassToastItem<TData>, 'title' | 'id' | 'leaving' | 'swipeDirection'>
> & {
  id?: string
}

export type GlassToastPromiseResult<TData = unknown> = string | ({ title: string } & GlassToastOptions<TData>)

export type CreateGlassToasterOptions = {
  duration?: number
}

const LEAVE_MS = 180

export function createGlassToaster(defaults: CreateGlassToasterOptions = {}) {
  const defaultDuration = defaults.duration ?? 5000
  const items = shallowRef<GlassToastItem[]>([])
  const rendered = shallowRef<GlassToastItem[]>([])
  const timers = new Map<string, { timer?: ReturnType<typeof setTimeout>; end: number; left: number }>()
  const leaveTimers = new Map<string, ReturnType<typeof setTimeout>>()
  const listeners = new Set<() => void>()

  function notify() {
    for (const fn of listeners) fn()
  }

  function clearLeave(id: string) {
    const t = leaveTimers.get(id)
    if (t) {
      clearTimeout(t)
      leaveTimers.delete(id)
    }
  }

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

  function pauseAll() {
    for (const id of timers.keys()) pause(id)
  }

  function resumeAll() {
    for (const id of timers.keys()) resume(id)
  }

  function scheduleRemoval(id: string) {
    clearLeave(id)
    if (typeof window === 'undefined') {
      rendered.value = rendered.value.filter((x) => x.id !== id)
      return
    }
    const timer = setTimeout(() => {
      leaveTimers.delete(id)
      rendered.value = rendered.value.filter((x) => x.id !== id)
    }, LEAVE_MS)
    leaveTimers.set(id, timer)
  }

  function dismiss(id?: string, swipeDirection?: 'left' | 'right' | 'up' | 'down') {
    if (id === undefined) {
      for (const key of timers.keys()) pause(key)
      timers.clear()
      items.value = []
      const current = rendered.value
      if (current.length) {
        rendered.value = current.map((x) => (x.leaving ? x : { ...x, leaving: true }))
        for (const item of current) scheduleRemoval(item.id)
      }
      notify()
      return
    }
    pause(id)
    timers.delete(id)
    items.value = items.value.filter((x) => x.id !== id)
    if (rendered.value.some((x) => x.id === id)) {
      rendered.value = rendered.value.map((x) =>
        x.id === id ? { ...x, leaving: true, swipeDirection: swipeDirection ?? x.swipeDirection } : x,
      )
      scheduleRemoval(id)
    }
    notify()
  }

  function show<TData = unknown>(title: string, options: GlassToastOptions<TData> = {}) {
    const id = options.id ?? glassId('toast')
    const duration = options.duration ?? defaultDuration
    pause(id)
    clearLeave(id)
    const item: GlassToastItem<TData> = {
      ...options,
      title,
      id,
      kind: options.kind ?? 'default',
      duration,
      leaving: false,
      swipeDirection: undefined,
    }
    if (items.value.some((x) => x.id === id)) {
      items.value = items.value.map((x) => (x.id === id ? item : x))
    } else {
      items.value = [item, ...items.value]
    }
    if (rendered.value.some((x) => x.id === id)) {
      rendered.value = rendered.value.map((x) => (x.id === id ? item : x))
    } else {
      rendered.value = [item, ...rendered.value]
    }
    timers.set(id, { left: duration > 0 ? duration : Infinity, end: 0 })
    resume(id)
    notify()
    return id
  }

  const info = <TData = unknown>(title: string, options?: GlassToastOptions<TData>) =>
    show(title, { ...options, kind: 'info' })
  const success = <TData = unknown>(title: string, options?: GlassToastOptions<TData>) =>
    show(title, { ...options, kind: 'success' })
  const warning = <TData = unknown>(title: string, options?: GlassToastOptions<TData>) =>
    show(title, { ...options, kind: 'warning' })
  const error = <TData = unknown>(title: string, options?: GlassToastOptions<TData>) =>
    show(title, { ...options, kind: 'error' })
  const loading = <TData = unknown>(title: string, options?: GlassToastOptions<TData>) =>
    show(title, { ...options, kind: 'loading', duration: options?.duration ?? 0 })

  function resolveResult<TArg, TData>(
    spec: GlassToastPromiseResult<TData> | ((arg: TArg) => GlassToastPromiseResult<TData>),
    arg: TArg,
  ): { title: string; options: GlassToastOptions<TData> } {
    const raw = typeof spec === 'function' ? spec(arg) : spec
    if (typeof raw === 'string') return { title: raw, options: {} }
    const { title, ...rest } = raw
    return { title, options: rest }
  }

  async function promise<T, TData = unknown>(
    work: Promise<T> | (() => Promise<T>),
    labels: {
      loading?: string
      pending?: string
      success: GlassToastPromiseResult<TData> | ((value: T) => GlassToastPromiseResult<TData>)
      error: GlassToastPromiseResult<TData> | ((reason: unknown) => GlassToastPromiseResult<TData>)
    },
    options?: GlassToastOptions<TData>,
  ) {
    const loadingText = labels.loading ?? labels.pending ?? 'Loading…'
    const pendingKind: GlassToastKind = labels.pending && !labels.loading ? 'pending' : 'loading'
    const id = show(loadingText, { ...options, kind: pendingKind, duration: 0 })
    const owner = timers.get(id)
    const task = typeof work === 'function' ? work() : work
    try {
      const value = await task
      if (timers.get(id) === owner) {
        const res = resolveResult(labels.success, value)
        success(res.title, { ...options, ...res.options, id })
      }
      return value
    } catch (reason) {
      if (timers.get(id) === owner) {
        const res = resolveResult(labels.error, reason)
        error(res.title, { ...options, ...res.options, id })
      }
      throw reason
    }
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    items: readonly(items),
    rendered: readonly(rendered),
    show,
    info,
    success,
    warning,
    error,
    loading,
    promise,
    dismiss,
    pause,
    resume,
    pauseAll,
    resumeAll,
    subscribe,
  }
}

export type GlassToasterApi = ReturnType<typeof createGlassToaster>
export const toast = createGlassToaster()

/** Module-level registry so showing a toast in one corner automatically dismisses earlier corners. */
type ToastStand = { toaster: GlassToasterApi; place: string }
const toastStands = new Set<ToastStand>()

export function registerToastStand(toaster: GlassToasterApi, place: string): () => void {
  const stand: ToastStand = { toaster, place }
  toastStands.add(stand)
  let seen = new Set(toaster.items.value.map((x) => x.id))
  const stop = toaster.subscribe(() => {
    const ids = toaster.items.value.map((x) => x.id)
    const arrived = ids.some((id) => !seen.has(id))
    seen = new Set(ids)
    if (!arrived) return
    for (const other of toastStands) {
      if (other.place !== place && other.toaster !== toaster && other.toaster.items.value.length) {
        other.toaster.dismiss()
      }
    }
  })
  return () => {
    stop()
    toastStands.delete(stand)
  }
}
