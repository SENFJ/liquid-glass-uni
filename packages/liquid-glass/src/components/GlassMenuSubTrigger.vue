<template>
  <GlassMenuItem
    :id="sub?.id + '-trigger'"
    managed
    :value="sub?.id || label"
    :label="label"
    :icon="icon"
    branch
    :disabled="disabled"
    aria-haspopup="menu"
    :aria-expanded="sub?.open.value"
    :aria-controls="sub?.id"
    @select="toggle"
    @keydown.right.stop.prevent="show"
  >
    <slot>{{ label }}</slot>
  </GlassMenuItem>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { inject, nextTick } from 'vue'
import GlassMenuItem from './GlassMenuItem.vue'
import { subParts } from '../logic/parts'
import type { IconName } from '../render/controls/icons'
const p = defineProps<{ label: string; icon?: IconName; disabled?: boolean }>()
const sub = inject(subParts, undefined)
function toggle() {
  if (sub && !p.disabled) sub.open.value = true
}
function show() {
  if (!sub || p.disabled) return
  sub.open.value = true
  // #ifdef H5
  nextTick(() => {
    requestAnimationFrame(() =>
      document
        .getElementById(sub.id)
        ?.querySelector<HTMLElement>('[data-glass-item]:not([disabled])')
        ?.focus(),
    )
  })
  // #endif
}
</script>
