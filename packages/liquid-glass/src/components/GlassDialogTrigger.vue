<template>
  <GlassButton
    :label="label"
    :material="material"
    :size="size"
    :icon="icon"
    :icon-position="iconPosition"
    :tint="tint"
    :pull="pull"
    :disabled="disabled"
    @click="open"
  >
    <slot>{{ label }}</slot>
  </GlassButton>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { inject } from 'vue'
import GlassButton from './GlassButton.vue'
import { dialogParts } from '../logic/parts'
import type { IconName } from '../render/controls/icons'

defineProps<{
  label?: string
  disabled?: boolean
  material?: 'clear' | 'tinted'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  icon?: IconName
  iconPosition?: 'start' | 'end'
  tint?: number
  pull?: boolean
}>()

const dialog = inject(dialogParts, undefined)
function open() {
  dialog?.open()
}
</script>
