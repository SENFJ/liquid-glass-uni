<template>
  <view class="lg-check-row">
    <button
      @keydown="activateWithKey"
      tabindex="0"
      class="lg-check"
      :class="['lg-check--' + size, { 'lg-check--circle': shape === 'circle', 'lg-check--on': on }]"
      :style="{ '--lg-accent': color }"
      :data-native-drawn="nativeDrawn ? 'yes' : undefined"
      data-glass-host=""
      hover-class="none"
      role="checkbox"
      :aria-label="labelText"
      :aria-checked="on"
      :disabled="disabled"
      @click="toggle"
      @touchstart="active = true"
      @touchend="active = false"
      @touchcancel="active = false"
      @mousedown="active = true"
      @mouseup="active = false"
      @mouseleave="active = false"
    >
      <view class="lg-control-fallback lg-check__mark">{{ on ? '✓' : '' }}</view>
      <GlassLayer
        @drawn="nativeDrawn = $event"
        :config="{ kind: 'checkbox', checked: on, active, size, color, shape, swell }"
      />
    </button>
    <view class="lg-check-copy" @click="toggle">
      <text>{{ labelText }}</text>
      <text v-if="description" class="lg-check-detail">{{ description }}</text>
    </view>
    <input
      v-if="name && on"
      class="lg-hidden-value"
      style="display: none"
      :name="name"
      value="on"
      tabindex="-1"
      aria-hidden="true"
    />
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'
import { computed, ref } from 'vue'
import GlassLayer from './GlassLayer.vue'
import { useValue } from '../logic/model'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
const nativeDrawn = ref(false)
const p = withDefaults(
  defineProps<{
    modelValue?: boolean
    defaultChecked?: boolean
    label?: string
    description?: string
    disabled?: boolean
    name?: string
    shape?: 'circle' | 'rounded'
    color?: string
    size?: 'sm' | 'md' | 'lg'
    swell?: number
  }>(),
  {
    modelValue: undefined,
    defaultChecked: false,
    shape: 'rounded',
    size: 'md',
    color: '#3478f6',
  },
)
const labelText = computed(() => p.label ?? locale.value.checkboxLabel)
const emit = defineEmits<{ 'update:modelValue': [boolean]; change: [boolean] }>()
const on = useValue(
  () => p.modelValue,
  p.defaultChecked,
  (v) => {
    emit('update:modelValue', v)
    emit('change', v)
  },
)
const active = ref(false)
function toggle() {
  if (!p.disabled) on.value = !on.value
}
</script>
<style>
.lg-check-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.lg-check {
  position: relative;
  isolation: isolate;
  display: block;
  width: 22px;
  height: 22px;
  margin: 0;
  padding: 0;
  overflow: visible;
  border: 0;
  border-radius: 30%;
  background: transparent;
  cursor: pointer;
}
.lg-check::after {
  border: 0;
}
.lg-check--sm {
  width: 18px;
  height: 18px;
}
.lg-check--lg {
  width: 28px;
  height: 28px;
}
.lg-check--circle {
  border-radius: 50%;
}
.lg-check__mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: #e1e4ea;
  color: white;
  font: bold 14px/1 sans-serif;
  box-shadow: inset 0 1px 2px #6a77882a;
}
.lg-check--on .lg-check__mark {
  background: var(--lg-accent);
}
.lg-check-copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
  color: inherit;
  font:
    500 14px/1.35 'PingFang SC',
    -apple-system,
    sans-serif;
  cursor: pointer;
}
.lg-check-detail {
  font-size: 12px;
  color: inherit;
  opacity: 0.62;
}
.lg-check:focus-visible {
  outline: 2px solid #327cee;
  outline-offset: 3px;
}
.lg-check[disabled] {
  opacity: 0.45;
}
[data-native-drawn='yes'] .lg-control-fallback,
[data-control-drawn] .lg-control-fallback {
  visibility: hidden;
}
</style>
