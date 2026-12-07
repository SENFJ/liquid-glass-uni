<template>
  <image
    class="lg-icon"
    :src="source"
    :style="{ width: size + 'px', height: size + 'px' }"
    mode="aspectFit"
    aria-hidden="true"
  />
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed } from 'vue'
import { iconShapes, type IconName } from '../render/controls/icons'
const props = withDefaults(defineProps<{ name: IconName; size?: number; color?: string }>(), {
  size: 18,
  color: '#343b48',
})
const source = computed(() => {
  const shape = iconShapes[props.name]
  const paths = shape.paths.map((d) => '<path d="' + d + '"/>').join('')
  const circles = (shape.circles ?? [])
    .map(([cx, cy, r]) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>')
    .join('')
  const color = /^(#[\da-f]{3,8}|[a-z]+)$/i.test(props.color) ? props.color : '#343b48'
  return (
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="' +
        color +
        '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
        paths +
        circles +
        '</svg>',
    )
  )
})
</script>
<style>
.lg-icon {
  display: inline-block;
  flex: none;
  vertical-align: middle;
  object-fit: contain;
}
</style>
