<template>
  <view
    class="lg-group-separator"
    :class="{ 'lg-group-separator--vertical': vertical }"
    role="separator"
    :aria-orientation="vertical ? 'horizontal' : 'vertical'"
  />
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

defineProps<{ vertical?: boolean }>()
</script>
<style>
.lg-group-separator {
  align-self: center;
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: currentColor;
  opacity: 0.2;
}
.lg-group-separator--vertical {
  width: 80%;
  height: 1px;
  margin: 2px 0;
}
</style>
