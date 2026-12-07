<template>
  <button
    v-if="hasContent"
    type="button"
    role="button"
    tabindex="0"
    class="lg-toast__action"
    data-glass-pick=""
    :data-pending="ctx?.pending.value ? '' : undefined"
    hover-class="none"
    @keydown="activateWithKey"
    @click.stop="run"
  >
    <slot>{{ resolvedLabel }}</slot>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject, useSlots } from 'vue'
import { toastParts } from '../logic/parts'
import { activateWithKey } from '../logic/interaction'

const p = defineProps<{ label?: string }>()
const slots = useSlots()
const ctx = inject(toastParts, undefined)
const resolvedLabel = computed(() => p.label ?? ctx?.item.value.action?.label ?? '')
const hasContent = computed(() => !!slots.default || !!resolvedLabel.value)

function run() {
  void ctx?.action()
}
</script>
