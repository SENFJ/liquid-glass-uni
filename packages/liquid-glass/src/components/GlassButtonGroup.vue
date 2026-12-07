<template>
  <view
    class="lg-group"
    :style="controlStyle()"
    :class="['lg-group--' + orientation, {'lg-wx-painted':painted}]"
    data-glass-host=""
    role="toolbar"
    :aria-label="label"
    @keydown="moveFocus"
  >
    <GlassLayer @drawn="painted = $event" :config="{ swell: false, pull: false, tint: 0.72 }" />
    <slot>
      <GlassButtonGroupItem
        v-for="(item, i) in items"
        :key="item.value"
        :label="item.label"
        :icon="item.icon"
        :icon-only="iconOnly"
        :reveal="item.reveal"
        :selected="selectable ? picked === item.value : undefined"
        :disabled="item.disabled"
        :tabindex="focusIndex === i ? 0 : -1"
        @focus="focusIndex = i"
        @click="choose(item, i)"
      />
    </slot>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { ref } from 'vue'
import { controlStyle } from '../static/control-size.js'
import GlassLayer from './GlassLayer.vue'
import GlassButtonGroupItem from './GlassButtonGroupItem.vue'
import type { IconName } from '../render/controls/icons'
import { useValue } from '../logic/model'
type Item = { value: string; label: string; icon?: IconName; reveal?: boolean; disabled?: boolean }
const p = withDefaults(
  defineProps<{
    items?: Item[]
    label: string
    modelValue?: string
    defaultValue?: string
    selectable?: boolean
    orientation?: 'horizontal' | 'vertical'
    iconOnly?: boolean
  }>(),
  { items: () => [], orientation: 'horizontal', defaultValue: '', selectable: true },
)
const emit = defineEmits<{ 'update:modelValue': [string]; action: [string] }>()
const picked = useValue(
  () => p.modelValue,
  p.defaultValue,
  (v) => emit('update:modelValue', v),
)
const focusIndex = ref(
  Math.max(
    0,
    p.items.findIndex((x) => !x.disabled && (x.value === picked.value || !picked.value)),
  ),
)
function choose(item: Item, i: number) {
  if (item.disabled) return
  focusIndex.value = i
  if (p.selectable) picked.value = item.value
  emit('action', item.value)
}
function moveFocus(e: KeyboardEvent) {
  const step = p.orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
  if (![...step, 'Home', 'End'].includes(e.key)) return
  const buttons = Array.from(
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-glass-group-item]'),
  )
  const enabled = buttons.filter((b) => !b.hasAttribute('disabled'))
  if (!enabled.length) return
  e.preventDefault()
  const index = enabled.indexOf(document.activeElement as HTMLElement)
  const next =
    e.key === 'Home'
      ? 0
      : e.key === 'End'
        ? enabled.length - 1
        : (Math.max(0, index) + (e.key === step[0] ? -1 : 1) + enabled.length) % enabled.length
  focusIndex.value = buttons.indexOf(enabled[next])
  enabled[next].focus()
}
const painted = ref(false)
</script>
<style>
.lg-group {
  display: inline-flex;
  align-items: stretch;
  position: relative;
  isolation: isolate;
  border: 1px solid #25324922;
  background: #ffffffab;
  border-radius: 18px;
  padding: 3px;
  box-sizing: border-box;
  max-width: 100%;
}
.lg-group--vertical {
  flex-direction: column;
}
.lg-group--horizontal {
  height: var(--lg-control-height);
  --lg-group-item-height: calc(var(--lg-control-height) - 8px);
}
</style>
