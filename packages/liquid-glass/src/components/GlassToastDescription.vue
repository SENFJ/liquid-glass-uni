<template>
  <text v-if="resolved" class="lg-toast__desc">
    <slot>{{ resolved }}</slot>
  </text>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject } from 'vue'
import { toastParts } from '../logic/parts'
const p = defineProps<{ text?: string }>()
const ctx = inject(toastParts, undefined)
const resolved = computed(() => p.text ?? ctx?.item.value.description ?? '')
</script>
