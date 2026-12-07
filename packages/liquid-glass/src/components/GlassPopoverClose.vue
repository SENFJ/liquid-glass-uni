<template>
  <GlassButton
    :label="labelText"
    :size="size"
    :material="variant === 'solid' ? 'tinted' : 'clear'"
    @click="close"
  >
    <slot>{{ labelText }}</slot>
  </GlassButton>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject } from 'vue'
import { dismissPopup } from '../logic/parts'
import { useGlassLocale } from '../logic/locale'
import GlassButton from './GlassButton.vue'
const locale = useGlassLocale()
const p = withDefaults(defineProps<{ label?: string; variant?: 'quiet' | 'solid'; size?: 'sm' | 'md' | 'lg' }>(), {
  variant: 'quiet',
  size: 'md',
})
const labelText = computed(() => p.label ?? locale.value.popoverClose)
const dismiss = inject(dismissPopup, undefined)
function close() {
  dismiss?.()
}
</script>
