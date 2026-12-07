<template>
  <GlassPopup
    v-model="open"
    :anchor-provided="!!$slots.anchor"
    :surface-provided="!!$slots.surface"
    :label="label"
    :disabled="disabled"
    opening="morph"
    :over="over"
    :preferred-side="side"
    :from="from"
    :tempo="tempo"
    :align="align"
    :width="width"
    role="dialog"
    :chevron="false"
  >
    <template v-if="$slots.anchor" #anchor><slot name="anchor" /></template>
    <template v-if="$slots.surface" #surface><slot name="surface" /></template>
    <template #trigger>
      <slot name="trigger"><GlassPopupText :text="label" /></slot>
    </template>
    <view class="lg-popover__body">
      <slot :close="close">
        <GlassPopoverTitle v-if="title" :text="title" />
        <GlassPopoverDescription v-if="description" :text="description" />
        <view v-if="showClose" class="lg-popover__actions">
          <GlassPopoverClose size="sm" />
        </view>
      </slot>
    </view>
  </GlassPopup>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { provide } from 'vue'
import GlassPopup from './GlassPopup.vue'
import GlassPopupText from './GlassPopupText.vue'
import GlassPopoverTitle from './GlassPopoverTitle.vue'
import GlassPopoverDescription from './GlassPopoverDescription.vue'
import GlassPopoverClose from './GlassPopoverClose.vue'
import { dismissPopup } from '../logic/parts'
import { useValue } from '../logic/model'

const p = withDefaults(
  defineProps<{
    label: string
    title?: string
    description?: string
    showClose?: boolean
    modelValue?: boolean
    defaultOpen?: boolean
    disabled?: boolean
    from?: 'top' | 'bottom'
    tempo?: 'quick' | 'default'
    align?: 'start' | 'end' | 'center'
    width?: number
    over?: 'center' | 'edge'
    side?: 'top' | 'bottom'
  }>(),
  {
    modelValue: undefined,
    showClose: true,
    from: 'bottom',
    align: 'center',
    over: 'center',
    side: 'bottom',
    width: 252,
  },
)
const emit = defineEmits<{ 'update:modelValue': [boolean] }>(),
  open = useValue(
    () => p.modelValue,
    !!p.defaultOpen,
    (v) => emit('update:modelValue', v),
  )
function close() {
  open.value = false
}
// WeChat mounts the page's slotted close button under GlassPopover.
provide(dismissPopup, close)
defineExpose({ open, close })
</script>
<style>
.lg-popover__body {
  padding: 10px;
  color: inherit;
  font:
    400 14px/1.5 'PingFang SC',
    -apple-system,
    sans-serif;
}
.lg-popover__actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 10px;
}
</style>
