import { getCurrentInstance, onBeforeUnmount, ref, watch } from 'vue'

export type ActionState = 'idle' | 'pending' | 'success' | 'error'
export function useGlassAction(
  run: () => unknown,
  resetAfter: () => number,
  resetKey: () => unknown,
  failed: (reason: unknown) => void,
  succeeded?: () => void,
) {
  const state = ref<ActionState>('idle')
  let revision = 0,
    timer: ReturnType<typeof setTimeout> | undefined
  function reset() {
    ++revision
    clearTimeout(timer)
    state.value = 'idle'
  }
  async function execute() {
    if (state.value === 'pending' || state.value === 'success') return
    const current = ++revision
    clearTimeout(timer)
    state.value = 'pending'
    try {
      await run()
      if (current !== revision) return
      state.value = 'success'
      succeeded?.()
    } catch (error) {
      if (current !== revision) return
      state.value = 'error'
      failed(error)
    }
    if (current === revision && resetAfter() > 0) timer = setTimeout(reset, resetAfter())
  }
  watch(resetKey, reset)
  onBeforeUnmount(reset)
  return { state, execute, reset }
}

export const limit = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n))
export function useHorizontalDrag(
  selector: string,
  handlers: {
    disabled: () => boolean
    start: (fraction: number, width: number) => void
    move: (fraction: number, dx: number, width: number) => void
    end: (fraction: number, dx: number, cancelled: boolean, velocity: number) => void
  },
) {
  const instance = getCurrentInstance()
  type Gesture = {
    id: number
    start: number
    x: number
    left: number
    width: number
    ready: boolean
    end?: boolean
    at: number
    trail: { x: number; t: number }[]
  }
  let finger: Gesture | undefined
  let touchAt = 0
  function point(event: any) {
    const list = event.changedTouches?.length ? event.changedTouches : event.touches
    if (list) {
      touchAt = Date.now()
      return Array.from(list as ArrayLike<any>).find((p) => !finger || p.identifier === finger.id)
    }
    if (Date.now() - touchAt < 650 || event.button > 0) return
    return { clientX: event.clientX, identifier: -1 }
  }
  const fraction = (x: number, left: number, width: number) => limit((x - left) / width)
  function flush(cancelled: boolean) {
    const g = finger
    if (!g) return
    if (!g.ready) {
      g.end = cancelled
      return
    }
    finger = undefined
    handlers.end(
      fraction(g.x, g.left, g.width),
      g.x - g.start,
      cancelled || handlers.disabled(),
      g.at > g.trail[0].t && g.at - g.trail[0].t <= 160
        ? (g.x - g.trail[0].x) / (g.at - g.trail[0].t)
        : 0,
    )
  }
  function down(event: any) {
    if (finger || handlers.disabled()) return
    const p = point(event)
    if (!p || !Number.isFinite(p.clientX)) return
    const g: Gesture = {
      id: p.identifier,
      start: p.clientX,
      x: p.clientX,
      left: 0,
      width: 0,
      at: Number(event.timeStamp) || Date.now(),
      trail: [{ x: p.clientX, t: Number(event.timeStamp) || Date.now() }],
      ready: false,
    }
    finger = g
    const measured = (rect: any) => {
      if (finger !== g) return
      if (!rect?.width || handlers.disabled()) {
        finger = undefined
        return
      }
      g.left = rect.left
      g.width = rect.width
      g.ready = true
      handlers.start(fraction(g.start, g.left, g.width), g.width)
      if (g.x !== g.start) handlers.move(fraction(g.x, g.left, g.width), g.x - g.start, g.width)
      if (g.end !== undefined) flush(g.end)
    }
    // #ifdef H5
    if (event.currentTarget?.getBoundingClientRect) {
      measured(event.currentTarget.getBoundingClientRect())
      return
    }
    // #endif
    if (instance?.proxy && typeof uni !== 'undefined' && typeof uni.createSelectorQuery === 'function')
      uni.createSelectorQuery().in(instance.proxy).select(selector).boundingClientRect(measured).exec()
  }
  function move(event: any) {
    const g = finger
    if (!g) return
    const p = point(event)
    if (!p || !Number.isFinite(p.clientX)) return
    const now = Number(event.timeStamp) || Date.now()
    g.at = now
    if (p.clientX !== g.x) {
      g.trail.push({ x: p.clientX, t: now })
      while (g.trail.length > 2 && now - g.trail[0].t > 80) g.trail.shift()
    }
    g.x = p.clientX
    if (g.ready) handlers.move(fraction(g.x, g.left, g.width), g.x - g.start, g.width)
  }
  function up(e: any) {
    if (finger && point(e)) {
      move(e)
      flush(false)
    }
  }
  function cancel(event?: any) {
    if (event?.changedTouches?.length && !point(event)) return
    flush(true)
  }
  // #ifdef H5
  if (typeof window !== 'undefined') {
    window.addEventListener('mousemove', move)
    window.addEventListener('mouseup', up)
    window.addEventListener('blur', cancel)
    onBeforeUnmount(() => {
      window.removeEventListener('mousemove', move)
      window.removeEventListener('mouseup', up)
      window.removeEventListener('blur', cancel)
    })
  }
  // #endif
  onBeforeUnmount(() => {
    finger = undefined
  })
  return { down, move, up, cancel }
}

/** uni-button renders a custom element on H5. Give it the keyboard activation of a button. */
export function activateWithKey(event: KeyboardEvent) {
  if (event.repeat || ![' ', 'Enter'].includes(event.key)) return
  const host = event.currentTarget as HTMLElement
  if (host?.tagName?.toLowerCase() !== 'uni-button' || host.hasAttribute('disabled')) return
  event.preventDefault()
  host.click()
}
