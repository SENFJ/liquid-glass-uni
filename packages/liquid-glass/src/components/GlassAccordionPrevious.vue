<template>
  <GlassButton :label="labelText" :disabled="disabled" @click="run">
    <slot>{{ labelText }}</slot>
  </GlassButton>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject } from 'vue'
import GlassButton from './GlassButton.vue'
import { accordionParts } from '../logic/parts'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
const p = defineProps<{ label?: string; disabled?: boolean }>()
const labelText = computed(() => p.label ?? locale.value.accordionPrevious)
const acc = inject(accordionParts, undefined)
function run() {
  acc?.previous()
}
</script>
