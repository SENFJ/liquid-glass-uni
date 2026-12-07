<template>
  <button
    @keydown="activateWithKey"
    class="lg-group__item"
    :style="controlStyle()"
    :class="{ 'lg-group__item--picked': selected }"
    data-glass-group-item=""
    role="button"
    :aria-label="label"
    :aria-pressed="selected"
    :disabled="disabled"
    :tabindex="disabled ? -1 : tabindex"
    hover-class="lg-group__item--hover"
    @click="!disabled && emit('click', $event)"
    @mouseenter="over = true"
    @mouseleave="over = false"
    @touchstart="over = true"
    @touchend="over = false"
    @touchcancel="over = false"
    @focus="focusItem"
    @blur="over = false"
  >
    <slot>
      <GlassReveal v-if="reveal && icon" :word="label" :shown="over" keep>
        <GlassIcon :name="icon" :size="16" />
      </GlassReveal>
      <template v-else>
        <GlassIcon v-if="icon" :name="icon" :size="16" />
        <text v-if="!iconOnly">{{ label }}</text>
      </template>
    </slot>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'
import { ref } from 'vue'
import { controlStyle } from '../static/control-size.js'
import GlassIcon from './GlassIcon.vue'
import GlassReveal from './GlassReveal.vue'
import type { IconName } from '../render/controls/icons'
withDefaults(
  defineProps<{
    label: string
    icon?: IconName
    iconOnly?: boolean
    reveal?: boolean
    selected?: boolean
    tabindex?: number
    disabled?: boolean
  }>(),
  { selected: undefined, tabindex: 0 },
)
const emit = defineEmits<{ click: [any]; focus: [] }>()
const over = ref(false)
function focusItem() {
  over.value = true
  emit('focus')
}
</script>

<style>
.lg-group__item {
  position: relative;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
  flex: 1 1 auto;
  padding: 0 12px;
  box-sizing: border-box;
  height: var(--lg-group-item-height, var(--lg-control-height));
  min-width: 0;
  white-space: nowrap;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: #3d4654;
  font:
    500 13px/1 'PingFang SC',
    sans-serif;
  margin: 0;
  cursor: pointer;
}
.lg-group__item::after {
  border: 0;
}
.lg-group__item--picked,
.lg-group__item--hover {
  background: #c2d2e75c;
  color: #2358a1;
}
.lg-group__item:focus-visible {
  outline: 2px solid #3478f6;
}
.lg-group__item[disabled] {
  opacity: 0.45;
}
</style>
