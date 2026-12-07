<template>
  <view class="lg-slide-native">
    <canvas
      v-if="surfaceType === 'webgl2'"
      type="webgl2"
      class="lg-slide-canvas"
      :style="{ opacity: drawn ? 1 : 0 }"
      aria-hidden="true"
    />
    <canvas
      v-else
      type="2d"
      class="lg-slide-canvas"
      :style="{ opacity: drawn ? 1 : 0 }"
      aria-hidden="true"
    />
    <view
      class="lg-slide-touch"
      :style="{ width: (config.height + 10) + 'px', transform: 'translateX(' + hitX + 'px)' }"
      @touchstart="down"
      @touchmove.stop.prevent="move"
      @touchend="up"
      @touchcancel="cancel"
    />
  </view>
</template>
<script setup lang="ts">
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
import { getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import { createSlideMotion, HINT_EVERY } from '../render/slide-motion'
import { slidePose } from '../render/slide-shape'
import { slideScene, type SlideLook } from '../render/slide-scene'
import { mountWxView, mountWx2D } from '../render/controls/wx-view'
const p = defineProps<{ config: SlideLook }>()
const emit = defineEmits<{
  confirm: []
  drawn: [boolean]
  pose: [
    {
      x: number
      y: number
      z: number
      off: number
      width: number
      fade: number
      status: number
      done: number
      spin: number
      swap: number
      progress: number
    },
  ]
}>()
const surfaceType = ref<'webgl2' | '2d'>('webgl2')
const hitX = ref(0)
const vm = getCurrentInstance(),
  drawn = ref(false)
const motion = createSlideMotion(p.config, () => emit('confirm'))
let spoken = -1
let gpu: ReturnType<typeof mountWxView>,
  scene: ReturnType<typeof slideScene>,
  left = 0,
  width = 0,
  dead = false,
  visible = true,
  pageShown = true
let frame: ReturnType<typeof setTimeout> | undefined,
  last = 0,
  timer: ReturnType<typeof setInterval> | undefined
let observer: ReturnType<typeof uni.createIntersectionObserver> | undefined,
  finger: number | undefined,
  pending = false,
  revision = 0
function tick(dt: number) {
  const active = motion.step(dt, false, !!gpu)
  const percent = Math.round(100 * Math.max(0, Math.min(1, motion.x.x / motion.travel)))
  if (!drawn.value || p.config.customIcon || percent !== spoken) {
    spoken = percent
    const s = slidePose(motion, p.config.height)
    hitX.value = Math.round(s.shown)
    emit('pose', {
      x: s.shown,
      y: s.stretchX,
      z: s.stretchY,
      off: s.off,
      width: Math.max(s.tailAt, s.headAt) + s.d,
      fade: s.fade,
      status: s.c,
      done: motion.dissolve.x,
      spin: motion.spin.x,
      swap: motion.swap.x,
      progress: s.p,
    })
  }
  return (
    active.moving ||
    (!!gpu && p.config.shimmers && motion.input === 'drag' && motion.press.x > 0.05) ||
    (p.config.state === 'pending' && motion.spin.x > 0.01 && !!gpu)
  )
}
function loop() {
  frame = undefined
  if (dead || !visible || !pageShown) return
  const now = Date.now(),
    dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
  last = now
  if (tick(dt)) frame = setTimeout(loop, 16)
  else last = 0
}
function wake() {
  if (dead || !visible || !pageShown) return
  if (gpu) gpu.wake()
  else if (!frame) frame = setTimeout(loop, 0)
}
function onDraw(ok: boolean) {
  drawn.value = ok
  emit('drawn', ok)
  if (!ok) {
    gpu = undefined
    if (!dead && surfaceType.value === 'webgl2') {
      surfaceType.value = '2d'
      nextTick(resize)
    }
    wake()
  }
}
function resize() {
  if (!vm?.proxy || dead) return
  const turn = ++revision,
    q = uni.createSelectorQuery().in(vm.proxy)
  q.select('.lg-slide-native').boundingClientRect()
  q.select('.lg-slide-canvas').fields({ node: true, size: true }, () => {})
  q.exec(([rect, canvas]: any[]) => {
    if (dead || turn !== revision || !rect?.width) return
    width = rect.width
    left = rect.left
    motion.size(width, p.config.height, p.config.height - 8)
    scene = slideScene(motion, width, () => p.config, tick)
    if (!gpu && !canvas?.node && surfaceType.value === 'webgl2') onDraw(false)
    if (!gpu && canvas?.node)
      try {
        gpu = (surfaceType.value === 'webgl2' ? mountWxView : mountWx2D)(
          canvas.node,
          () => scene,
          onDraw,
        )
        if (!gpu) onDraw(false)
      } catch {
        onDraw(false)
      }
    gpu?.show(visible && pageShown)
    wake()
  })
}
const point = (e: any, id?: number) =>
  Array.from((e.changedTouches?.length ? e.changedTouches : e.touches) ?? ([] as any)).find(
    (t: any) => id === undefined || (t.identifier ?? 0) === id,
  ) as any
const stamp = (e: any) => Number.isFinite(e.timeStamp) ? e.timeStamp : Date.now()
const localX = (t: any) => Number(t.clientX ?? t.pageX) - left
function down(e: any) {
  const t = point(e)
  if (!t || finger !== undefined || !width) return
  if (Number.isFinite(localX(t)) && motion.down(t.identifier ?? 0, localX(t), stamp(e))) {
    finger = t.identifier ?? 0
    pending = true
    wake()
  }
}
function move(e: any) {
  if (!pending) return
  const t = point(e, finger)
  if (t && Number.isFinite(localX(t)) && motion.move(finger!, localX(t), stamp(e))) wake()
}
function finish(e: any, cancelled: boolean) {
  if (!pending) return
  const t = point(e, finger)
  if (!t && !cancelled && (e.changedTouches?.length || e.touches?.length)) return
  if (t && !cancelled && Number.isFinite(localX(t))) motion.move(finger!, localX(t), stamp(e))
  motion.up(finger!, stamp(e), cancelled)
  release()
  wake()
}
function up(e: any) {
  finish(e, false)
}
function cancel(e: any) {
  finish(e, true)
}
function release() {
  finger = undefined
  pending = false
}
function visibility() {
  clearInterval(timer)
  clearTimeout(frame)
  frame = undefined
  last = 0
  gpu?.show(visible && pageShown)
  if (!visible || !pageShown) {
    motion.cancel()
    release()
    return
  }
  if (p.config.hint)
    timer = setInterval(() => {
      if (motion.nudge()) wake()
    }, HINT_EVERY)
  wake()
}
watch(
  () => p.config,
  (value, old) => {
    motion.update(value)
    if (value.height !== old.height) resize()
    if (old.hint !== value.hint) visibility()
    wake()
  },
)
onMounted(() => {
  nextTick(resize)
  if (vm?.proxy) {
    observer = uni.createIntersectionObserver(vm.proxy)
    observer.relativeToViewport().observe('.lg-slide-native', (e) => {
      visible = e.intersectionRatio > 0
      visibility()
    })
  }
  uni.onWindowResize?.(resize)
  visibility()
})
onHide(() => {
  pageShown = false
  visibility()
})
onShow(() => {
  pageShown = true
  visibility()
})
onBeforeUnmount(() => {
  dead = true
  observer?.disconnect()
  clearTimeout(frame)
  clearInterval(timer)
  gpu?.dispose()
  uni.offWindowResize?.(resize)
})
</script>
<style>
.lg-slide-native,
.lg-slide-touch {
  position: absolute;
  inset: 0;
  z-index: 45;
}
.lg-slide-canvas {
  position: absolute;
  left: -16px;
  top: -16px;
  width: calc(100% + 32px);
  height: calc(100% + 32px);
  pointer-events: none;
}
.lg-slide-touch {
  background: transparent;
  right: auto;
  touch-action: none;
}
</style>
