<template>
  <button
    type="button"
    class="lg-popover-close"
    :class="['lg-popover-close--' + variant, 'lg-popover-close--' + size]"
    data-glass-pick=""
    hover-class="none"
    @click="close"
  >
    <slot>{{ labelText }}</slot>
  </button>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, inject } from 'vue'
import { dismissPopup } from '../logic/parts'
import { useGlassLocale } from '../logic/locale'

const locale = useGlassLocale()
const p = withDefaults(
  defineProps<{ label?: string; variant?: 'quiet' | 'solid'; size?: 'sm' | 'md' | 'lg' }>(),
  {
    variant: 'quiet',
    size: 'md',
  },
)
const labelText = computed(() => p.label ?? locale.value.popoverClose)
const dismiss = inject(dismissPopup, undefined)
function close() {
  dismiss?.()
}
</script>

<style>
.lg-popover-close {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 0 20px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  box-sizing: border-box;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  color: inherit;
  cursor: pointer;
  outline: none;
  user-select: none;
  transition:
    background-color 0.15s ease,
    transform 0.15s ease;
}

.lg-popover-close::after {
  border: 0;
}

.lg-popover-close--sm {
  height: 34px;
  padding: 0 14px;
  font-size: 13px;
}

.lg-popover-close--lg {
  height: 44px;
  padding: 0 24px;
  font-size: 15px;
}

.lg-popover-close:active {
  transform: scale(0.97);
}

.lg-popover-close:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 2px;
}

.lg-popover-close--quiet {
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.lg-popover-close--quiet:hover {
  background: color-mix(in srgb, currentColor 15%, transparent);
}

.lg-popover-close--solid {
  background: #171717;
  color: #ffffff;
}

.lg-popover-close--solid:hover {
  background: #262626;
}

.dark .lg-popover-close--solid,
[data-theme='dark'] .lg-popover-close--solid,
[data-glass-tone='dark'] .lg-popover-close--solid {
  background: #ffffff;
  color: #171717;
}

.dark .lg-popover-close--solid:hover,
[data-theme='dark'] .lg-popover-close--solid:hover,
[data-glass-tone='dark'] .lg-popover-close--solid:hover {
  background: #e5e5e5;
}

@media (prefers-reduced-motion: reduce) {
  .lg-popover-close:active {
    transform: none;
  }
}
</style>
