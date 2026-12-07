<template>
  <text class="lg-popup-text" :aria-label="text">
    <text
      v-for="(c, i) in letters"
      :key="i"
      aria-hidden="true"
      data-glass-char=""
      :style="{ '--glass-c': i }"
    >
      {{ c }}
    </text>
  </text>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed } from 'vue'
const p = defineProps<{ text?: string }>()
const letters = computed(() => Array.from(p.text ?? ''))
</script>
<style>
.lg-popup-text {
  display: inline-flex;
  align-items: center;
  white-space: pre;
}
.lg-popup-text [data-glass-char] {
  display: inline-block;
}
</style>
