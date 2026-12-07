<template>
  <button
    type="button"
    role="button"
    tabindex="0"
    class="lg-toast__close"
    data-glass-pick=""
    hover-class="none"
    :aria-label="labelText"
    @keydown="activateWithKey"
    @click.stop="onClose"
  >
    <slot>{{ p.label || labelText }}</slot>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject } from 'vue'
import { toastParts } from '../logic/parts'
import { activateWithKey } from '../logic/interaction'
import { useGlassLocale } from '../logic/locale'

const locale = useGlassLocale()
const p = defineProps<{ label?: string; action?: () => unknown }>()
const labelText = computed(() => p.label ?? locale.value.toastClose)
const ctx = inject(toastParts, undefined)

async function onClose() {
  if (p.action) {
    const res = p.action()
    if (res && typeof (res as Promise<unknown>).then === 'function') {
      await res
    }
  }
  ctx?.close()
}
</script>
