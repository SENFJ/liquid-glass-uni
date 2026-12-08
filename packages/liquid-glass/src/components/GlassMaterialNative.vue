<template>
  <view class="lg-native-material" aria-hidden="true" :class="{ 'lg-native-material--rest': !ready }">
    <image
      v-if="image"
      class="lg-native-material__image lg-paint"
      data-lg-order="2"
      :data-lg-picture="pictureID"
      :data-lg-renderer="image.renderer"
      :src="image.src"
      :style="imageStyle"
      mode="scaleToFill"
      @load="loaded"
      @error="failed"
    />
  </view>
</template>
<script setup lang="ts">
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
import {
  getCurrentInstance,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  computed,
  shallowRef,
  ref,
  watch,
} from 'vue'
import { onShow, onHide } from '@dcloudio/uni-app'
import type { Box } from '../logic/platform'
import { useGlassPicture } from '../render/wx-backdrop'
import { searchBudPoses, useWxMaterial, type MaterialImage } from '../render/wx-material'
import { searchBudMotion } from '../logic/parts'
import { BUD, clamp, stepSpring, SPRINGS, type Spring } from '../render/engine'
import type { Optic } from '../render/host'
const p = defineProps<{ config: Optic }>()
const emit = defineEmits<{ drawn: [boolean] }>()
const image = shallowRef<MaterialImage>(),
  ready = ref(false)
const instance = getCurrentInstance()
const pictureID = useGlassPicture(() => image.value?.src || '')
const imageStyle = computed(() => {
  const m = image.value?.inset
  return m
    ? {
        left: -m.x + 'px',
        top: -m.top + 'px',
        width: 'calc(100% + ' + 2 * m.x + 'px)',
        height: 'calc(100% + ' + (m.top + m.bottom) + 'px)',
      }
    : {}
})
function loaded(e: any) {
  const frame = image.value
  if (!frame || Number(e.detail?.width) !== frame.width || Number(e.detail?.height) !== frame.height) {
    failed()
    return
  }
  if (!ready.value) {
    ready.value = true
    emit('drawn', true)
  }
}
function failed() {
  if (ready.value) {
    ready.value = false
    emit('drawn', false)
  }
}
function measure(): Promise<(Box & { borderTopLeftRadius?: string }) | undefined> {
  return new Promise((resolve) => {
    uni
      .createSelectorQuery()
      .in(instance?.proxy)
      .select('.lg-native-material')
      .fields({ rect: true, size: true, computedStyle: ['borderTopLeftRadius'] } as any, (r: any) =>
        resolve(r || undefined),
      )
      .exec()
  })
}
const painter = useWxMaterial(),
  split = { x: p.config.droplet === 'apart' ? 1 : 0, v: 0 }
const buds: Spring[] = []
const moveIcons = inject(searchBudMotion, undefined)
let budClock = 0
let sample: Awaited<ReturnType<typeof painter.sample>> | undefined
let revision = 0,
  gone = false,
  visible = true,
  showing = true,
  timer: ReturnType<typeof setTimeout> | undefined
let liveTimer: ReturnType<typeof setTimeout> | undefined
let last = 0,
  observer: ReturnType<typeof uni.createIntersectionObserver> | undefined
function paint() {
  timer = undefined
  if (gone || !visible || !showing || !sample) return
  const now = Date.now()
  const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60
  const apart = p.config.droplet === 'apart' && (p.config.contact?.down ?? 0) < 0.04
  const row = (p.config.wxDropCount ?? 0) > 1
  const spring = row
    ? apart ? SPRINGS.budBody : SPRINGS.budIn
    : apart ? SPRINGS.dropletOut : SPRINGS.dropletIn
  let moving = stepSpring(split, Number(apart), spring, dt)
  budClock = apart ? budClock + dt : 0
  buds.length = row ? Math.min(4, p.config.wxDropCount!) : 0
  for (let i = 0; i < buds.length; i++) {
    const out = apart && budClock >= BUD.wait + (i ? BUD.lead + (i - 1) * BUD.stagger : 0)
    const bud = (buds[i] ??= { x: 0, v: 0 })
    if (stepSpring(bud, Number(out), out ? SPRINGS.budOut : SPRINGS.budIn, dt) || (apart && !out)) moving = true
  }
  last = now
  let value: MaterialImage | undefined
  const poses = searchBudPoses(buds, p.config.wxDropPitch ?? 0)
  try {
    value = painter.draw(sample, p.config, p.config.contact, clamp(split.x, 0, row ? 1.2 : 1.06), poses)
  } catch {
    /* WXSS keeps the material visible on a lost context. */
  }
  if (value?.src && value.src !== 'data:,') {
    if (image.value && (image.value.width !== value.width || image.value.height !== value.height)) failed()
    image.value = value
    if (row) moveIcons?.(poses)
  } else if (image.value) {
    image.value = undefined
    failed()
  }
  if (moving) wake()
}
function wake() {
  if (!timer && visible && showing && !gone) timer = setTimeout(paint, Math.max(0, 32 - (Date.now() - last)))
}
async function refresh() {
  clearTimeout(liveTimer)
  if (gone || !visible || !showing) return
  const run = ++revision
  await nextTick()
  const measured = await measure()
  // The panel's contents are scaled during its opening spring. Sample the resting box behind it.
  const rect = p.config.wxBounds ?? measured
  if (!rect?.width || !rect.height || gone || run !== revision) return
  const ref = p.config.backdrop
    ? await new Promise<Box | undefined>((resolve) => {
        uni
          .createSelectorQuery()
          .select(p.config.backdrop!)
          .boundingClientRect((r) => resolve(r as Box))
          .exec()
      })
    : undefined
  try {
    const cssRadius = measured?.borderTopLeftRadius || ''
    const corner = cssRadius.endsWith('%')
      ? (Math.min(rect.width, rect.height) * parseFloat(cssRadius)) / 100
      : parseFloat(cssRadius)
    const result = await painter.sample(rect, p.config, ref, Number.isFinite(corner) ? corner : rect.height / 2)
    if (gone || run !== revision) return
    sample = result
    wake()
  } catch {
    /* A lost canvas leaves the last visible material in place. */
  }
  if (p.config.live && visible && showing && !gone && run === revision) liveTimer = setTimeout(refresh, 100)
}
watch([
  () => p.config.backdropImage,
  () => p.config.backdrop,
  () => p.config.radius,
  () => p.config.live,
  () => p.config.wxLayoutKey,
  () => p.config.wxBounds?.width,
  () => p.config.wxBounds?.height,
  () => p.config.wxBounds?.left,
  () => p.config.wxBounds?.top,
  () => (p.config.optics?.shadow ?? 1) > 0,
], refresh, { flush: 'post' })
watch(
  () => p.config,
  (v, old) => {
    if (v.contact?.down && !old?.contact?.down) void refresh()
    wake()
  },
)
onMounted(() => {
  void refresh()
  uni.onWindowResize?.(refresh)
  if (instance?.proxy) {
    observer = uni.createIntersectionObserver(instance.proxy)
    observer.relativeToViewport().observe('.lg-native-material', (e) => {
      const was = visible
      visible = e.intersectionRatio > 0
      if (visible && !was) void refresh()
    })
  }
})
onHide(() => {
  showing = false
  ++revision
  clearTimeout(liveTimer)
  clearTimeout(timer)
  timer = undefined
})
onShow(() => {
  showing = true
  if (instance?.isMounted) void refresh()
})
onBeforeUnmount(() => {
  gone = true
  ++revision
  clearTimeout(liveTimer)
  clearTimeout(timer)
  observer?.disconnect()
  uni.offWindowResize?.(refresh)
  failed()
  painter.dispose()
})
</script>
<style>
.lg-native-material,
.lg-native-material__image {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  border-radius: inherit;
  pointer-events: none;
}
.lg-native-material {
  z-index: -1;
  overflow: visible;
}
.lg-native-material__image {
  border-radius: 0;
  display: block;
}
.lg-wx-painted {
  background: transparent !important;
  border-color: transparent !important;
  box-shadow: none !important;
  -webkit-backdrop-filter: none !important;
  backdrop-filter: none !important;
}
.lg-wx-painted .lg-field__main,
.lg-wx-painted .lg-field__clear {
  background: transparent;
  border-color: transparent;
}
.lg-native-material--rest {
  box-shadow:
    inset 0 1px 2px #ffffffcc,
    inset 0 -2px 4px #24334d1c;
  background: linear-gradient(155deg, #ffffff22, transparent 52%, #9baec013);
}
.lg-native-material--rest .lg-native-material__image {
  opacity: 0;
}
</style>
