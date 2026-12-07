<template>
  <button
    @keydown="activateWithKey"
    tabindex="0"
    role="button"
    ref="host"
    :id="sweepOrigin.id"
    class="lg-action"
    :class="[
      'lg-action--' + size,
      {
        'lg-wx-painted': drawn && !disabled,
        'lg-action--drawn': drawn,
        'lg-action--merged': busy,
        'lg-action--tinted': material === 'tinted',
      },
    ]"
    data-glass-host=""
    :data-glass-tempo="pace"
    :style="{
      ...controlStyle(size),
      transform: press.style(),
      '--action-label-width': labelWidth ? labelWidth + 'px' : undefined,
    }"
    :disabled="disabled"
    :aria-disabled="disabled || busy"
    :aria-label="caption"
    :aria-busy="state === 'pending'"
    hover-class="none"
    @touchstart="press.down"
    @touchmove="press.move"
    @touchend="press.end"
    @touchcancel="press.end"
    @click="execute"
  >
    <GlassLayer
      @drawn="drawn = $event"
      :config="{
        material,
        tint,
        contact: press.contact(),
        droplet: busy ? 'merged' : 'apart',
        wxLayoutKey: materialRevision,
        pulse: state === 'success',
        pulseHold,
        disabled,
        active: state === 'pending',
      }"
    />
    <view
      class="lg-action__label lg-paint"
      :data-lg-text="caption"
      data-lg-order="4"
      aria-live="polite"
      @transitionend.self="layoutSettled"
    >
      <text class="lg-action__measure" aria-hidden="true">{{ caption }}</text>
      <GlassSwap :text="caption" />
    </view>
    <view class="lg-action__space" aria-hidden="true" @transitionend.self="layoutSettled" />
    <view v-if="!busy" class="lg-action__divider" data-glass-fallback="" aria-hidden="true" />
    <view class="lg-action__drop" data-glass-drop="" aria-hidden="true">
      <svg
        v-if="state === 'pending'"
        class="lg-action__svg"
        data-glass-spin=""
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M21 12a9 9 0 1 1-6.22-8.56" />
      </svg>
      <svg
        v-else-if="state === 'success'"
        class="lg-action__svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path data-glass-draw="" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
      <slot v-else name="icon"><GlassIcon name="arrow-right" :size="iconSize" /></slot>
    </view>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
import { useGlassBackdrop } from '../render/wx-backdrop'
useGlassBackdrop(true)
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'

import { computed, ref, watch, nextTick, onMounted } from 'vue'
import { controlStyle } from '../static/control-size.js'
import { useSweepOrigin } from '../logic/native-sweep'
import { runGlassAction, type GlassActionSweep } from '../logic/sweep'
import GlassLayer from './GlassLayer.vue'
import { useNativePress } from '../logic/button-touch'
import { useMeasure } from '../logic/platform'
const materialRevision = ref(0)
function layoutSettled() {
  // #ifdef MP-WEIXIN
  materialRevision.value++
  // #endif
}
import GlassIcon from './GlassIcon.vue'
import GlassSwap from './GlassSwap.vue'
import { useGlassAction } from '../logic/interaction'
import { useGlassLocale } from '../logic/locale'
import { useGlassTempo } from '../logic/tempo'
const locale = useGlassLocale()
const p = withDefaults(
  defineProps<{
    label: string
    action: () => unknown
    sweep?: GlassActionSweep
    pendingLabel?: string
    successLabel?: string
    errorLabel?: string
    resetAfter?: number
    resetKey?: unknown
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    material?: 'clear' | 'tinted'
    tint?: number
    tempo?: 'quick' | 'default'
  }>(),
  {
    resetAfter: 0,
    size: 'md',
    material: 'clear',
    tint: 0.6,
  },
)
const host = ref()
const sweepOrigin = useSweepOrigin(host)
const emit = defineEmits<{ error: [error: unknown]; success: [] }>()
const { state, execute, reset } = useGlassAction(
  () => runGlassAction(sweepOrigin.control(), p.action, p.sweep),
  () => p.resetAfter,
  () => p.resetKey,
  (error) => emit('error', error),
  () => emit('success'),
)
const busy = computed(() => state.value === 'pending' || state.value === 'success')
const drawn = ref(false)
const press = useNativePress('.lg-action', () => !p.disabled && !busy.value)
const caption = computed(
  () =>
    ({
      idle: p.label,
      pending: p.pendingLabel ?? locale.value.actionPending,
      success: p.successLabel ?? locale.value.actionSuccess,
      error: p.errorLabel ?? locale.value.actionError,
    })[state.value],
)
const pace = useGlassTempo(() => p.tempo)
const pulseHold = computed(
  () =>
    Math.max(
      0.54,
      (pace.value === 'quick' ? 0.25 : 0.4) + Math.max(0, Array.from(caption.value).length - 1) * 0.01,
    ) + 0.6,
)
// #ifdef MP-WEIXIN
watch(state, (value) => {
  if (value === 'success') press.pulse(pulseHold.value)
})
// #endif
const measure = useMeasure('.lg-action__measure'),
  labelWidth = ref(0),
  iconSize = computed(() => ({ sm: 14, md: 16, lg: 18 })[p.size])
let revision = 0
async function sizeLabel() {
  const turn = ++revision
  await nextTick()
  const box = await measure()
  if (turn === revision && box?.width) labelWidth.value = box.width
}
onMounted(sizeLabel)
watch([caption, () => p.size], sizeLabel)
defineExpose({ reset, state })
</script>
<style>
.lg-action {
  --apart: 65px;
  --merged: 36px;
  --action-pad: 20px;
  --glass-letter-time: 0.4s;
  --glass-letter-ease: ease-out;
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  white-space: nowrap;
  overflow: visible;
  height: var(--lg-control-height);
  padding: 0 var(--merged) 0 var(--action-pad);
  margin: 0;
  border: 1px solid #0000001a;
  border-radius: 999px;
  background: #ffffff99;
  color: #171717;
  font:
    600 14px/1 'PingFang SC',
    Roboto,
    sans-serif;
  cursor: pointer;
}
.lg-action::after {
  border: 0;
}
.lg-action[data-glass-tempo='quick'] {
  --glass-letter-time: 0.25s;
  --glass-letter-ease: cubic-bezier(0.23, 1, 0.32, 1);
}
.lg-action--sm {
  --apart: 52px;
  --merged: 30px;
  --action-pad: 16px;
  font-size: 13px;
}
.lg-action--lg {
  --apart: 78px;
  --merged: 42px;
  --action-pad: 24px;
  font-size: 15px;
}
.lg-action[data-glass-tone='dark'] {
  color: #ffffff;
}
.lg-action[data-glass-tone='light'] {
  color: #171717;
}
.lg-action--tinted {
  background: var(--glass-color, #325fde);
  color: white;
}
.lg-action__label {
  display: inline-flex;
  position: relative;
  align-items: center;
  box-sizing: content-box;
  margin: -16px;
  padding: 16px;
  overflow: hidden;
  width: var(--action-label-width, auto);
  transition: width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
  scale: var(--glass-bend, 1);
  mask-image:
    linear-gradient(to right, transparent, #000 8px, #000 calc(100% - 8px), transparent),
    linear-gradient(to bottom, transparent, #000 8px, #000 calc(100% - 8px), transparent);
  mask-composite: intersect;
  -webkit-mask-image:
    linear-gradient(to right, transparent, #000 8px, #000 calc(100% - 8px), transparent),
    linear-gradient(to bottom, transparent, #000 8px, #000 calc(100% - 8px), transparent);
  -webkit-mask-composite: source-in;
}
.lg-action__measure {
  position: absolute;
  visibility: hidden;
  white-space: pre;
}
.lg-action__space {
  flex: none;
  width: calc(var(--apart) - var(--merged));
  transition: width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.lg-action--merged .lg-action__space {
  width: 0;
}
.lg-action__drop {
  position: absolute;
  right: 0;
  top: 0;
  width: var(--lg-control-height);
  height: var(--lg-control-height);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  scale: var(--glass-bend, 1);
  transition: translate 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.lg-action--merged .lg-action__drop {
  translate: -3px 0;
}
.lg-action__svg {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}
.lg-action--sm .lg-action__svg {
  width: 14px;
  height: 14px;
}
.lg-action--lg .lg-action__svg {
  width: 18px;
  height: 18px;
}
.lg-action__divider {
  position: absolute;
  right: var(--lg-control-height);
  top: 8px;
  bottom: 8px;
  width: 1px;
  background: currentColor;
  opacity: 0.2;
}
.lg-action[data-glass-ready] .lg-action__divider {
  display: none;
}
.lg-action[disabled] {
  opacity: 0.4;
}
@media (prefers-reduced-motion: reduce) {
  .lg-action__space,
  .lg-action__drop,
  .lg-action__label {
    transition: none;
  }
}
.lg-action__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: lg-spin 0.8s linear infinite;
}
@keyframes lg-spin {
  to {
    transform: rotate(1turn);
  }
}
.lg-action:focus-visible {
  outline: 2px solid #327cee;
  outline-offset: 3px;
}
/* #ifdef MP-WEIXIN */
.lg-action--drawn {
  background: transparent;
  border-color: transparent;
}
.lg-action--drawn .lg-action__divider {
  visibility: hidden;
}
.lg-action--drawn .lg-action__drop {
  background: transparent;
}
/* #endif */
</style>
