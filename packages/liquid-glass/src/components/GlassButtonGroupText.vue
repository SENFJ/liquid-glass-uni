<template>
  <span class="lg-group-text" :class="'lg-group-text--' + size">
    <slot>{{ text }}</slot>
  </span>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, inject } from 'vue'
import { buttonGroupContext } from '../logic/parts'

defineProps<{ text?: string }>()
const groupCtx = inject(buttonGroupContext, undefined)
const size = computed(() => groupCtx?.size.value ?? 'md')
</script>

<style>
.lg-group-text {
  position: relative;
  z-index: 1;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    'SF Pro Text',
    sans-serif;
  font-weight: 500;
  line-height: 1;
  color: inherit;
  opacity: 0.7;
  white-space: nowrap;
  user-select: none;
}

.lg-group-text--sm {
  height: 28px;
  padding: 0 10px;
  font-size: 13px;
}

.lg-group-text--md {
  height: 32px;
  padding: 0 12px;
  font-size: 14px;
}

.lg-group-text--lg {
  height: 40px;
  padding: 0 14px;
  font-size: 15px;
}
</style>
