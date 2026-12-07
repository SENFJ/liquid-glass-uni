<template>
  <view
    ref="viewport"
    class="lg-toaster"
    :class="['lg-toaster--' + side, 'lg-toaster--' + align, { 'lg-toaster--expanded': unfold }]"
    :style="{ '--lg-offset': offset + 'px' }"
    :aria-label="labelText"
    aria-live="polite"
    @mouseenter="hovering = true"
    @mouseleave="hovering = false"
    @focusin="hovering = true"
    @focusout="hovering = false"
  >
    <view
      v-for="(item, i) in visible"
      :key="item.id"
      class="lg-toaster__slot"
      :class="{ 'lg-toaster__slot--back': i > 0 && !unfold }"
      :style="{ '--toast-i': i, zIndex: visible.length - i }"
      @click="i > 0 && (hovering = true)"
    >
      <slot :item="item" :api="api">
        <GlassToast :item="item" :api="api" :tint="tint" :blur="blur" />
      </slot>
    </view>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, ref, watch, nextTick, onBeforeUnmount } from 'vue'
import GlassToast from './GlassToast.vue'
import { toast, type GlassToasterApi } from '../logic/toast'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
// #ifdef H5
import { gatherPage } from '../render/glass-gather'
// #endif
const p = withDefaults(
  defineProps<{
    toaster?: GlassToasterApi
    side?: 'top' | 'bottom'
    align?: 'start' | 'center' | 'end'
    expanded?: boolean
    maxVisible?: number
    offset?: number
    label?: string
    tint?: number
    blur?: number
    gather?: boolean
  }>(),
  {
    side: 'top',
    align: 'end',
    maxVisible: 3,
    offset: 16,
    tint: 0.85,
    blur: 6,
    gather: true,
  },
)
const labelText = computed(() => p.label ?? locale.value.toasterLabel)
const api = computed(() => p.toaster ?? toast),
  visible = computed(() => api.value.items.value.slice(0, Math.max(1, p.maxVisible))),
  hovering = ref(false),
  unfold = computed(() => p.expanded || hovering.value),
  viewport = ref()
// #ifdef H5
let release: (() => void) | null = null
watch(
  () => visible.value[0]?.id,
  async (id) => {
    if (!id || !p.gather) return
    await nextTick()
    const host = (viewport.value?.$el ?? viewport.value)?.querySelector('.lg-toast')
    if (host) {
      release?.()
      const r = host.getBoundingClientRect()
      release = gatherPage({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
    }
  },
)
onBeforeUnmount(() => release?.())
// #endif
</script>
<style>
.lg-toaster {
  position: fixed;
  z-index: 10010;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: min(340px, calc(100vw - 32px));
  pointer-events: none;
}
.lg-toaster--top {
  top: calc(var(--status-bar-height, 0px) + env(safe-area-inset-top, 0px) + var(--lg-offset));
}
.lg-toaster--bottom {
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--lg-offset));
  flex-direction: column-reverse;
}
.lg-toaster--start {
  left: var(--lg-offset);
}
.lg-toaster--end {
  right: var(--lg-offset);
}
.lg-toaster--center {
  left: 50%;
  transform: translateX(-50%);
}
.lg-toaster__slot {
  position: relative;
  pointer-events: auto;
  animation: lg-toast-in 0.23s ease-out;
  transform-origin: center center;
}
.lg-toaster__slot--back {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(var(--toast-i) * 8px);
  transform: scale(calc(1 - var(--toast-i) * 0.045));
}
.lg-toaster--bottom .lg-toaster__slot--back {
  bottom: calc(var(--toast-i) * 8px);
  top: auto;
}
@keyframes lg-toast-in {
  from {
    opacity: 0;
    transform: translateY(-7px) scale(0.96);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-toaster__slot {
    animation: none;
  }
}
</style>
