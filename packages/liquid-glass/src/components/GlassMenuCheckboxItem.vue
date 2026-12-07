<template>
  <GlassMenuItem
    managed
    :value="value"
    :label="label"
    :disabled="disabled"
    role="menuitemcheckbox"
    :checked="on"
    @select="toggle"
  >
    <slot>{{ label }}</slot>
  </GlassMenuItem>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { inject } from 'vue'
import GlassMenuItem from './GlassMenuItem.vue'
import { useValue } from '../logic/model'
import { menuParts } from '../logic/parts'
const p = withDefaults(
  defineProps<{
    value: string
    label: string
    modelValue?: boolean
    defaultChecked?: boolean
    disabled?: boolean
  }>(),
  { modelValue: undefined },
)
const emit = defineEmits<{ 'update:modelValue': [boolean] }>(),
  menu = inject(menuParts, undefined),
  on = useValue(
    () => p.modelValue,
    !!p.defaultChecked,
    (v) => emit('update:modelValue', v),
  )
function toggle() {
  const before = on.value
  on.value = !before
  menu?.choose({ type: 'checkbox', value: p.value, label: p.label, checked: before })
}
</script>
