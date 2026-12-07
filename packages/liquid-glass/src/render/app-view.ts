// A renderjs module has its own detached Vue root. The fourth argument of a
// property observer is the descriptor of the WXML-like view that owns the binding.
export function bindAppView(marker: HTMLElement, mount: () => void, unmount: () => void) {
  let mounted = false
  const sync = () => {
    if (marker.isConnected) {
      if (!mounted) {
        mounted = true
        mount()
      }
    } else if (mounted) stop()
  }
  function stop() {
    observers.delete(sync)
    if (mounted) unmount()
    mounted = false
    if (!observers.size) {
      observer?.disconnect()
      observer = undefined
    }
  }
  observers.add(sync)
  if (!observer) {
    observer = new MutationObserver(() => observers.forEach((check) => check()))
    observer.observe(document.documentElement, { childList: true, subtree: true })
  }
  sync()
  return stop
}
const observers = new Set<() => void>()
let observer: MutationObserver | undefined
