<template>
  <!-- #ifdef H5 -->
  <view class="lg-wave-marker" aria-hidden="true" />
  <!-- #endif -->
  <!-- #ifdef APP-PLUS -->
  <view class="lg-wave-marker" :request="request" :change:request="wave.turn" aria-hidden="true" />
  <!-- #endif -->
  <!-- #ifdef MP-WEIXIN -->
  <canvas
    v-if="overlay.mode === 'gl'"
    type="webgl2"
    class="lg-wave-screen"
    :style="{ transform: overlay.mirror }"
    aria-hidden="true"
  />
  <view v-else-if="overlay.mode === 'ring'" class="lg-wave-clip" aria-hidden="true">
    <view class="lg-wave-ring" :style="overlay.ringStyle" />
  </view>
  <!-- #endif -->
</template>
<script lang="ts">
import { defineComponent, getCurrentInstance, nextTick, onBeforeUnmount, ref } from 'vue'
// #ifdef MP-WEIXIN || APP-PLUS
import { onHide } from '@dcloudio/uni-app'
// #endif
import { useSweepHost, type NativeTurn } from '../logic/native-sweep'
// #ifdef MP-WEIXIN
import { wxSweep, type WaveOverlay } from '../render/wx-sweep'
// #endif
export default defineComponent({
  options: { virtualHost: true, styleIsolation: 'shared' },
  setup() {
    const vm = getCurrentInstance()
    const request = ref<object>()
    const overlay = ref<{ mode: string; mirror?: string; ringStyle?: string }>({ mode: 'off' })
    let serial = 0
    let commit = (_id: number) => {}
    let finish: (() => void) | undefined
    const stop = () => {
      ++serial
      finish?.()
      overlay.value = { mode: 'off' }
    }
    useSweepHost(async (turn: NativeTurn) => {
      stop()
      const id = serial
      // #ifdef APP-PLUS
      await new Promise<void>((resolve, reject) => {
        const settle = () => {
          clearTimeout(guard)
          if (serial === id) finish = undefined
          resolve()
        }
        // A destroyed webview cannot acknowledge a pending service callback.
        const guard = setTimeout(settle, 3500)
        finish = settle
        commit = (ack) => {
          if (ack !== id || id !== serial) return
          turn.change().then(
            async () => {
              await nextTick()
              if (serial === id) request.value = { id, stage: 'changed' }
              settle()
            },
            (err) => {
              clearTimeout(guard)
              reject(err)
            },
          )
        }
        request.value = { id, stage: 'start', origin: turn.origin?.id, from: turn.from, look: turn.look }
      })
      // #endif
      // #ifdef MP-WEIXIN
      const canvas = () =>
        new Promise<HTMLCanvasElement | undefined>((resolve) => {
          uni
            .createSelectorQuery()
            .in(vm?.proxy)
            .select('.lg-wave-screen')
            .fields({ node: true, size: true } as any, () => {})
            .exec(([result]) => resolve(result?.node))
        })
      await wxSweep(
        turn,
        canvas,
        (v: WaveOverlay) => {
          if (id === serial) overlay.value = v
        },
        () => id === serial,
      )
      // #endif
    })
    // #ifdef MP-WEIXIN || APP-PLUS
    onHide(stop)
    // #endif
    onBeforeUnmount(stop)
    return { request, overlay, commitChange: (id: number) => commit(id) }
  },
  methods: {
    changeSceneFromView(id: number) {
      this.commitChange(id)
    },
  },
})
</script>
<!-- #ifdef APP-PLUS -->
<script module="wave" lang="renderjs">
import { waveInView } from '../render/app-wave'
import { sweepFrom, sweepPage } from '../render/glass-sweep'
export default {
  methods: {
    turn(value, previous, owner, binding) {
      if (!value || !binding?.$el) return
      if (value.stage === 'changed') {
        const ack = this._ack
        if (ack?.id === value.id) requestAnimationFrame(() => requestAnimationFrame(() => ack.done()))
        return
      }
      const marker = binding.$el
      const page = marker.closest('uni-page-body') || document
      const origin = (value.origin && page.querySelector('#'+value.origin)) || marker
      let sent = false
      const change = () => new Promise(resolve => {
        if (sent) { resolve(); return }
        sent = true
        const ack = {id:value.id,done:() => { clearTimeout(guard); if (this._ack === ack) this._ack = null; resolve() }}
        const guard = setTimeout(ack.done, 1600)
        this._ack = ack
        owner.callMethod('changeSceneFromView', value.id)
      })
      try {
        if (sweepPage({...sweepFrom(origin,value.from), tune:{look:value.look}, work:Promise.resolve(), change})) return
      } catch { /* Older WKWebViews may not implement View Transitions. */ }
      void waveInView(origin, value.from, change)
    },
  },
}
</script>
<!-- #endif -->
<style>
.lg-wave-marker {
  display: none;
}
.lg-wave-screen,
.lg-wave-clip {
  position: fixed;
  z-index: 2147483000;
  pointer-events: none;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.lg-wave-ring {
  position: absolute;
  box-sizing: border-box;
  border: 7px solid #d9d9ff96;
  border-radius: 50%;
  box-shadow:
    0 0 18px #94c4fbaa,
    inset 0 0 14px #d2aaf49a;
  animation: lg-scene-wave 0.76s cubic-bezier(0.18, 0.62, 0.33, 1) both;
}
@keyframes lg-scene-wave {
  from {
    transform: translate(-50%, -50%) scale(0.015);
    opacity: 0.85;
  }
  to {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-wave-screen,
  .lg-wave-clip {
    visibility: hidden;
  }
}
</style>
