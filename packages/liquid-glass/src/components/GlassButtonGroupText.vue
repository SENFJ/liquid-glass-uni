<template>
  <text class="lg-group-text">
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
.lg-group-text {
  display: inline-flex;
  align-items: center;
  padding: 0 7px;
  font:
    500 13px/1.3 'PingFang SC',
    sans-serif;
  color: #596575;
}
</style>
