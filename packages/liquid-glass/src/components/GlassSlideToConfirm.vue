<template>
  <view
    ref="host"
    :id="sweepOrigin.id"
    class="lg-slide"
    data-glass-host=""
    data-glass-confirm=""
    :class="{
      'lg-slide--disabled': disabled,
      'lg-slide--error': state === 'error',
      'lg-slide--native': drawn,
      'lg-slide--at-rest': state === 'idle' && nativePose.progress < 0.02,
      'lg-slide--custom': look.customIcon,
      'lg-slide--bare': !fill,
    }"
    :style="hostStyle"
    role="slider"
    :tabindex="disabled ? -1 : 0"
    :aria-label="idleLabel"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(nativePose.progress * 100)"
    :aria-valuetext="status || text"
    :aria-busy="state === 'pending'"
    :aria-disabled="disabled || state === 'pending' || state === 'success'"
  >
    <view data-glass-slide="track" class="lg-slide__track" :style="nativeStyles.track">
      <view data-glass-slide="bed" class="lg-slide__bed" />
      <view data-glass-slide="done" class="lg-slide__done" :style="nativeStyles.done" />
      <view data-glass-slide="status" class="lg-slide__status" :style="nativeStyles.status">
        {{ lastStatus }}
      </view>
    </view>
    <view data-glass-slide="label" class="lg-slide__label" :style="nativeStyles.label">
      <view class="lg-slide__text lg-paint" :data-lg-text="text" data-lg-order="4">
        <text>{{ text }}</text>
        <view v-if="look.shimmers" data-glass-slide="band" class="lg-slide__band" :style="bandStyle">
          <text>{{ text }}</text>
        </view>
      </view>
    </view>
    <view data-glass-slide="fill" class="lg-slide__fill" :style="nativeStyles.fill">
      <view data-glass-slide="copy" class="lg-slide__copy">{{ text }}</view>
    </view>
    <view data-glass-slide="thumb" class="lg-slide__thumb" :style="nativeStyles.thumb">
      <view data-glass-slide="disc" class="lg-slide__disc" :style="nativeStyles.disc" />
      <view data-glass-slide="mark" class="lg-slide__mark" :style="nativeStyles.mark">
        <view data-glass-slide="glyph">
          <slot name="icon">
            <!-- #ifdef MP-WEIXIN -->
            <GlassIcon name="arrow-right" :size="look.iconSize" />
            <!-- #endif -->
          </slot>
        </view>
      </view>
      <view data-glass-slide="spinner" class="lg-slide__stack" :style="nativeStyles.spinner">
        <!-- #ifdef MP-WEIXIN -->
        <view class="lg-slide__spinner" />
        <!-- #endif -->
      </view>
      <view data-glass-slide="check" class="lg-slide__stack lg-slide__check" :style="nativeStyles.check">
        <!-- #ifdef MP-WEIXIN -->
        <GlassIcon name="check" :size="look.iconSize" />
        <!-- #endif -->
      </view>
    </view>
    <!-- #ifdef H5 || APP-PLUS -->
    <GlassSlideView :config="look" @confirm="execute" />
    <!-- #endif -->
    <!-- #ifdef MP-WEIXIN -->
    <GlassSlideNative :config="look" @confirm="execute" @drawn="setDrawn" @pose="setPose" />
    <!-- #endif -->
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
import { useGlassBackdrop } from '../render/wx-backdrop'
useGlassBackdrop(true)
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
import GlassSlideNative from './GlassSlideNative.vue'
import GlassIcon from './GlassIcon.vue'
// #endif
// #ifdef H5 || APP-PLUS
import GlassSlideView from './GlassSlideView.vue'
// #endif
import { computed, ref, shallowRef, useSlots, watch } from 'vue'
import { SLIDE_HEIGHT } from '../render/slide-motion'
import { useSweepOrigin } from '../logic/native-sweep'
import { runGlassAction, type GlassActionSweep } from '../logic/sweep'
import { limit, useGlassAction } from '../logic/interaction'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
const p = withDefaults(
  defineProps<{
    label?: string
    pendingLabel?: string
    successLabel?: string
    errorLabel?: string
    action: () => unknown
    sweep?: GlassActionSweep
    threshold?: number
    size?: keyof typeof SLIDE_HEIGHT
    resetAfter?: number
    resetKey?: unknown
    disabled?: boolean
    hint?: boolean
    shimmer?: boolean
    fill?: boolean
    mirror?: boolean
    color?: string
  }>(),
  {
    threshold: 0.9,
    size: 'md',
    resetAfter: 0,
    hint: true,
    shimmer: true,
    fill: true,
    color: '#3291ff',
  },
)
const idleLabel = computed(() => p.label ?? locale.value.slideLabel)
const emit = defineEmits<{ confirm: []; error: [unknown] }>()
const host = ref(),
  slots = useSlots(),
  drawn = ref(false)
const sweepOrigin = useSweepOrigin(host)
const resetToken = ref(0)
const {
  state,
  execute,
  reset: clearAction,
} = useGlassAction(
  () => runGlassAction(sweepOrigin.control(), p.action, p.sweep),
  () => p.resetAfter,
  () => p.resetKey,
  (e) => emit('error', e),
  () => emit('confirm'),
)
function reset() {
  resetToken.value++
  clearAction()
}
watch(
  () => p.resetKey,
  () => {
    resetToken.value++
  },
)
const status = computed(() =>
  state.value === 'pending'
    ? (p.pendingLabel ?? locale.value.slidePending)
    : state.value === 'success'
      ? (p.successLabel ?? locale.value.slideSuccess)
      : '',
)
const lastStatus = ref('')
watch(
  status,
  (s) => {
    if (s) lastStatus.value = s
  },
  { immediate: true },
)
const text = computed(() =>
  state.value === 'error' ? (p.errorLabel ?? locale.value.slideError) : idleLabel.value,
)
const look = computed(() => ({
  resetToken: resetToken.value,
  state: state.value,
  disabled: !!p.disabled,
  threshold: limit(p.threshold, 0, 1),
  hint: p.hint,
  shimmers: p.shimmer && !p.disabled && state.value !== 'error',
  fill: p.fill,
  mirror: !!p.mirror,
  customIcon: !!slots.icon,
  height: SLIDE_HEIGHT[p.size],
  fontSize: { sm: 13, md: 14, lg: 15, xl: 20 }[p.size],
  iconSize: { sm: 16, md: 18, lg: 20, xl: 32 }[p.size],
  label: text.value,
  status: lastStatus.value,
  color: p.color,
}))
const hostStyle = computed(() => ({
  '--slide-h': look.value.height + 'px',
  '--slide-font': look.value.fontSize + 'px',
  '--slide-icon': look.value.iconSize + 'px',
  '--slide-color': p.color,
}))
const bandStyle = computed(() => {
  const mask =
    'linear-gradient(90deg,transparent calc(50% - ' +
    text.value.length * 2 +
    'px),#000 50%,transparent calc(50% + ' +
    text.value.length * 2 +
    'px))'
  return { maskImage: mask, WebkitMaskImage: mask }
})
const nativePose = shallowRef({
  x: 0,
  y: 1,
  z: 1,
  off: 0,
  width: 0,
  fade: 1,
  status: 0,
  done: 0,
  spin: 0,
  swap: 0,
  progress: 0,
})
function setPose(v: typeof nativePose.value) {
  nativePose.value = v
}
function setDrawn(v: boolean) {
  drawn.value = v
}
const nativeStyles = computed(() => {
  let css: Record<string, Record<string, string | number>> = {}
  // #ifdef MP-WEIXIN
  const v = nativePose.value
  css = {
    track: { left: v.off + 'px' },
    status: { opacity: v.status },
    done: { opacity: v.done },
    label: { opacity: v.fade },
    fill: {
      width: v.width + 'px',
      transform: 'translateX(' + v.off + 'px)',
      visibility: !drawn.value && p.fill && v.progress > 0.01 ? 'visible' : 'hidden',
    },
    thumb: { transform: 'translateX(' + v.x + 'px)' },
    disc: { transform: 'scale(' + v.y + ',' + v.z + ')', opacity: 1 - v.done },
    mark: { opacity: (1 - v.spin) * (1 - v.swap) },
    spinner: { opacity: v.spin },
    check: { opacity: v.swap },
  }
  // #endif
  return css
})
defineExpose({ state, reset })
</script>
<style>
.lg-slide {
  position: relative;
  isolation: isolate;
  display: block;
  box-sizing: border-box;
  width: 100%;
  height: var(--slide-h);
  border-radius: 999px;
  font:
    500 var(--slide-font) / 1.25 -apple-system,
    'PingFang SC',
    Roboto,
    sans-serif;
  color: #525252;
  white-space: nowrap;
  user-select: none;
  touch-action: pan-y;
  cursor: grab;
  -webkit-tap-highlight-color: transparent;
}
.lg-slide--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
.lg-slide:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 2px;
}
.lg-slide__track,
.lg-slide__bed,
.lg-slide__done {
  position: absolute;
  inset: 0;
}
.lg-slide__bed {
  top: -8px;
  bottom: -8px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.06);
  clip-path: inset(8px 0 round 999px);
}
.lg-slide__done {
  border-radius: 999px;
  background: var(--slide-color);
  opacity: 0;
}
.lg-slide__status {
  position: absolute;
  right: 100%;
  top: 0;
  height: 100%;
  display: flex;
  align-items: center;
  padding-right: 12px;
  color: #171717;
  opacity: 0;
}
.lg-slide__label,
.lg-slide__copy {
  position: absolute;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  overflow: hidden;
  padding: 0 8px;
}
.lg-slide__label {
  inset: 0 0 0 var(--slide-h);
}
.lg-slide__text {
  position: relative;
}
.lg-slide__text:has(.lg-slide__band) {
  color: #999;
}
.lg-slide--error .lg-slide__text {
  color: #dc2626;
}
.lg-slide__band,
.lg-slide__band > text,
.lg-slide__band > uni-text {
  position: absolute;
  inset: 0;
  transform: translateX(-75%);
  color: #171717;
}
.lg-slide__band > text,
.lg-slide__band > uni-text {
  transform: translateX(75%);
}
.lg-slide__fill {
  position: absolute;
  left: 4px;
  top: -4px;
  height: calc(var(--slide-h) + 8px);
  width: calc(var(--slide-h) - 8px);
  color: #fff;
  background: var(--slide-color);
  border-radius: 999px;
  overflow: hidden;
  clip-path: inset(8px 0 round 999px);
}
.lg-slide__copy {
  height: var(--slide-h);
  left: calc(var(--slide-h) - 4px);
  top: 4px;
}
.lg-slide__thumb {
  position: absolute;
  top: 4px;
  left: 4px;
  z-index: 40;
  width: calc(var(--slide-h) - 8px);
  height: calc(var(--slide-h) - 8px);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #171717;
  transition: color 0.15s;
}
.lg-slide__disc {
  position: absolute;
  inset: 0;
  background: #fff;
  border-radius: 50%;
  box-shadow:
    0 1px 2px #00000024,
    0 3px 8px #0000001f;
}
[data-glass-moving] .lg-slide__disc {
  opacity: 0;
}
[data-glass-traveling]:not(.lg-slide--bare) .lg-slide__thumb {
  color: var(--glass-slide-ink, #fff);
}
.lg-slide__mark,
.lg-slide__mark > view,
.lg-slide__mark > uni-view,
.lg-slide__stack {
  display: flex;
  align-items: center;
  justify-content: center;
}
.lg-slide__mark {
  position: relative;
}
.lg-slide__stack {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
}
.lg-slide__check {
  color: var(--glass-slide-ink, #fff);
}
.lg-slide__thumb svg {
  display: block;
  width: var(--slide-icon);
  height: var(--slide-icon);
}
.lg-slide__spinner {
  width: var(--slide-icon);
  height: var(--slide-icon);
  border-radius: 50%;
  border: 2px solid currentColor;
  border-right-color: transparent;
  box-sizing: border-box;
}
[data-glass-spin],
.lg-slide__spinner {
  animation: lg-slide-spin 1s linear infinite;
}
@keyframes lg-slide-spin {
  to {
    transform: rotate(360deg);
  }
}
.lg-slide--native .lg-slide__track,
.lg-slide--native .lg-slide__label,
.lg-slide--native .lg-slide__fill,
.lg-slide--native .lg-slide__thumb {
  visibility: hidden;
}
.lg-slide--native.lg-slide--custom .lg-slide__mark {
  visibility: visible;
  pointer-events: none;
}
.lg-slide--native.lg-slide--custom .lg-slide__thumb {
  z-index: 46;
}
/* #ifdef MP-WEIXIN */
.lg-slide--native.lg-slide--at-rest .lg-slide__label {
  z-index: 46;
  pointer-events: none;
}
.lg-slide--at-rest .lg-slide__band {
  visibility: visible;
  animation: lg-band 2s linear infinite;
}
.lg-slide--at-rest .lg-slide__band > text {
  animation: lg-band 2s linear infinite reverse;
}
@keyframes lg-band {
  from {
    transform: translateX(-75%);
  }
  to {
    transform: translateX(75%);
  }
}
/* #endif */
@media (prefers-reduced-motion: reduce) {
  .lg-slide__band {
    display: none;
  }
}
</style>
