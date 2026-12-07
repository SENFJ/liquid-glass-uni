<template>
  <view
    class="lg-badge"
    :class="{'lg-wx-painted':painted}"
    :style="{ ...controlStyle(), backgroundColor: color, '--glass-marquee-duration': 2 / Math.max(speed, 0.01) + 's' }"
    data-glass-host=""
    :aria-label="label"
  >
    <GlassLayer @drawn="painted = $event" :config="{ kind: 'badge', label, dotColor, speed, tint, color }" />
    <view class="lg-badge__clip" data-glass-fallback="" aria-hidden="true">
      <view class="lg-badge__run" data-glass-marquee="">
        <view v-for="n in 4" :key="n" class="lg-badge__word">
          <text>{{ label }}</text>
          <view class="lg-badge__dot" :style="{ backgroundColor: dotColor || 'currentColor' }" />
        </view>
      </view>
    </view>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { ref } from 'vue'
import { controlStyle } from '../static/control-size.js'
import GlassLayer from './GlassLayer.vue'
withDefaults(
  defineProps<{ label: string; dotColor?: string; color?: string; speed?: number; tint?: number }>(),
  { speed: 0.4, tint: 0.82, color: '#3291ff' },
)
const painted = ref(false)
</script>
<style>
.lg-badge {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  width: 66px;
  height: var(--lg-control-height);
  border-radius: 999px;
  color: #fff;
  font:
    600 12px/1 'PingFang SC',
    sans-serif;
}
.lg-badge__clip {
  overflow: hidden;
  width: 100%;
  border-radius: inherit;
  mask-image: linear-gradient(to right, transparent, #000 15%, #000 85%, transparent);
}
.lg-badge__run,
.lg-badge__word {
  display: inline-flex;
  align-items: center;
  flex: none;
  white-space: nowrap;
}
.lg-badge__run {
  width: max-content;
  animation: lg-badge-run var(--glass-marquee-duration, 5s) linear infinite;
}
.lg-badge__word {
  gap: 6px;
  padding-right: 6px;
}
.lg-badge__dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
}
@keyframes lg-badge-run {
  to {
    transform: translateX(-50%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-badge__run {
    animation: none;
  }
  .lg-badge__clip {
    mask-image: none;
    text-align: center;
  }
  .lg-badge__word:not(:first-child),
  .lg-badge__dot {
    display: none;
  }
}
</style>
