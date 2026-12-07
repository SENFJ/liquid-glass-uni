<template>
  <view class="lg-native-control" aria-hidden="true">
    <canvas
      class="lg-native-control__canvas"
      v-if="surfaceType === 'webgl2'"
      type="webgl2"
      :style="canvasStyle"
    />
    <canvas class="lg-native-control__canvas" v-else type="2d" :style="canvasStyle" />
  </view>
</template>
<script setup lang="ts">
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
import {
  computed,
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import {
  checkboxView,
  sliderView,
  switchView,
  type ControlConfig,
  type ControlView,
} from '../render/controls/specs'
import { mountWxView, mountWx2D } from '../render/controls/wx-view'
const p = defineProps<{ config: ControlConfig }>(),
  emit = defineEmits<{ drawn: [boolean] }>()
const surfaceType = ref<'webgl2' | '2d'>('webgl2')
const vm = getCurrentInstance()
const factory = { slider: sliderView, switch: switchView, checkbox: checkboxView }[p.config.kind](
  p.config,
)
const bounds = shallowRef({ width: 0, height: 0, left: 0, top: 0 }),
  drawn = ref(false)
let width = 0,
  spec: ControlView,
  gpu: ReturnType<typeof mountWxView>,
  dead = false,
  pageShown = true,
  visible = true
let observer: ReturnType<typeof uni.createIntersectionObserver> | undefined
const canvasStyle = computed(() => ({
  width: bounds.value.width + 'px',
  height: bounds.value.height + 'px',
  left: bounds.value.left + 'px',
  top: bounds.value.top + 'px',
  opacity: drawn.value ? 1 : 0,
}))
function refresh() {
  if (!width) return
  spec = factory(p.config, width)
  const { left, top, width: w, height } = spec,
    b = bounds.value
  if (left !== b.left || top !== b.top || w !== b.width || height !== b.height)
    bounds.value = { left, top, width: w, height }
  gpu?.wake()
}
function ready(value: boolean) {
  if (drawn.value !== value) {
    drawn.value = value
    emit('drawn', value)
  }
  if (!value && !dead && surfaceType.value === 'webgl2') {
    gpu = undefined
    surfaceType.value = '2d'
    nextTick(measure)
  }
}
function measure() {
  if (dead || !vm?.proxy) return
  const q = uni.createSelectorQuery().in(vm.proxy)
  q.select('.lg-native-control').boundingClientRect()
  q.select('.lg-native-control__canvas').fields({ node: true }, () => {})
  q.exec(([box, canvas]: any[]) => {
    if (dead || !box?.width) return
    width = box.width
    refresh()
    if (!gpu && !canvas?.node && surfaceType.value === 'webgl2') ready(false)
    if (!gpu && canvas?.node)
      try {
        gpu = (surfaceType.value === 'webgl2' ? mountWxView : mountWx2D)(canvas.node, () => spec, ready)
        if (!gpu) ready(false)
      } catch {
        ready(false)
      }
    gpu?.show(visible && pageShown)
  })
}
watch(() => p.config, refresh)
onMounted(() => {
  nextTick(measure)
  uni.onWindowResize?.(measure)
  if (vm?.proxy) {
    observer = uni.createIntersectionObserver(vm.proxy)
    observer.relativeToViewport().observe('.lg-native-control', (e) => {
      visible = e.intersectionRatio > 0
      gpu?.show(pageShown && visible)
    })
  }
})
onShow(() => {
  pageShown = true
  gpu?.show(visible)
})
onHide(() => {
  pageShown = false
  gpu?.show(false)
})
onBeforeUnmount(() => {
  dead = true
  gpu?.dispose()
  observer?.disconnect()
  uni.offWindowResize?.(measure)
})
</script>
<style>
.lg-native-control {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
}
.lg-native-control__canvas {
  position: absolute;
  max-width: none;
  pointer-events: none;
}
</style>
