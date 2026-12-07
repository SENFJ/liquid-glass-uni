<template>
  <text class="lg-toast__desc">
    <slot>{{ text }}</slot>
  </text>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
defineProps<{ text?: string }>()
</script>
