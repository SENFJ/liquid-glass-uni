<template>
  <button
    :role="role"
    :tabindex="disabled ? -1 : 0"
    class="lg-menu-row"
    :class="{ 'lg-menu-row--selected': checked, 'lg-menu-row--destructive': destructive }"
    data-glass-item=""
    :data-disabled="disabled ? '' : undefined"
    :style="{ ...controlStyle(), '--glass-i': index }"
    :disabled="disabled"
    :aria-disabled="!!disabled"
    :aria-checked="role === 'menuitemcheckbox' || role === 'menuitemradio' ? checked : undefined"
    :aria-selected="role === 'option' ? checked : undefined"
    hover-class="lg-menu-row--hover"
    @keydown="activateWithKey"
    @click="select"
  >
    <GlassIcon v-if="icon" :name="icon" :size="16" :color="destructive ? '#dc2626' : undefined" />
    <view class="lg-menu-copy">
      <slot>
        <text>{{ label }}</text>
        <text v-if="description" class="lg-menu-detail">{{ description }}</text>
      </slot>
    </view>
    <slot name="end">
      <GlassMenuShortcut v-if="shortcut" :text="shortcut" />
      <GlassIcon v-if="checked" name="check" :size="15" color="#356ac1" />
      <GlassIcon v-else-if="branch" name="arrow-right" :size="14" />
    </slot>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { inject } from 'vue'
import GlassIcon from './GlassIcon.vue'
import GlassMenuShortcut from './GlassMenuShortcut.vue'
import type { IconName } from '../render/controls/icons'
import { menuParts } from '../logic/parts'
import { activateWithKey } from '../logic/interaction'
import { controlStyle } from '../static/control-size.js'
const p = withDefaults(
  defineProps<{
    label?: string
    value: string
    description?: string
    icon?: IconName
    disabled?: boolean
    destructive?: boolean
    checked?: boolean
    index?: number
    shortcut?: string
    branch?: boolean
    managed?: boolean
    role?: 'menuitem' | 'menuitemcheckbox' | 'menuitemradio' | 'option'
  }>(),
  { role: 'menuitem', index: 0 },
)
const menu = inject(menuParts, undefined),
  emit = defineEmits<{ select: [string] }>()
function select() {
  if (p.disabled) return
  emit('select', p.value)
  if (!p.managed) menu?.choose({ value: p.value, label: p.label ?? p.value })
}
</script>
<style>@import '../static/menu.css';</style>
