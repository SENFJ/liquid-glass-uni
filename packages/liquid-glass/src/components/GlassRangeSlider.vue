<template>
  <view class="lg-range" :class="'lg-range--' + size">
    <view class="lg-range__heading">
      <text>{{ labelText }}</text>
      <text v-if="showValue" class="lg-range__value">{{ current }}</text>
    </view>
    <view
      class="lg-range__rail"
      :data-native-drawn="nativeDrawn ? 'yes' : undefined"
      data-glass-host=""
      role="slider"
      :tabindex="disabled ? -1 : 0"
      :aria-label="labelText"
      :aria-valuemin="min"
      :aria-valuemax="max"
      :aria-valuenow="current"
      :aria-disabled="disabled"
      :style="look"
      @keydown="key"
      @mousedown="drag.down"
      @touchstart="drag.down"
      @touchmove="drag.move"
      @touchend="drag.up"
      @touchcancel="drag.cancel"
    >
      <view class="lg-control-fallback lg-range__track">
        <view class="lg-range__fill" :style="{ width: percent }" />
      </view>
      <view
        class="lg-control-fallback lg-range__thumb"
        :class="{ 'lg-range__thumb--held': active }"
        :style="{ left: percent }"
      />
      <GlassLayer
        @drawn="nativeDrawn = $event"
        :config="{
          kind: 'slider',
          fraction,
          active,
          size,
          color,
          restFrost,
          refraction,
          dispersion,
          rimIntensity,
          magnification,
          motionStretch,
          motionSmoothing,
          pressSpeed,
          pressBounce,
        }"
      />
    </view>
    <input
      v-if="name"
      class="lg-hidden-value"
      style="display: none"
      :name="name"
      :value="String(current)"
      tabindex="-1"
      aria-hidden="true"
    />
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, ref } from 'vue'
import GlassLayer from './GlassLayer.vue'
import { useValue } from '../logic/model'
import { sliderStart } from '../render/controls/input'
import { limit, useHorizontalDrag } from '../logic/interaction'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
const nativeDrawn = ref(false)
const p = withDefaults(
  defineProps<{
    modelValue?: number
    defaultValue?: number
    min?: number
    max?: number
    step?: number
    label?: string
    name?: string
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg' | 'xl'
    color?: string
    showValue?: boolean
    restFrost?: number
    refraction?: number
    dispersion?: number
    rimIntensity?: number
    magnification?: number
    motionStretch?: number
    motionSmoothing?: number
    pressSpeed?: number
    pressBounce?: number
  }>(),
  {
    defaultValue: 50,
    min: 0,
    max: 100,
    step: 1,
    size: 'md',
    color: '#3478f6',
    showValue: true,
  },
)
const labelText = computed(() => p.label ?? locale.value.sliderLabel)
const emit = defineEmits<{ 'update:modelValue': [number]; change: [number] }>()
const value = useValue(
  () => p.modelValue,
  p.defaultValue,
  (x) => {
    emit('update:modelValue', x)
    emit('change', x)
  },
)
const current = computed(() => limit(value.value, p.min, Math.max(p.min, p.max)))
const fraction = computed(() => (p.max > p.min ? (current.value - p.min) / (p.max - p.min) : 0))
const percent = computed(() => fraction.value * 100 + '%')
const look = computed(() => ({ '--lg-accent': p.color }))
const active = ref(false)
let before = 0,
  start = 0,
  moved = false
function set(n: number) {
  const step = p.step > 0 ? p.step : 1
  value.value = limit(
    Number((p.min + Math.round((n - p.min) / step) * step).toFixed(8)),
    p.min,
    Math.max(p.min, p.max),
  )
}
const drag = useHorizontalDrag('.lg-range__rail', {
  disabled: () => p.disabled || p.max <= p.min,
  start(f, w) {
    before = current.value
    moved = false
    active.value = true
    start = sliderStart(fraction.value, f, w, p.size)
    if (start !== fraction.value) {
      set(p.min + f * (p.max - p.min))
    }
  },
  move(_, dx, w) {
    if (Math.abs(dx) > 3) moved = true
    set(p.min + (start + dx / w) * (p.max - p.min))
  },
  end(_, __, cancelled) {
    if (cancelled && !moved) set(before)
    active.value = false
  },
})
function key(e: KeyboardEvent) {
  if (p.disabled) return
  const step = p.step > 0 ? p.step : 1
  const values: Record<string, number> = {
    ArrowLeft: current.value - step,
    ArrowDown: current.value - step,
    ArrowRight: current.value + step,
    ArrowUp: current.value + step,
    Home: p.min,
    End: p.max,
  }
  if (e.key in values) {
    e.preventDefault()
    set(values[e.key])
  }
}
</script>
<style>
.lg-range {
  width: 100%;
  min-width: 100px;
  --track-height: 12px;
}
.lg-range--sm {
  --track-height: 8px;
}
.lg-range--lg {
  --track-height: 18px;
}
.lg-range--xl {
  --track-height: 26px;
}
.lg-range__heading {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font:
    500 14px/1.4 'PingFang SC',
    sans-serif;
}
.lg-range__value {
  font-variant-numeric: tabular-nums;
  color: inherit;
  opacity: 0.68;
}
.lg-range__rail {
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  box-sizing: border-box;
  height: calc(var(--track-height) * 2.125 + 8px);
  margin: 6px 0 0;
  cursor: pointer;
  touch-action: pan-y;
  user-select: none;
}
.lg-range__track,
.lg-range__fill {
  height: var(--track-height);
  border-radius: 99px;
}
.lg-range__track {
  width: 100%;
  background: #dce0e6;
}
.lg-range__fill {
  background: var(--lg-accent);
}
.lg-range__thumb {
  position: absolute;
  top: 50%;
  margin-left: -17px;
  width: 34px;
  height: calc(var(--track-height) * 2.1);
  border-radius: 999px;
  background: #fff;
  box-shadow: 0 1px 4px #17233735;
  transform: translateY(-50%);
  transition: scale 0.23s;
}
.lg-range__thumb--held {
  scale: 1.3 1.18;
  background: #ffffffb5;
}
.lg-range__rail:focus-visible {
  outline: 2px solid #327cee;
  outline-offset: 4px;
  border-radius: 999px;
}
.lg-hidden-value {
  display: none;
}
[data-native-drawn='yes'] .lg-control-fallback,
[data-control-drawn] .lg-control-fallback {
  visibility: hidden;
}
</style>
