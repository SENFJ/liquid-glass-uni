<template>
  <GlassButton
    :label="label"
    :material="variant === 'solid' || variant === 'destructive' ? 'tinted' : 'clear'"
    :color="variant === 'destructive' ? '#dc2626' : undefined"
    :disabled="disabled"
    @click="close"
  >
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
const p = withDefaults(
  defineProps<{
    label?: string
    variant?: 'solid' | 'quiet' | 'destructive'
    action?: 'confirm' | 'cancel'
    disabled?: boolean
  }>(),
  { variant: 'quiet', action: 'cancel' },
)
const dialog = inject(dialogParts, undefined)
function close() {
  dialog?.[p.action]()
}
</script>
