<template>
  <text class="lg-popover-description">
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
.lg-popover-description {
  display: block;
  font-size: 13px;
  line-height: 1.6;
  color: inherit;
  opacity: 0.72;
}
</style>
