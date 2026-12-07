<template>
  <view class="lg-accordion-list"><slot /></view>
</template>
<style>
.lg-accordion-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  width: 100%;
}
</style>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
</script>
<style>
.lg-accordion--pill .lg-accordion-list {
  align-items: flex-start;
  container-type: inline-size;
}
.lg-accordion--tile .lg-accordion-list {
  gap: 0;
}
</style>
