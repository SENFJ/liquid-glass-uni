<template>
  <view
    class="lg-accordion"
    :style="controlStyle()"
    data-glass-accordion=""
    :class="[
      pill ? 'lg-accordion--pill' : 'lg-accordion--tile',
      { 'lg-accordion--quick': pace === 'quick', 'lg-accordion--bounce': bounce },
    ]"
    @keydown="key"
  >
    <!-- #ifdef H5 || APP-PLUS -->
    <GlassLayer :config="{ kind: 'accordion', pills: pill, bounce, tempo: pace }" />
    <!-- #endif -->
    <slot>
      <GlassAccordionList>
        <GlassAccordionItem
          v-for="item in items"
          :key="item.value"
          :value="item.value"
          :label="item.label"
          :disabled="item.disabled"
        >
          <GlassAccordionTrigger :label="item.label" :icon="item.icon" />
          <GlassAccordionContent>
            <slot name="content" :item="item">{{ item.content }}</slot>
          </GlassAccordionContent>
        </GlassAccordionItem>
      </GlassAccordionList>
    </slot>
    <slot name="controls" :previous="previous" :next="next" :close="collapse">
      <GlassAccordionClose v-if="pill && value && (!Array.isArray(value) || value.length)" />
    </slot>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { accordionParts, type AccordionEntry } from '../logic/parts'

import { computed, provide } from 'vue'
import { controlStyle } from '../static/control-size.js'
import { useGlassTempo } from '../logic/tempo'
import type { GlassOptics } from '../render/layer'
import GlassAccordionClose from './GlassAccordionClose.vue'
import GlassLayer from './GlassLayer.vue'
import GlassAccordionList from './GlassAccordionList.vue'
import GlassAccordionItem from './GlassAccordionItem.vue'
import GlassAccordionTrigger from './GlassAccordionTrigger.vue'
import GlassAccordionContent from './GlassAccordionContent.vue'
import { useValue } from '../logic/model'
import { stepFocus } from '../logic/popup'
type Item = AccordionEntry
const p = withDefaults(
  defineProps<{
    items?: Item[]
    modelValue?: string | string[] | null
    defaultValue?: string | string[] | null
    multiple?: boolean
    collapsible?: boolean
    variant?: 'tiles' | 'pills' | 'tile' | 'pill'
    tint?: number
    blur?: number
    tempo?: 'quick' | 'default'
    bounce?: boolean
    optics?: GlassOptics
  }>(),
  { items: () => [], collapsible: true, variant: 'pills', tint: 0.6, blur: 10.25, bounce: true },
)
const emit = defineEmits<{ 'update:modelValue': [string | string[] | null] }>()
const value = useValue(
  () => p.modelValue,
  p.defaultValue ?? (p.multiple ? [] : null),
  (v) => emit('update:modelValue', v),
)
const pace = useGlassTempo(() => p.tempo)
const pill = computed(() => p.variant === 'pills' || p.variant === 'pill')
function isOpen(key: string) {
  return Array.isArray(value.value) ? value.value.includes(key) : value.value === key
}
function toggle(item: Item) {
  if (item.disabled) return
  const yes = isOpen(item.value)
  if (!p.multiple) {
    if (!yes || p.collapsible) value.value = yes ? null : item.value
    return
  }
  const list = Array.isArray(value.value) ? value.value : value.value ? [value.value] : []
  if (yes && list.length === 1 && !p.collapsible) return
  value.value = yes ? list.filter((x) => x !== item.value) : [...list, item.value]
}
function key(e: KeyboardEvent) {
  if ((e.target as HTMLElement)?.closest?.('[data-accordion-heading]'))
    stepFocus(e, e.currentTarget as HTMLElement, '[data-accordion-heading]')
}
function collapse() {
  value.value = p.multiple ? [] : null
}
function visit(direction: number) {
  const enabled = (p.items.length ? p.items : [...entries.values()]).filter((item) => !item.disabled)
  if (!enabled.length) return
  const at = enabled.findIndex((item) => isOpen(item.value))
  const item =
    enabled[
      at < 0 ? (direction > 0 ? 0 : enabled.length - 1) : (at + direction + enabled.length) % enabled.length
    ]
  value.value = p.multiple ? [item.value] : item.value
}
const entries = new Map<string, Item>()
function register(item: Item) {
  entries.set(item.value, item)
  return () => {
    if (entries.get(item.value) === item) entries.delete(item.value)
  }
}
const previous = () => visit(-1),
  next = () => visit(1)
import { PANE_OPTICS } from '../render/popup'
const surfaceOptics = () => ({
  ...PANE_OPTICS,
  ...p.optics,
  dark: {
    ...PANE_OPTICS.dark,
    ...(p.optics?.borderColor ? { borderColor: p.optics.borderColor } : null),
    ...(p.optics?.borderAlpha !== undefined ? { borderAlpha: p.optics.borderAlpha } : null),
    ...p.optics?.dark,
  },
})
provide(accordionParts, {
  pill,
  pace,
  bounce: computed(() => p.bounce),
  isOpen,
  toggle,
  register,
  previous,
  next,
  close: collapse,
  surface: computed(() => ({ tint: p.tint, blur: p.blur, optics: surfaceOptics() })),
})
defineExpose({ previous, next, close: collapse })
</script>
<style>
.lg-accordion {
  display: flex;
  flex-direction: column;
  gap: 7px;
  width: 100%;
}
</style>
