<template>
  <view class="lg-card-shadow">
    <view
      class="lg-card"
      :class="{ 'lg-wx-painted': painted, 'lg-card--tinted': material === 'tinted' }"
      :style="look"
      data-glass-host=""
    >
      <GlassLayer @drawn="painted = $event" :config="settings" />
      <view class="lg-card__body"><slot /></view>
    </view>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { ref, computed } from 'vue'
import GlassLayer from './GlassLayer.vue'
import type { GlassOptics } from '../render/layer'
const p = withDefaults(
  defineProps<{
    material?: 'clear' | 'tinted'
    tint?: number
    blur?: number
    live?: boolean
    optics?: GlassOptics
    backdrop?: string
    backdropImage?: string
    radius?: number
  }>(),
  { material: 'clear', tint: 0.85, blur: 3, radius: 28 },
)
const look = computed(() => `--card-tint:${p.tint};--card-blur:${p.blur}px;border-radius:${p.radius}px`)
const settings = computed(() => ({
  material: p.material,
  tint: p.tint,
  blur: p.blur,
  live: p.live,
  backdrop: p.backdrop,
  backdropImage: p.backdropImage,
  radius: p.radius,
  swell: false,
  pull: false,
  optics: {
    bendMode: 'radial' as const,
    bendDepth: 0.7,
    bendCurve: 12,
    saturation: 1.5,
    dispersion: 0,
    light: 0,
    shadow: 0,
    dark: { tintColor: '#282828', tint: 0.62, borderColor: '#ffffff', borderAlpha: 0.45 },
    ...p.optics,
  },
}))
const painted = ref(false)
</script>
<style>
.lg-card-shadow {
  min-width: 0;
  border-radius: var(--card-corner, 28px);
  box-shadow:
    0 16.5px 36px rgba(0, 0, 0, 0.08),
    0 26.4px 55.9px rgba(0, 0, 0, 0.08);
}
.lg-card {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  background: rgba(255, 255, 255, var(--card-tint, 0.85));
  border: 1px solid rgba(255, 255, 255, 0.45);
  -webkit-backdrop-filter: blur(var(--card-blur, 3px)) saturate(150%);
  backdrop-filter: blur(var(--card-blur, 3px)) saturate(150%);
}
.lg-card--tinted {
  background: var(--glass-color, #325fde);
  color: white;
}
.lg-card__body {
  border-radius: inherit;
  position: relative;
  z-index: 1;
}
</style>
