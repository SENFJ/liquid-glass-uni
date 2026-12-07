<template>
  <view class="lg-swap" :data-glass-tempo="pace" :aria-label="text">
    <template v-if="text">
      <view
        :key="text"
        class="lg-swap__run"
        :class="{ 'lg-swap__run--new': changed }"
        aria-hidden="true"
      >
        <text
          v-for="(letter, i) in letters"
          :key="i"
          class="lg-swap__letter"
          :style="{ '--glass-c': i }"
        >
          {{ letter }}
        </text>
      </view>
    </template>
    <slot v-else />
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, ref, watch } from 'vue'
import { useGlassTempo } from '../logic/tempo'
const p = defineProps<{ text?: string; tempo?: 'quick' | 'default' }>()
const pace = useGlassTempo(() => p.tempo)
const letters = computed(() => Array.from(p.text || ''))
const changed = ref(false)
watch(
  () => p.text,
  () => {
    changed.value = true
  },
)
</script>
<style>
.lg-swap,
.lg-swap__run {
  display: inline-flex;
  align-items: center;
  white-space: pre;
}
.lg-swap__letter {
  display: inline-block;
}
.lg-swap[data-glass-tempo='quick'] {
  --glass-letter-time: 0.25s;
  --glass-letter-ease: cubic-bezier(0.23, 1, 0.32, 1);
}
.lg-swap[data-glass-tempo='default'] {
  --glass-letter-time: 0.4s;
  --glass-letter-ease: ease-out;
}
.lg-swap__run--new .lg-swap__letter {
  animation: lg-letter var(--glass-letter-time, 0.4s) var(--glass-letter-ease, ease-out) both;
  animation-delay: calc(var(--glass-c, 0) * 10ms);
}
@keyframes lg-letter {
  from {
    opacity: 0;
    filter: blur(10px) brightness(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-swap__run--new .lg-swap__letter {
    animation: none;
  }
}
</style>
