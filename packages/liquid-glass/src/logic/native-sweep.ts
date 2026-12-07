import { nextTick, onBeforeUnmount, onMounted, type Ref } from 'vue'
import { glassId } from './model'
import { useMeasure, type Box } from './platform'
import type { SweepFrom, SweepLook } from '../render/sweep-tuning'

export type NativeOrigin = { id: string; measure: () => Promise<Box | undefined> }
export type NativeTurn = {
  origin?: NativeOrigin
  from: SweepFrom
  look: SweepLook
  change: () => Promise<void>
}
type Driver = (turn: NativeTurn) => Promise<void>
const hosts = new WeakMap<object, Driver>()
const currentPage = () => {
  if (typeof getCurrentPages !== 'function') return undefined
  const pages = getCurrentPages()
  return pages[pages.length - 1]
}
export function useSweepOrigin(host: Ref<unknown>) {
  const id = glassId('wave-origin')
  const native: NativeOrigin = { id, measure: useMeasure('#' + id) }
  function control() {
    // #ifdef H5
    return host.value
    // #endif
    // #ifndef H5
    return native
    // #endif
  }
  return { id, control }
}
export function useSweepHost(driver: Driver) {
  let page: object | undefined
  onMounted(() => {
    page = currentPage()
    if (page) hosts.set(page, driver)
  })
  onBeforeUnmount(() => {
    if (page && hosts.get(page) === driver) hosts.delete(page)
  })
}
export async function nativeSweep(control: unknown, change: () => unknown, from: SweepFrom, look: SweepLook) {
  const page = currentPage()
  const driver = page ? hosts.get(page) : undefined
  if (!driver) {
    await change()
    return
  }
  let committed: Promise<void> | undefined
  const once = () =>
    (committed ??= Promise.resolve()
      .then(change)
      .then(() => nextTick()))
  try {
    await driver({ origin: control as NativeOrigin | undefined, change: once, from, look })
  } finally {
    await once()
  }
}
