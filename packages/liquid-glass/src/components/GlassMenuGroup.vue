<template>
  <view class="lg-menu-rows" role="group">
    <slot>{{ text }}</slot>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
defineProps<{ text?: string }>()
</script>
<style>@import '../static/menu.css';</style>
