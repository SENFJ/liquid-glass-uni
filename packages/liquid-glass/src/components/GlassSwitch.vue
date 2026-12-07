<template>
  <view class="lg-choice" :class="{ 'lg-choice--reverse': labelSide === 'left' }">
    <button
      @keydown="activateWithKey"
      tabindex="0"
      class="lg-switch"
      :class="['lg-switch--' + size, { 'lg-switch--on': on }]"
      :style="{ '--lg-accent': color }"
      role="switch"
      :aria-label="labelText"
      :aria-checked="on"
      :disabled="disabled"
      hover-class="none"
      :data-native-drawn="nativeDrawn ? 'yes' : undefined"
      data-glass-host=""
      @click="toggle"
      @mousedown="drag.down"
      @touchstart="drag.down"
      @touchmove="drag.move"
      @touchend="drag.up"
      @touchcancel="drag.cancel"
    >
      <view class="lg-control-fallback lg-switch__track">
        <view class="lg-switch__knob" :style="knobStyle" />
      </view>
      <GlassLayer
        @drawn="nativeDrawn = $event"
        :config="{
          kind: 'switch',
          checked: on,
          active,
          dragPos,
          size,
          color,
          lensScale,
          refraction,
          knobBounce,
        }"
      />
    </button>
    <view v-if="labelText || description" class="lg-choice__copy" @click="toggle">
      <text>{{ labelText }}</text>
      <text v-if="description" class="lg-choice__detail">{{ description }}</text>
    </view>
    <input
      v-if="name && on"
      class="lg-hidden-value"
      style="display: none"
      :name="name"
      value="on"
      aria-hidden="true"
      tabindex="-1"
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
import { switchPosition } from '../render/controls/input'
import { useHorizontalDrag } from '../logic/interaction'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
const nativeDrawn = ref(false)
const p = withDefaults(
  defineProps<{
    modelValue?: boolean
    defaultChecked?: boolean
    disabled?: boolean
    label?: string
    description?: string
    name?: string
    color?: string
    size?: 'sm' | 'md' | 'lg'
    labelSide?: 'left' | 'right'
    lensScale?: number
    refraction?: number
    knobBounce?: number
  }>(),
  { modelValue: undefined, size: 'md', color: '#3478f6', labelSide: 'right' },
)
const labelText = computed(() => p.label ?? locale.value.switchLabel)
const emit = defineEmits<{ 'update:modelValue': [boolean]; change: [boolean] }>()
const on = useValue(
  () => p.modelValue,
  !!p.defaultChecked,
  (v) => {
    emit('update:modelValue', v)
    emit('change', v)
  },
)
const active = ref(false),
  dragPos = ref<number | null>(null)
let initial = 0,
  ignore = 0
const knobStyle = computed(() => ({
  transform: `translateX(${(dragPos.value ?? Number(on.value)) * 58}%) scale(${active.value ? 1.13 : 1})`,
}))
function toggle() {
  if (!p.disabled && Date.now() >= ignore) on.value = !on.value
}
const drag = useHorizontalDrag('.lg-switch', {
  disabled: () => p.disabled,
  start() {
    initial = Number(on.value)
    active.value = true
  },
  move(_, dx, w) {
    if (Math.abs(dx) >= 3 || dragPos.value !== null) dragPos.value = switchPosition(initial, dx, w)
  },
  end(_, dx, cancelled, velocity) {
    active.value = false
    if (dragPos.value !== null || cancelled) {
      ignore = Date.now() + 350
      if (!cancelled) on.value = Math.abs(velocity) >= 0.11 ? velocity > 0 : dragPos.value! > 0.5
    }
    dragPos.value = null
  },
})
</script>
<style>
.lg-choice {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}
.lg-choice--reverse {
  flex-direction: row-reverse;
}
.lg-choice__copy {
  display: flex;
  flex-direction: column;
  gap: 3px;
  cursor: pointer;
  color: inherit;
  font:
    500 14px/1.35 'PingFang SC',
    -apple-system,
    sans-serif;
}
.lg-choice__detail {
  color: inherit;
  opacity: 0.62;
  font-size: 12px;
  font-weight: 400;
}
.lg-switch {
  --knob-h: 28px;
  position: relative;
  isolation: isolate;
  display: block;
  width: calc(var(--knob-h) * 2.283);
  height: var(--knob-h);
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  overflow: visible;
  cursor: pointer;
  touch-action: pan-y;
}
.lg-switch::after {
  border: 0;
}
.lg-switch--sm {
  --knob-h: 22px;
}
.lg-switch--lg {
  --knob-h: 36px;
}
.lg-switch__track {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: #d6d9de;
  transition: background 0.22s;
}
.lg-switch--on .lg-switch__track {
  background: var(--lg-accent);
}
.lg-switch__knob {
  position: absolute;
  top: 7.5%;
  left: 3.3%;
  height: 85%;
  width: 59.1%;
  border-radius: 99px;
  background: white;
  box-shadow: 0 1px 3px #1822373a;
  transition: transform 0.26s cubic-bezier(0.2, 1.25, 0.4, 1);
}
.lg-switch[disabled] {
  opacity: 0.45;
}
.lg-switch:focus-visible {
  outline: 2px solid #327cee;
  outline-offset: 4px;
}
[data-native-drawn='yes'] .lg-control-fallback,
[data-control-drawn] .lg-control-fallback {
  visibility: hidden;
}
</style>
