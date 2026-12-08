<template>
  <GlassPopup
    v-model="open"
    :anchor-provided="!!$slots.anchor"
    :surface-provided="!!$slots.surface"
    :label="label"
    opening="grow"
    :disabled="disabled"
    :tempo="tempo"
    :align="align"
    :width="width"
    :chevron="chevron"
    :round="round"
  >
    <template v-if="$slots.anchor" #anchor><slot name="anchor" /></template>
    <template v-if="$slots.surface" #surface><slot name="surface" /></template>
    <template #trigger>
      <slot name="trigger">
        <GlassIcon v-if="icon" :name="icon" :size="round ? 20 : 16" />
        <GlassPopupText v-if="!round" :text="label" />
      </slot>
    </template>
    <slot :choose="choose">
      <GlassMenuRows :items="items" :checks="checks" @choose="choose" />
    </slot>
  </GlassPopup>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { ref } from 'vue'
import { provide } from 'vue'
import { menuParts, subGroup } from '../logic/parts'
import GlassPopup from './GlassPopup.vue'
import GlassPopupText from './GlassPopupText.vue'
import GlassMenuRows from './GlassMenuRows.vue'
import GlassIcon from './GlassIcon.vue'
import { useValue } from '../logic/model'
import type { GlassMenuEntry } from '../logic/items'
import type { IconName } from '../render/controls/icons'
const p = withDefaults(
  defineProps<{
    items?: GlassMenuEntry[]
    label: string
    icon?: IconName
    round?: boolean
    chevron?: boolean
    modelValue?: boolean
    defaultOpen?: boolean
    disabled?: boolean
    tempo?: 'quick' | 'default'
    align?: 'start' | 'end' | 'center'
    width?: number
  }>(),
  { items: () => [], modelValue: undefined, align: 'start', width: 235, chevron: true, round: false },
)
const emit = defineEmits<{
  'update:modelValue': [boolean]
  select: [GlassMenuEntry]
  check: [value: string, checked: boolean]
}>()
const open = useValue(
    () => p.modelValue,
    !!p.defaultOpen,
    (v) => emit('update:modelValue', v),
  ),
  checks = ref<Record<string, boolean>>({})
provide(menuParts, { choose })
provide(subGroup, ref(''))
function choose(item: GlassMenuEntry, siblings: GlassMenuEntry[] = p.items) {
  if (item.disabled || item.children?.length) return
  if (item.type === 'checkbox' || item.type === 'radio') {
    const checked = item.type === 'radio' || !(checks.value[item.value] ?? item.checked)
    if (item.type === 'radio')
      for (const sibling of siblings)
        if (sibling.type === 'radio' && sibling.group === item.group) checks.value[sibling.value] = false
    checks.value[item.value] = checked
    emit('check', item.value, checked)
  } else open.value = false
  emit('select', item)
}
</script>
