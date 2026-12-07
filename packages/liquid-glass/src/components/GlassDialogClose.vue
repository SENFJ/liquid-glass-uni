<template>
  <button
    type="button"
    class="lg-dialog-close"
    :class="'lg-dialog-close--' + variant"
    data-glass-pick=""
    :data-pending="pending ? '' : undefined"
    :disabled="disabled || pending"
    hover-class="none"
    @click="handleClick"
  >
    <slot>{{ label }}</slot>
  </button>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { inject, ref } from 'vue'
import { dialogParts } from '../logic/parts'

const p = withDefaults(
  defineProps<{
    label?: string
    variant?: 'solid' | 'quiet' | 'destructive'
    /** Action mode ('confirm' | 'cancel') or async callback that keeps the dialog open until settled. */
    action?: 'confirm' | 'cancel' | (() => unknown)
    onAction?: () => unknown
    disabled?: boolean
  }>(),
  { variant: 'quiet', action: 'cancel' },
)

const dialog = inject(dialogParts, undefined)
const pending = ref(false)

async function handleClick() {
  if (p.disabled || pending.value) return
  const fn = typeof p.action === 'function' ? p.action : p.onAction
  const closeKind = typeof p.action === 'string' ? p.action : 'confirm'

  if (!fn) {
    dialog?.[closeKind]()
    return
  }

  const res = fn()
  if (res && typeof (res as Promise<unknown>).then === 'function') {
    pending.value = true
    try {
      await res
      dialog?.[closeKind]()
    } finally {
      pending.value = false
    }
  } else {
    dialog?.[closeKind]()
  }
}
</script>

<style>
.lg-dialog-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 20px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  box-sizing: border-box;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  color: inherit;
  cursor: pointer;
  outline: none;
  user-select: none;
  transition:
    background-color 0.15s ease,
    filter 0.15s ease,
    transform 0.15s ease,
    opacity 0.15s ease;
}

.lg-dialog-close::after {
  border: 0;
}

.lg-dialog-close:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 2px;
}

.lg-dialog-close:active:not(:disabled) {
  transform: scale(0.97);
}

.lg-dialog-close:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.lg-dialog-close[data-pending] {
  opacity: 0.6;
}

.lg-dialog-close--quiet {
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.lg-dialog-close--quiet:hover:not(:disabled) {
  background: color-mix(in srgb, currentColor 15%, transparent);
}

/* Apple iOS 26 systemBlue */
.lg-dialog-close--solid {
  background: #0088ff;
  color: #ffffff;
}

.lg-dialog-close--solid:hover:not(:disabled) {
  filter: brightness(0.95);
}

.dark .lg-dialog-close--solid,
[data-theme='dark'] .lg-dialog-close--solid,
.lg-dialog__surface[data-glass-tone='dark'] .lg-dialog-close--solid {
  background: #0091ff;
}

.dark .lg-dialog-close--solid:hover:not(:disabled),
[data-theme='dark'] .lg-dialog-close--solid:hover:not(:disabled),
.lg-dialog__surface[data-glass-tone='dark'] .lg-dialog-close--solid:hover:not(:disabled) {
  filter: brightness(1.1);
}

/* Apple iOS 26 systemRed words on neutral 10% soft button */
.lg-dialog-close--destructive {
  background: rgba(23, 23, 23, 0.1);
  color: #ff383c;
}

.lg-dialog-close--destructive:hover:not(:disabled) {
  background: rgba(23, 23, 23, 0.15);
}

.dark .lg-dialog-close--destructive,
[data-theme='dark'] .lg-dialog-close--destructive,
.lg-dialog__surface[data-glass-tone='dark'] .lg-dialog-close--destructive {
  background: rgba(255, 255, 255, 0.1);
  color: #ff4245;
}

.dark .lg-dialog-close--destructive:hover:not(:disabled),
[data-theme='dark'] .lg-dialog-close--destructive:hover:not(:disabled),
.lg-dialog__surface[data-glass-tone='dark'] .lg-dialog-close--destructive:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
}

@media (prefers-reduced-motion: reduce) {
  .lg-dialog-close:active:not(:disabled) {
    transform: none;
  }
}
</style>
