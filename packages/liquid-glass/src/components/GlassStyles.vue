<template><view class="lg-styles-marker" aria-hidden="true" /></template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

// #ifdef H5
import { onMounted } from 'vue'
import { installGlassStyles } from '../render/host'
onMounted(installGlassStyles)
// #endif
</script>
<style>
.lg-styles-marker {
  display: none;
}
</style>
