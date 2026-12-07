<template>
  <button
    role="button"
    tabindex="0"
    class="lg-toast__close"
    hover-class="none"
    :aria-label="labelText"
    @keydown="activateWithKey"
    @click="close"
  >
    <slot><GlassIcon name="close" :size="13" /></slot>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject } from 'vue'
import GlassIcon from './GlassIcon.vue'
import { toastParts } from '../logic/parts'
import { activateWithKey } from '../logic/interaction'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
const p = defineProps<{ label?: string }>()
const labelText = computed(() => p.label ?? locale.value.toastClose)
const toast = inject(toastParts, undefined)
function close() {
  toast?.close()
}
</script>
