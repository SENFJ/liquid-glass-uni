<template>
  <view
    class="lg-menu-sub"
    :id="id + '-root'"
    @pointerenter="enter"
    @pointerleave="leave"
    @keydown="key"
  >
    <slot :open="open" />
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject, onBeforeUnmount, provide, ref, watch } from 'vue'
import { glassId, useValue } from '../logic/model'
import { subParts, subGroup, popupParts } from '../logic/parts'
import { useGlassDismiss, useMeasure } from '../logic/platform'
const p = withDefaults(
  defineProps<{ modelValue?: boolean; defaultOpen?: boolean; disabled?: boolean }>(),
  { modelValue: undefined },
)
const emit = defineEmits<{ 'update:modelValue': [boolean] }>(),
  id = glassId('submenu')
const sibling = inject(subGroup, undefined),
  parent = inject(subParts, undefined),
  popup = inject(popupParts, undefined)
const open = useValue(
  () => p.modelValue,
  !!p.defaultOpen,
  (v) => emit('update:modelValue', v),
)
provide(subGroup, ref(''))
function focus() {
  // #ifdef H5
  document.getElementById(id + '-trigger')?.focus()
  // #endif
}
function close() {
  open.value = false
  focus()
}
useGlassDismiss(open, close)
provide(subParts, { id, open, measure: useMeasure('#' + id + '-root'), focus })
watch(
  open,
  (on) => {
    if (on && sibling) sibling.value = id
  },
  { immediate: true, flush: 'sync' },
)
if (sibling)
  watch(
    sibling,
    (which) => {
      if (which !== id) open.value = false
    },
    { flush: 'sync' },
  )
const ancestorOpen = computed(() => !!(popup?.state.value.open ?? true) && (parent?.open.value ?? true))
watch(
  ancestorOpen,
  (on) => {
    if (!on) open.value = false
  },
  { flush: 'sync' },
)
let timer: ReturnType<typeof setTimeout> | undefined
function enter(e: PointerEvent) {
  if (e.pointerType === 'mouse' && !p.disabled) {
    clearTimeout(timer)
    open.value = true
  }
}
function leave(e: PointerEvent) {
  if (e.pointerType === 'mouse') {
    clearTimeout(timer)
    timer = setTimeout(() => {
      open.value = false
    }, 220)
  }
}
function key(e: KeyboardEvent) {
  if (open.value && (e.key === 'ArrowLeft' || e.key === 'Escape')) {
    e.preventDefault()
    e.stopPropagation()
    close()
  }
}
onBeforeUnmount(() => clearTimeout(timer))
</script>
<style>
.lg-menu-sub {
  position: relative;
}
</style>
