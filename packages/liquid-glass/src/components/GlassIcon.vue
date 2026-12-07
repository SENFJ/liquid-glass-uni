<template>
  <!-- #ifdef H5 -->
  <svg
    class="lg-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    :stroke="resolvedColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="(d, i) in shape.paths" :key="'p' + i" :d="d" />
    <circle v-for="([cx, cy, r], i) in shape.circles ?? []" :key="'c' + i" :cx="cx" :cy="cy" :r="r" />
  </svg>
  <!-- #endif -->
  <!-- #ifndef H5 -->
  <image
    class="lg-icon"
    :src="source"
    :style="{ width: size + 'px', height: size + 'px' }"
    mode="aspectFit"
    aria-hidden="true"
  />
  <!-- #endif -->
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed } from 'vue'
import { iconShapes, type IconName } from '../render/controls/icons'

const props = withDefaults(defineProps<{ name: IconName; size?: number; color?: string }>(), {
  size: 18,
})

const shape = computed(() => iconShapes[props.name])
const resolvedColor = computed(() => props.color || 'currentColor')

// #ifndef H5
const source = computed(() => {
  const s = shape.value
  const paths = s.paths.map((d) => '<path d="' + d + '"/>').join('')
  const circles = (s.circles ?? [])
    .map(([cx, cy, r]) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>')
    .join('')
  const raw = props.color || '#343b48'
  const color = /^(#[\da-f]{3,8}|[a-z]+)$/i.test(raw) ? raw : '#343b48'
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
// #endif
</script>
<style>
.lg-icon {
  display: inline-block;
  flex: none;
  vertical-align: middle;
  object-fit: contain;
}
</style>
