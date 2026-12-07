<template>
  <view class="lg-dialog">
    <slot name="trigger" :open="show">
      <GlassDialogTrigger v-if="triggerLabel" :label="triggerLabel" />
    </slot>
    <!-- #ifdef H5 -->
    <Teleport to="body">
      <!-- #endif -->
      <view v-if="open || closing" class="lg-dialog__screen" :class="{ 'lg-dialog__screen--leaving': closing }" :aria-hidden="closing" @keydown="key">
        <view
          class="lg-dialog__scrim lg-paint"
          data-lg-order="5"
          data-lg-scrim="true"
          :style="{ backgroundColor: 'rgba(20,27,39,' + dim + ')' }"
          aria-hidden="true"
          @touchmove.stop.prevent
          @click="outside"
        />
        <view
          ref="surface"
          class="lg-dialog__surface lg-paint"
          :class="{'lg-wx-painted':painted}"
          :data-lg-owner="id"
          :data-lg-fill="'rgba(250,252,255,' + tint + ')'"
          data-lg-order="6"
          :aria-modal="true"
          :aria-labelledby="id + '-title'"
          :aria-describedby="description ? id + '-detail' : undefined"
          data-glass-host=""
          tabindex="-1"
          :aria-role="isAlert ? 'alertdialog' : 'dialog'"
          :role="isAlert ? 'alertdialog' : 'dialog'"
        >
          <GlassLayer @drawn="painted = $event" :config="{ ...pane, tint, blur, swell: false, pull: false }" />
          <slot name="content" :confirm="confirm" :cancel="cancel">
            <GlassDialogContent>
              <slot name="icon" />
              <GlassDialogTitle v-if="title" :text="title" />
              <GlassDialogDescription v-if="description" :text="description" />
              <slot />
              <GlassDialogFooter>
                <slot name="footer" :confirm="confirm" :cancel="cancel">
                  <GlassDialogClose :label="cancelText" />
                  <GlassDialogClose
                    action="confirm"
                    :variant="destructive ? 'destructive' : 'solid'"
                    :label="confirmText"
                  />
                </slot>
              </GlassDialogFooter>
            </GlassDialogContent>
          </slot>
        </view>
      </view>
      <!-- #ifdef H5 -->
    </Teleport>
    <!-- #endif -->
  </view>
</template>
<script setup lang="ts">
import { useGlassDismiss } from '../logic/platform'
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, ref, watch, nextTick, onBeforeUnmount } from 'vue'
import { provide } from 'vue'
import { useGlassLocale } from '../logic/locale'
import { dialogParts } from '../logic/parts'
import GlassDialogTrigger from './GlassDialogTrigger.vue'
import GlassDialogContent from './GlassDialogContent.vue'
import GlassDialogTitle from './GlassDialogTitle.vue'
import GlassDialogDescription from './GlassDialogDescription.vue'
import GlassDialogFooter from './GlassDialogFooter.vue'
import GlassDialogClose from './GlassDialogClose.vue'
import GlassLayer from './GlassLayer.vue'
import { glassId, useValue } from '../logic/model'
import type { Optic } from '../render/host'
const p = withDefaults(
  defineProps<{
    modelValue?: boolean
    defaultOpen?: boolean
    title?: string
    description?: string
    triggerLabel?: string
    variant?: 'modal' | 'alert'
    alert?: boolean
    destructive?: boolean
    confirmLabel?: string
    cancelLabel?: string
    dim?: number
    tint?: number
    blur?: number
  }>(),
  {
    modelValue: undefined,
    variant: 'modal',
    dim: 0.22,
    tint: 0.83,
    blur: 12,
  },
)
const locale = useGlassLocale()
const isAlert = computed(() => p.alert || p.variant === 'alert')
const confirmText = computed(() => p.confirmLabel ?? locale.value.dialogConfirm)
const cancelText = computed(() => p.cancelLabel ?? locale.value.dialogCancel)
const emit = defineEmits<{ 'update:modelValue': [boolean]; confirm: []; cancel: [] }>()
const open = useValue(
    () => p.modelValue,
    !!p.defaultOpen,
    (v) => emit('update:modelValue', v),
  ),
  id = glassId('dialog'),
  surface = ref()
const closing = ref(false)
let pane: Partial<Optic> = {}
// #ifdef MP-WEIXIN
import { useGlassBackdrop } from '../render/wx-backdrop'
import { PANE_OPTICS } from '../render/popup'
useGlassBackdrop()
pane = {
  pair: id,
  radius: 28,
  optics: PANE_OPTICS,
}
let exitTimer: ReturnType<typeof setTimeout> | undefined
watch(open, (shown) => {
  clearTimeout(exitTimer)
  closing.value = !shown
  if (!shown) exitTimer = setTimeout(() => { closing.value = false }, 150)
}, { flush: 'sync' })
onBeforeUnmount(() => clearTimeout(exitTimer))
// #endif
useGlassDismiss(open, cancel)
provide(dialogParts, { id, open: show, cancel, confirm })
function show() {
  open.value = true
}
function confirm() {
  if (!open.value) return
  emit('confirm')
  open.value = false
}
function cancel() {
  if (!open.value) return
  emit('cancel')
  open.value = false
}
function outside() {
  if (!isAlert.value) cancel()
}
function key(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault()
    cancel()
    return
  }
  if (e.key !== 'Tab') return
  const host = (surface.value?.$el ?? surface.value) as HTMLElement | undefined
  const targets = host?.querySelectorAll<HTMLElement>(
    'button:not([disabled]),uni-button:not([disabled]),input:not([disabled]),[tabindex="0"]',
  )
  if (!targets?.length) {
    e.preventDefault()
    host?.focus()
    return
  }
  const first = targets[0],
    last = targets[targets.length - 1],
    focused = document.activeElement
  if (e.shiftKey && (focused === first || focused === host)) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && focused === last) {
    e.preventDefault()
    first.focus()
  }
}
// #ifdef H5
let previous: HTMLElement | null = null
watch(
  open,
  async (v) => {
    if (typeof document === 'undefined') return
    if (v) {
      previous = document.activeElement as HTMLElement
      await nextTick()
      if (open.value) (surface.value?.$el ?? surface.value)?.focus()
    } else previous?.focus()
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  if (typeof document !== 'undefined' && open.value) previous?.focus()
})
// #endif
defineExpose({ open: show, close: cancel })
const painted = ref(false)
</script>
<style>
.lg-dialog {
  display: inline-block;
}
.lg-dialog__screen {
  position: fixed;
  inset: 0;
  z-index: 10008;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}
.lg-dialog__scrim {
  position: absolute;
  inset: 0;
}
.lg-dialog__surface {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  width: 100%;
  max-width: 360px;
  border: 1px solid #ffffffb0;
  border-radius: 28px;
  background: rgba(250, 252, 255, 0.94);
  box-shadow: 0 24px 62px #13213b3d;
  animation: lg-dialog-in 0.29s cubic-bezier(0.2, 0.9, 0.28, 1.14);
}
.lg-dialog__surface:focus {
  outline: 0;
}
/* #ifdef MP-WEIXIN */
.lg-dialog__surface.lg-wx-painted {
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.16) !important;
}
.lg-dialog__surface {
  animation: lg-wx-dialog-in 0.6s linear both;
}
.lg-dialog__scrim {
  animation: lg-wx-dialog-fade 0.2s ease-out both;
}
.lg-dialog__screen--leaving {
  pointer-events: none;
}
.lg-dialog__screen--leaving .lg-dialog__surface {
  animation: lg-wx-dialog-out 0.15s cubic-bezier(0.23, 1, 0.32, 1) both;
}
.lg-dialog__screen--leaving .lg-dialog__scrim {
  animation: lg-wx-dialog-fade 0.15s ease-in reverse both;
}
@keyframes lg-wx-dialog-in {
  0% { transform: scale(0.92); opacity: 0; }
  20% { transform: scale(0.98); }
  34% { transform: scale(1.003); opacity: 1; }
  43% { transform: scale(1.008); }
  76%, 100% { transform: scale(1); opacity: 1; }
}
@keyframes lg-wx-dialog-out {
  to { transform: scale(0.97); opacity: 0; }
}
@keyframes lg-wx-dialog-fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
/* #endif */
.lg-dialog__inside {
  position: relative;
  padding: 25px;
}
.lg-dialog__title,
.lg-dialog__detail {
  display: block;
}
.lg-dialog__title {
  font:
    650 21px/1.3 'PingFang SC',
    sans-serif;
  color: #202733;
}
.lg-dialog__detail {
  font:
    400 14px/1.65 'PingFang SC',
    sans-serif;
  color: #526173;
  margin: 8px 0;
}
.lg-dialog__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 22px;
}
@keyframes lg-dialog-in {
  from {
    opacity: 0;
    transform: scale(0.93) translateY(7px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-dialog__surface, .lg-dialog__scrim,
  .lg-dialog__screen--leaving .lg-dialog__surface, .lg-dialog__screen--leaving .lg-dialog__scrim {
    animation: none;
  }
}
</style>
