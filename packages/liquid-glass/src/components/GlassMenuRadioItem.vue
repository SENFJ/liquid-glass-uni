<template>
  <GlassMenuItem
    managed
    role="menuitemradio"
    :checked="group?.value.value === value"
    :label="label"
    :value="value"
    :disabled="disabled"
    @select="select"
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
import { menuParts, radioParts } from '../logic/parts'
const p = defineProps<{ label: string; value: string; disabled?: boolean }>()
const group = inject(radioParts, undefined),
  menu = inject(menuParts, undefined)
function select() {
  if (group) group.value.value = p.value
  menu?.choose({ type: 'radio', label: p.label, value: p.value, group: group?.name })
}
</script>
