<template>
  <button
    role="button"
    tabindex="0"
    class="lg-toast__action"
    hover-class="none"
    @keydown="activateWithKey"
    @click="run"
  >
    <slot>{{ label }}</slot>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { inject } from 'vue'
import { toastParts } from '../logic/parts'
import { activateWithKey } from '../logic/interaction'
defineProps<{ label?: string }>()
const toast = inject(toastParts, undefined)
function run() {
  toast?.action()
}
</script>
