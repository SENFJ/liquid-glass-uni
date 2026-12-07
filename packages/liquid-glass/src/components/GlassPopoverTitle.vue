<template>
  <text class="lg-popover-title">
    <slot>{{ text }}</slot>
  </text>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
defineProps<{ text?: string }>()
</script>
<style>
.lg-popover-title {
  display: block;
  font-size: 16px;
  font-weight: 600;
  color: inherit;
}
</style>
