<template>
  <view
    v-if="present && sub"
    :id="sub.id"
    class="lg-sub-content"
    :class="{ 'lg-sub-content--closing': !sub.open.value }"
    data-glass-host=""
    data-glass-skip=""
    :style="position"
    :aria-hidden="!sub.open.value"
  >
    <GlassLayer :config="{ ...SURFACE_CARD, pull: false, swell: false }" />
    <view
      class="lg-sub-rows"
      :class="{ 'lg-sub-rows--scroll': tall }"
      role="menu"
      :aria-label="label"
      @keydown="navigate"
    >
      <slot />
    </view>
  </view>
</template>
<script setup lang="ts">
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
import { inject, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { subParts } from '../logic/parts'
import { onGlassWindowResize, sidePlacement, useMeasure } from '../logic/platform'
import { stepFocus } from '../logic/popup'
import { SURFACE_CARD } from '../render/popup'
import GlassLayer from './GlassLayer.vue'
const p = withDefaults(
  defineProps<{ label?: string; width?: number; sideOffset?: number; alignOffset?: number }>(),
  { width: 216, sideOffset: 14, alignOffset: -6 },
)
const sub = inject(subParts),
  measure = useMeasure(() => '#' + sub?.id),
  present = ref(false)
const tall = ref(false)
const position = ref<Record<string, string>>({ visibility: 'hidden', width: p.width + 'px' })
let timer: ReturnType<typeof setTimeout> | undefined,
  revision = 0
async function place() {
  const turn = ++revision
  if (!sub?.open.value) return
  const [anchor, box] = await Promise.all([sub.measure(), measure()])
  if (!sub.open.value || turn !== revision || !anchor || !box) return
  const { left, top, width, maxHeight } = sidePlacement(
    anchor,
    p.width,
    box.height,
    p.sideOffset,
    p.alignOffset,
  )
  tall.value = box.height >= maxHeight
  position.value = {
    left: left + 'px',
    top: top + 'px',
    width: width + 'px',
    '--lg-sub-max': maxHeight + 'px',
  }
}
function navigate(e: KeyboardEvent) {
  // #ifdef H5
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'Home' || e.key === 'End') {
    e.stopPropagation()
    stepFocus(e, e.currentTarget as HTMLElement, '[data-glass-item]')
  }
  // #endif
}
let stopResize: (() => void) | undefined
watch(
  () => sub?.open.value,
  async (on) => {
    clearTimeout(timer)
    stopResize?.()
    stopResize = undefined
    if (on) {
      ++revision
      present.value = true
      await nextTick()
      if (sub?.open.value) {
        await place()
        stopResize = onGlassWindowResize(place)
      }
    } else {
      ++revision
      timer = setTimeout(() => {
        present.value = false
        position.value = { visibility: 'hidden', width: p.width + 'px' }
      }, 100)
    }
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  ++revision
  clearTimeout(timer)
  stopResize?.()
})
</script>
<style>
.lg-sub-content {
  position: absolute;
  left: 100%;
  top: -6px;
  z-index: 8;
  isolation: isolate;
  box-sizing: border-box;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.85);
  color: #171717;
  box-shadow: 0 12px 32px #27374726;
  transform-origin: left 20px;
  animation: lg-sub-appear 0.15s cubic-bezier(0.23, 1, 0.32, 1) both;
}
.dark .lg-sub-content,
[data-theme='dark'] .lg-sub-content {
  background: rgba(24, 24, 27, 0.85);
  color: #ffffff;
}
.lg-sub-content[data-glass-ready] {
  background: transparent;
}
.lg-sub-content[data-glass-tone='dark'] {
  color: #ffffff;
}
.lg-sub-content[data-glass-tone='light'] {
  color: #171717;
}
.lg-sub-rows {
  position: relative;
  box-sizing: border-box;
  max-height: var(--lg-sub-max, 75vh);
  padding: 6px;
  border-radius: inherit;
}
.lg-sub-rows--scroll {
  overflow-y: auto;
}
.lg-sub-content--closing {
  pointer-events: none;
  animation: lg-sub-leave 0.1s ease both;
}
@keyframes lg-sub-appear {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
@keyframes lg-sub-leave {
  to {
    opacity: 0;
    transform: scale(0.97);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-sub-content {
    animation: none;
  }
}
</style>
