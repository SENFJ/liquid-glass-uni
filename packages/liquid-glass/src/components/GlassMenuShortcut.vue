<template>
  <text class="lg-menu-detail">
    <slot>{{ text }}</slot>
  </text>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
defineProps<{ text?: string }>()
</script>
<style>@import '../static/menu.css';</style>
