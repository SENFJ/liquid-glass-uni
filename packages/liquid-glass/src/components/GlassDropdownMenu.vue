<template>
  <GlassPopup
    v-model="open"
    :anchor-provided="!!$slots.anchor"
    :surface-provided="!!$slots.surface"
    :label="label"
    :disabled="disabled"
    :opening="over ? 'morph' : 'stretch'"
    :over="over"
    :from="from"
    :tempo="tempo"
    :align="align"
    :width="width"
  >
    <template v-if="$slots.anchor" #anchor><slot name="anchor" /></template>
    <template v-if="$slots.surface" #surface><slot name="surface" /></template>
    <template #trigger>
      <slot name="trigger"><GlassPopupText :text="label" /></slot>
    </template>
    <slot :choose="choose"><GlassMenuRows :items="items" @choose="choose" /></slot>
  </GlassPopup>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { provide } from 'vue'
import { menuParts } from '../logic/parts'
import GlassPopup from './GlassPopup.vue'
import GlassPopupText from './GlassPopupText.vue'
import GlassMenuRows from './GlassMenuRows.vue'
import { useValue } from '../logic/model'
import type { GlassMenuEntry } from '../logic/items'
const p = withDefaults(
  defineProps<{
    items?: GlassMenuEntry[]
    label: string
    modelValue?: boolean
    defaultOpen?: boolean
    disabled?: boolean
    from?: 'top' | 'bottom'
    tempo?: 'quick' | 'default'
    align?: 'start' | 'end' | 'center'
    width?: number
    over?: 'center' | 'edge'
  }>(),
  { items: () => [], modelValue: undefined, from: 'top', align: 'start', width: 218 },
)
const emit = defineEmits<{ 'update:modelValue': [boolean]; select: [GlassMenuEntry] }>(),
  open = useValue(
    () => p.modelValue,
    !!p.defaultOpen,
    (v) => emit('update:modelValue', v),
  )
provide(menuParts, { choose })
function choose(item: GlassMenuEntry) {
  emit('select', item)
  open.value = false
}
</script>
