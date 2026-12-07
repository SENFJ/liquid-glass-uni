<template>
  <span
    class="lg-group-separator"
    :class="['lg-group-separator--' + size, { 'lg-group-separator--vertical': isVertical }]"
    role="separator"
    :aria-orientation="isVertical ? 'horizontal' : 'vertical'"
  />
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, inject } from 'vue'
import { buttonGroupContext } from '../logic/parts'

const p = withDefaults(defineProps<{ vertical?: boolean | null }>(), { vertical: null })
const groupCtx = inject(buttonGroupContext, undefined)
const size = computed(() => groupCtx?.size.value ?? 'md')
const isVertical = computed(() => (p.vertical !== null ? p.vertical : (groupCtx?.vertical.value ?? false)))
</script>

<style>
.lg-group-separator {
  position: relative;
  z-index: 1;
  flex-shrink: 0;
  align-self: center;
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: currentColor;
  opacity: 0.2;
}

.lg-group-separator--sm {
  height: 14px;
}

.lg-group-separator--md {
  height: 16px;
}

.lg-group-separator--lg {
  height: 20px;
}

.lg-group-separator--vertical {
  width: auto;
  align-self: stretch;
  height: 1px;
  margin: 2px 10px;
}
</style>
