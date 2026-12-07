<template>
  <view class="lg-dialog__footer" :class="{ 'lg-dialog-footer--stack': stack }"><slot /></view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
defineProps<{ stack?: boolean }>()
</script>
<style>
.lg-dialog-footer--stack {
  flex-direction: column;
  align-items: stretch;
}
</style>
