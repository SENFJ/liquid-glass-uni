<template>
  <view
    class="lg-card-shadow"
    :style="{ '--card-corner': radius + 'px', borderRadius: radius + 'px' }"
  >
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

const CARD_OPTICS: GlassOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}

const DARK = {
  tintColor: '#282828',
  tint: 0.62,
  borderColor: '#ffffff',
  borderAlpha: 0.45,
  outlineColor: '#000000',
  outlineAlpha: 0.17,
}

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
  { material: 'clear', tint: undefined, blur: 3, radius: 28 },
)

const resolvedTint = computed(() => Math.min(1, Math.max(0, p.tint ?? 0.85)))
const resolvedDarkTint = computed(() => Math.min(1, Math.max(0, p.tint ?? DARK.tint)))

const look = computed(
  () =>
    `--card-tint:${resolvedTint.value};--card-tint-dark:${resolvedDarkTint.value};--card-blur:${Math.max(0, p.blur)}px;border-radius:${p.radius}px`,
)

const settings = computed(() => ({
  material: p.material,
  tint: resolvedTint.value,
  blur: p.blur,
  live: p.live,
  backdrop: p.backdrop,
  backdropImage: p.backdropImage,
  radius: p.radius,
  swell: false,
  pull: false,
  optics: {
    ...CARD_OPTICS,
    ...p.optics,
    dark: {
      tintColor: DARK.tintColor,
      tint: resolvedDarkTint.value,
      borderColor: p.optics?.borderColor ?? DARK.borderColor,
      borderAlpha: p.optics?.borderAlpha ?? DARK.borderAlpha,
      outlineColor: p.optics?.outlineColor ?? DARK.outlineColor,
      outlineAlpha: p.optics?.outlineAlpha ?? DARK.outlineAlpha,
      ...p.optics?.dark,
    },
  },
}))
const painted = ref(false)
</script>
<style>
.lg-card-shadow {
  position: relative;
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
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, var(--card-tint, 0.85));
  border: 1px solid transparent;
  color: #171717;
  -webkit-backdrop-filter: blur(var(--card-blur, 3px)) saturate(150%);
  backdrop-filter: blur(var(--card-blur, 3px)) saturate(150%);
}
.lg-card[data-glass-tone='dark'] {
  color: #ffffff;
}
.lg-card[data-glass-tone='light'] {
  color: #171717;
}
.lg-card--tinted {
  background: var(--glass-color, #325fde);
  color: white;
}
.lg-card__body {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  position: relative;
  z-index: 1;
}
</style>
