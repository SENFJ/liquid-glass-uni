import type { SweepFrom, SweepLook } from '../render/sweep-tuning'
// #ifdef MP-WEIXIN || APP-PLUS
import { nativeSweep } from './native-sweep'
// #endif
// #ifdef H5
import { sweepPage, sweepFrom } from '../render/glass-sweep'
// #endif
/** A local state change, a route transition or any other caller-supplied update. */
export async function glassSweep(
  control: unknown,
  work: Promise<unknown>,
  change: () => unknown,
  from: SweepFrom = 'bottom',
  look: SweepLook = 'wave',
) {
  // #ifdef H5
  const element = (control as any)?.$el ?? control
  if (element instanceof Element) {
    let running = false
    await new Promise<void>((resolve, reject) => {
      const ready = work.then(() => undefined)
      ready.catch(reject)
      running = sweepPage({
        ...sweepFrom(element, from),
        tune: { look },
        work: ready,
        change: async () => {
          try {
            await ready
            await change()
            resolve()
          } catch (error) {
            reject(error)
          }
        },
      })
      if (!running) resolve()
    })
    if (running) return
  }
  // #endif
  await work
  // #ifdef MP-WEIXIN || APP-PLUS
  return nativeSweep(control, change, from, look)
  // #endif
  // #ifndef MP-WEIXIN || APP-PLUS
  await change()
  // #endif
}

export type GlassActionSweep = { change: () => unknown; from?: SweepFrom; look?: SweepLook }
export function runGlassAction(control: unknown, action: () => unknown, sweep?: GlassActionSweep) {
  const work = Promise.resolve().then(action)
  return sweep ? glassSweep(control, work, sweep.change, sweep.from, sweep.look) : work
}
