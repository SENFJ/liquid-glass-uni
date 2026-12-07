import { ref, onBeforeUnmount, watch } from 'vue'
import { useValue, glassId } from './model'
export type PopupOpening = 'stretch' | 'grow' | 'morph'
export type PopupFrom = 'top' | 'bottom'
export function useGlassPopup(
  read: () => boolean | undefined,
  initial: boolean,
  change: (v: boolean) => void,
) {
  const open = useValue(read, initial, change),
    present = ref(open.value),
    closeId = ref(0),
    pair = glassId('popup')
  let timer: ReturnType<typeof setTimeout> | undefined
  watch(
    open,
    (value) => {
      clearTimeout(timer)
      if (value) present.value = true
      else {
        const id = ++closeId.value
        // An offscreen or suspended renderer may never deliver its last frame.
        timer = setTimeout(() => finishClosing(id), 1700)
      }
    },
    { flush: 'sync' },
  )
  onBeforeUnmount(() => clearTimeout(timer))
  function finishClosing(id = closeId.value) {
    if (!open.value && id === closeId.value) {
      clearTimeout(timer)
      present.value = false
    }
  }
  return { open, present, pair, closeId, finishClosing }
}
export function stepFocus(event: KeyboardEvent, root: HTMLElement, selector: string) {
  const list = root.matches('[role=menu],[role=listbox]')
    ? root
    : root.querySelector('[data-glass-list]')
  const rows = Array.from(root.querySelectorAll<HTMLElement>(selector))
    .filter((x) => !list || x.closest('[role=menu],[role=listbox]') === list)
    .filter((x) => !x.hasAttribute('disabled') && x.getAttribute('aria-disabled') !== 'true')
  if (!rows.length || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
  event.preventDefault()
  const i = rows.indexOf(document.activeElement as HTMLElement)
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? rows.length - 1
        : i === -1
          ? event.key === 'ArrowUp'
            ? rows.length - 1
            : 0
          : (i + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length
  rows[next].focus()
}
