<template>
  <view class="lg-dialog">
    <slot name="trigger" :open="show">
      <GlassDialogTrigger v-if="triggerLabel" :label="triggerLabel" />
    </slot>
    <!-- #ifdef H5 -->
    <Teleport to="body" :disabled="inline || !mounted">
      <!-- #endif -->
      <view
        v-if="open || closing"
        class="lg-dialog__screen"
        :class="{
          'lg-dialog__screen--inline': inline,
          'lg-dialog__screen--starting': starting,
          'lg-dialog__screen--leaving': closing,
        }"
        :style="screenStyle"
        :aria-hidden="closing"
        @keydown="key"
      >
        <view
          v-if="modal !== false && dim > 0"
          class="lg-dialog__scrim lg-paint"
          data-glass-skip=""
          data-lg-order="5"
          data-lg-scrim="true"
          :data-starting-style="starting ? '' : undefined"
          :data-ending-style="closing ? '' : undefined"
          aria-hidden="true"
          @touchmove.stop.prevent
          @click="outside"
        />
        <view
          ref="surface"
          class="lg-dialog__surface lg-paint"
          :class="[
            isAlert ? 'lg-dialog__surface--alert' : 'lg-dialog__surface--dialog',
            { 'lg-wx-painted': painted },
          ]"
          :style="surfaceStyle"
          :data-lg-owner="id"
          :data-lg-fill="'rgba(255,255,255,' + resolvedTint + ')'"
          data-lg-order="6"
          data-glass-host=""
          data-glass-skip=""
          :data-starting-style="starting ? '' : undefined"
          :data-ending-style="closing ? '' : undefined"
          :aria-modal="modal !== false"
          :aria-labelledby="id + '-title'"
          :aria-describedby="description ? id + '-detail' : undefined"
          tabindex="-1"
          :aria-role="isAlert ? 'alertdialog' : 'dialog'"
          :role="isAlert ? 'alertdialog' : 'dialog'"
        >
          <GlassLayer
            @drawn="painted = $event"
            :config="{
              ...pane,
              material: 'clear',
              tint: resolvedTint,
              blur: resolvedBlur,
              optics: mergedOptics,
              swell: false,
              pull: false,
            }"
          />
          <span class="lg-dialog__shadow" aria-hidden="true" />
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

import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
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
import type { GlassOptics } from '../render/layer'

const DIALOG_TINT = 0.6
const DIALOG_BLUR = 10.25
const DIALOG_DIM = 0.3

const DIALOG_OPTICS: GlassOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0.08,
  borderWidth: 0.3,
  frostMix: 0.89,
  frostEdge: 1.15,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
}

const DIALOG_DARK = { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 }

const p = withDefaults(
  defineProps<{
    modelValue?: boolean
    defaultOpen?: boolean
    title?: string
    description?: string
    triggerLabel?: string
    variant?: 'modal' | 'alert'
    alert?: boolean
    modal?: boolean
    inline?: boolean
    destructive?: boolean
    confirmLabel?: string
    cancelLabel?: string
    dim?: number
    tint?: number
    blur?: number
    optics?: GlassOptics
  }>(),
  {
    modelValue: undefined,
    variant: 'modal',
    modal: true,
    inline: false,
    dim: 0.3,
    tint: 0.6,
    blur: 10.25,
  },
)

const locale = useGlassLocale()
const isAlert = computed(() => p.alert || p.variant === 'alert')
const confirmText = computed(() => p.confirmLabel ?? locale.value.dialogConfirm)
const cancelText = computed(() => p.cancelLabel ?? locale.value.dialogCancel)
const resolvedTint = computed(() => Math.min(1, Math.max(0, p.tint)))
const resolvedBlur = computed(() => Math.max(0, p.blur))
const mergedOptics = computed<GlassOptics>(() => ({
  ...DIALOG_OPTICS,
  ...p.optics,
  dark: {
    ...DIALOG_DARK,
    ...(p.optics?.borderColor ? { borderColor: p.optics.borderColor } : null),
    ...(p.optics?.borderAlpha !== undefined ? { borderAlpha: p.optics.borderAlpha } : null),
    ...p.optics?.dark,
  },
}))

const screenStyle = computed(() => ({
  '--glass-dialog-dim': String(Math.min(1, Math.max(0, p.dim))),
}))
const surfaceStyle = computed(() => ({
  '--glass-dialog-tint': String(resolvedTint.value),
  '--glass-dialog-blur': `${resolvedBlur.value}px`,
}))

const emit = defineEmits<{ 'update:modelValue': [boolean]; confirm: []; cancel: [] }>()
const open = useValue(
  () => p.modelValue,
  !!p.defaultOpen,
  (v) => emit('update:modelValue', v),
)
const id = glassId('dialog')
const surface = ref<any>(null)
const mounted = ref(false)
const starting = ref(false)
const closing = ref(false)
const painted = ref(false)

let pane: Partial<Optic> = {}
// #ifdef MP-WEIXIN
import { useGlassBackdrop } from '../render/wx-backdrop'
useGlassBackdrop()
pane = {
  pair: id,
  radius: 38,
}
// #endif

let exitTimer: ReturnType<typeof setTimeout> | undefined
let raf1 = 0
let raf2 = 0

watch(
  open,
  (shown, prev) => {
    clearTimeout(exitTimer)
    if (typeof cancelAnimationFrame === 'function') {
      if (raf1) cancelAnimationFrame(raf1)
      if (raf2) cancelAnimationFrame(raf2)
    }
    if (shown) {
      closing.value = false
      starting.value = true
      if (typeof requestAnimationFrame === 'function') {
        raf1 = requestAnimationFrame(() => {
          raf2 = requestAnimationFrame(() => {
            starting.value = false
          })
        })
      } else {
        starting.value = false
      }
    } else if (prev) {
      starting.value = false
      closing.value = true
      exitTimer = setTimeout(() => {
        closing.value = false
      }, 155)
    } else {
      starting.value = false
      closing.value = false
    }
  },
  { flush: 'sync', immediate: true },
)

onMounted(() => {
  mounted.value = true
})

onBeforeUnmount(() => {
  clearTimeout(exitTimer)
  if (typeof cancelAnimationFrame === 'function') {
    if (raf1) cancelAnimationFrame(raf1)
    if (raf2) cancelAnimationFrame(raf2)
  }
})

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
  // Command-Period cancels on Apple platforms, matching Escape
  if (e.key === 'Escape' || (e.metaKey && e.key === '.')) {
    e.preventDefault()
    cancel()
    return
  }
  if (e.key !== 'Tab') return
  const host = (surface.value?.$el ?? surface.value) as HTMLElement | undefined
  const targets = host?.querySelectorAll<HTMLElement>(
    'button:not([disabled]),uni-button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex="0"]',
  )
  if (!targets?.length) {
    e.preventDefault()
    host?.focus()
    return
  }
  const first = targets[0]
  const last = targets[targets.length - 1]
  const focused = document.activeElement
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
      if (!open.value) return
      const host = (surface.value?.$el ?? surface.value) as HTMLElement | undefined
      if (isAlert.value) {
        const firstClose = host?.querySelector<HTMLElement>('.lg-dialog-close:not([disabled])')
        ;(firstClose ?? host)?.focus()
      } else {
        host?.focus()
      }
    } else {
      previous?.focus()
    }
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  if (typeof document !== 'undefined' && open.value) previous?.focus()
})
// #endif

defineExpose({ open: show, close: cancel })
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
  padding: 16px;
  box-sizing: border-box;
}

.lg-dialog__screen--inline {
  position: absolute;
  z-index: 50;
}

.lg-dialog__screen--leaving {
  pointer-events: none;
}

.lg-dialog__scrim {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, var(--glass-dialog-dim, 0.3));
  opacity: 1;
  transition: opacity 0.2s ease-out;
}

.lg-dialog__scrim[data-starting-style] {
  opacity: 0;
  transition: none;
}

.lg-dialog__scrim[data-ending-style] {
  opacity: 0;
  transition: opacity 0.15s ease-out;
}

/* Apple HIG liquid glass dialog pane (38px concentric radius with 48px capsule actions) */
.lg-dialog__surface {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  width: 100%;
  max-height: calc(100dvh - 2rem);
  overflow: visible;
  border-radius: 38px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, var(--glass-dialog-tint, 0.6));
  backdrop-filter: blur(var(--glass-dialog-blur, 10.25px)) saturate(1.5);
  -webkit-backdrop-filter: blur(var(--glass-dialog-blur, 10.25px)) saturate(1.5);
  color: #171717;
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    'SF Pro Text',
    sans-serif;
  font-size: 15px;
  outline: none;
  opacity: 1;
  scale: 1;
  transition:
    opacity 0.2s ease-out,
    scale 0.6s
      linear(
        0,
        0.094,
        0.303,
        0.54,
        0.752,
        0.914,
        1.02,
        1.076,
        1.094,
        1.089,
        1.07,
        1.048,
        1.027,
        1.011,
        1,
        0.993,
        0.991,
        0.991,
        0.993,
        0.995,
        1
      );
}

.lg-dialog__screen--inline .lg-dialog__surface {
  max-height: calc(100% - 2rem);
}

.lg-dialog__surface--dialog {
  width: min(28rem, calc(100% - 2rem));
}

.lg-dialog__surface--alert {
  width: min(20rem, calc(100% - 2rem));
}

.dark .lg-dialog__surface,
[data-theme='dark'] .lg-dialog__surface {
  border-color: rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, var(--glass-dialog-tint, 0.6));
  color: #ffffff;
}

.lg-dialog__surface[data-glass-tone] {
  border-color: transparent;
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.lg-dialog__surface[data-glass-tone='dark'] {
  color: #ffffff;
}

.lg-dialog__surface[data-glass-tone='light'] {
  color: #171717;
}

.lg-dialog__surface[data-starting-style] {
  opacity: 0;
  scale: 0.92;
  transition: none;
}

.lg-dialog__surface[data-ending-style] {
  opacity: 0;
  scale: 0.97;
  transition:
    opacity 0.15s cubic-bezier(0.23, 1, 0.32, 1),
    scale 0.15s cubic-bezier(0.23, 1, 0.32, 1);
}

.lg-dialog__surface:focus {
  outline: 0;
}

.lg-dialog__shadow {
  position: absolute;
  inset: 0;
  z-index: -2;
  border-radius: inherit;
  pointer-events: none;
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.16);
}

/* #ifdef MP-WEIXIN */
.lg-dialog__surface.lg-wx-painted {
  box-shadow: 0 28px 70px rgba(0, 0, 0, 0.16) !important;
}
/* #endif */

.lg-dialog__inside {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 23px 22px 14px;
  box-sizing: border-box;
}

.lg-dialog__title,
.lg-dialog__detail {
  display: block;
}

.lg-dialog__title {
  font-size: 17px;
  font-weight: 600;
  line-height: 22px;
  color: inherit;
  text-wrap: pretty;
}

.lg-dialog__detail {
  margin-top: -10px;
  font-size: 15px;
  font-weight: 400;
  line-height: 20px;
  color: inherit;
  opacity: 0.7;
  text-wrap: pretty;
}

.lg-dialog__footer {
  display: flex;
  flex-wrap: wrap-reverse;
  gap: 10px;
  margin: 10px -8px 0;
}

.lg-dialog__footer > * {
  flex: 1 0 calc(50% - 5px);
}

/* Auto-stack when 3+ buttons are present unless explicitly forced into a row */
.lg-dialog__footer:has(> :nth-child(3)):not(.lg-dialog-footer--row),
.lg-dialog-footer--stack {
  flex-direction: column-reverse;
  flex-wrap: nowrap;
}

.lg-dialog__footer:has(> :nth-child(3)):not(.lg-dialog-footer--row) > *,
.lg-dialog-footer--stack > * {
  flex: 0 0 auto;
  width: 100%;
}

@media (prefers-reduced-motion: reduce) {
  .lg-dialog__surface,
  .lg-dialog__scrim {
    transition: opacity 0.15s ease-out !important;
    scale: 1 !important;
  }
}
</style>
