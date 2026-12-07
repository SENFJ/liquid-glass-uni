<template>
  <view class="lg-select">
    <text v-if="label" class="lg-select__label">{{ label }}</text>
    <GlassPopup
      v-model="open"
      :label="label || placeholderText"
      :disabled="disabled"
      :tempo="tempo"
      match-width
      role="listbox"
    >
      <template #trigger><GlassPopupText :text="caption" /></template>
      <GlassMenuRows :items="options" :selected="value" selectable @choose="pick" />
    </GlassPopup>
    <input
      v-if="name"
      :name="name"
      :value="value"
      class="lg-hidden-value"
      style="display: none"
      tabindex="-1"
    />
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, ref } from 'vue'
import GlassPopup from './GlassPopup.vue'
import GlassPopupText from './GlassPopupText.vue'
import GlassMenuRows from './GlassMenuRows.vue'
import { useValue } from '../logic/model'
import { useGlassLocale } from '../logic/locale'
import type { GlassMenuEntry, GlassOption } from '../logic/items'
const locale = useGlassLocale()
const p = withDefaults(
  defineProps<{
    options: GlassOption[]
    label?: string
    modelValue?: string
    defaultValue?: string
    placeholder?: string
    disabled?: boolean
    name?: string
    tempo?: 'quick' | 'default'
  }>(),
  { defaultValue: '' },
)
const placeholderText = computed(() => p.placeholder ?? locale.value.selectPlaceholder)
const emit = defineEmits<{ 'update:modelValue': [string]; change: [string] }>(),
  open = ref(false)
const value = useValue(
  () => p.modelValue,
  p.defaultValue,
  (v) => {
    emit('update:modelValue', v)
    emit('change', v)
  },
)
const caption = computed(() => p.options.find((x) => x.value === value.value)?.label ?? placeholderText.value)
function pick(item: GlassMenuEntry) {
  if (item.disabled) return
  value.value = item.value
  open.value = false
}
</script>
<style>
.lg-select {
  width: 100%;
  min-width: 0;
}
.lg-select__label {
  display: block;
  margin: 0 0 7px;
  font:
    500 13px/1.4 'PingFang SC',
    -apple-system,
    sans-serif;
  color: inherit;
  opacity: 0.85;
}
</style>
