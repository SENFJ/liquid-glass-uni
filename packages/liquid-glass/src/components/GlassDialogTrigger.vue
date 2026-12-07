<template>
  <GlassButton :label="label" :disabled="disabled" @click="open">
    <slot>{{ label }}</slot>
  </GlassButton>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { inject } from 'vue'
import GlassButton from './GlassButton.vue'
import { dialogParts } from '../logic/parts'
defineProps<{ label?: string; disabled?: boolean }>()
const dialog = inject(dialogParts, undefined)
function open() {
  dialog?.open()
}
</script>
