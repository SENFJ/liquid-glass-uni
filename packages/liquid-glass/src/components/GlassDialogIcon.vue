<template>
  <view class="lg-dialog-icon" aria-hidden="true">
    <slot><GlassIcon v-if="name" :name="name" :size="size" /></slot>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import GlassIcon from './GlassIcon.vue'
import type { IconName } from '../render/controls/icons'
withDefaults(defineProps<{ name?: IconName; size?: number }>(), { size: 28 })
</script>
<style>
.lg-dialog-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}
</style>
