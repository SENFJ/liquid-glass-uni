<template>
  <view ref="fieldEl" class="lg-field" :class="{ 'lg-field--shake': cssShaking }">
    <text v-if="label" class="lg-field__label" @click="focus">{{ label }}</text>
    <view
      class="lg-field__shell"
      :style="shellStyle"
      :class="[
        'lg-field--' + size,
        {
          'lg-field--focused': focused,
          'lg-wx-painted': painted,
          'lg-field--invalid': !!message,
          'lg-field--split': showClear,
          'lg-field--tinted': material === 'tinted',
          'lg-field--disabled': disabled,
          'lg-field--no-shadow': !shadow,
        },
      ]"
      data-glass-host=""
      @click="onShellClick"
    >
      <GlassLayer
        @drawn="painted = $event"
        :config="{
          material,
          tint,
          blur,
          optics: mergedOptics,
          droplet: clearable ? (showClear ? 'apart' : 'merged') : 'none',
          swell: false,
          pull: false,
        }"
      />

      <view v-if="$slots.start || start" class="lg-field__affix" @click.stop="focus">
        <slot name="start">
          <text>{{ start }}</text>
        </slot>
      </view>

      <input
        ref="inputEl"
        :id="fieldId"
        class="lg-field__input"
        :type="password ? 'password' : type"
        :password="password"
        :name="name"
        :value="value"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readOnly"
        :focus="wantsFocus"
        :maxlength="maxlength"
        :aria-label="label || placeholder"
        :aria-invalid="!!message"
        :aria-describedby="message ? fieldId + '-error' : undefined"
        @input="input"
        @focus="focused = true"
        @blur="blurField"
        @confirm="confirm"
        @keydown.enter="confirm"
      />

      <view v-if="$slots.end || end" class="lg-field__affix" @click.stop="focus">
        <slot name="end">
          <text>{{ end }}</text>
        </slot>
      </view>

      <template v-if="clearable">
        <!-- Smoothly narrows the input room as the liquid droplet pinches off the field's end -->
        <span aria-hidden="true" class="lg-field__spacer" :style="spacerStyle" />

        <!-- Droplet clear button: always mounted so the cross blurs cleanly into focus as the droplet splits -->
        <button
          type="button"
          data-glass-drop=""
          class="lg-field__clear"
          :class="[
            material === 'clear' ? 'lg-field__clear--clear' : 'lg-field__clear--tinted',
            { 'lg-field__clear--shown': showClear },
          ]"
          :style="clearStyle"
          :aria-label="clearLabelText"
          :aria-hidden="!showClear || undefined"
          :tabindex="showClear ? 0 : -1"
          hover-class="none"
          @keydown="activateWithKey"
          @mousedown.prevent
          @click.stop="clear"
        >
          <span aria-hidden="true" class="lg-field__clear-glyph">
            <svg
              class="lg-field__clear-svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.25"
              stroke-linecap="round"
            >
              <path d="M7 7l10 10M17 7 7 17" />
            </svg>
          </span>
        </button>
      </template>
    </view>

    <GlassInputError
      :id="fieldId + '-error'"
      :message="message"
      :trigger-key="errorTick"
      :hide-after="hideErrorAfter"
      @shown-change="emit('error-shown-change', $event)"
    />
  </view>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import GlassLayer from './GlassLayer.vue'
import GlassInputError from './GlassInputError.vue'
import { glassId, useValue } from '../logic/model'
import { useGlassLocale } from '../logic/locale'
import type { GlassOptics } from '../render/layer'

const SIZES = {
  sm: { h: 32, pad: 12 },
  md: { h: 40, pad: 16 },
  lg: { h: 48, pad: 18 },
} as const

/** Droplet diameter + engine gap (DROPLET_GAP = 0.25) */
const APART = 1.25

/** Lué Studio field shake keyframes (easeIn per step, 200ms total) */
const INPUT_SHAKE = { x: [0, -2, 2, -2, 2, 0], ms: 200, ease: 'cubic-bezier(0.42, 0, 1, 1)' }

// Matches upstream Search's field glass optics.
const INPUT_OPTICS: GlassOptics = {
  outlineColor: '#000000',
  outlineAlpha: 0.13,
  outlineWidth: 0.85,
  inner: 0.25,
  reflection: 0.25,
  caustic: 0.25,
  rim: 0.75,
  mirror: 0.25,
  saturation: 2,
  shadow: 1.74,
  shadowSoftness: 4.17,
  shadowOffset: 1.82,
  shadowFlush: true,
}

const locale = useGlassLocale()
const fieldEl = ref<any>(null)
const inputEl = ref<HTMLInputElement | null>(null)

const p = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    label?: string
    placeholder?: string
    start?: string
    end?: string
    name?: string
    type?: 'text' | 'email' | 'url' | 'search' | 'tel' | 'number' | 'digit' | 'idcard' | 'password'
    password?: boolean
    disabled?: boolean
    readOnly?: boolean
    clearable?: boolean
    clearLabel?: string
    error?: string
    check?: (value: string) => string | undefined
    maxlength?: number
    material?: 'clear' | 'tinted'
    size?: 'sm' | 'md' | 'lg'
    tint?: number
    blur?: number
    shadow?: boolean
    optics?: GlassOptics
    shake?: boolean
    hideErrorAfter?: number
  }>(),
  {
    defaultValue: '',
    type: 'text',
    size: 'md',
    clearable: true,
    maxlength: -1,
    tint: 0.74,
    blur: 3.5,
    shadow: true,
    material: 'clear',
    shake: true,
    hideErrorAfter: 2000,
  },
)

const dim = computed(() => SIZES[p.size])
const mergedOptics = computed<GlassOptics>(() => ({
  ...INPUT_OPTICS,
  ...p.optics,
  ...(p.shadow ? {} : { shadow: 0 }),
  dark: { ...INPUT_OPTICS.dark, ...p.optics?.dark },
}))

const emit = defineEmits<{
  'update:modelValue': [string]
  clear: []
  confirm: [string]
  blur: [string]
  'error-shown-change': [boolean]
}>()

const value = useValue(
  () => p.modelValue,
  p.defaultValue,
  (v) => emit('update:modelValue', v),
)

const fieldId = glassId('field')
const localError = ref('')
const focused = ref(false)
const wantsFocus = ref(false)
const cssShaking = ref(false)
const errorTick = ref(0)
const painted = ref(false)

const clearLabelText = computed(() => p.clearLabel ?? locale.value.clearInput)
const message = computed(() => p.error || localError.value)
const showClear = computed(() => p.clearable && !p.disabled && !p.readOnly && !!value.value)

const shellStyle = computed(() => ({
  height: `${dim.value.h}px`,
  paddingLeft: `${dim.value.pad}px`,
  paddingRight: `${dim.value.pad}px`,
  '--lg-control-height': `${dim.value.h}px`,
}))

const spacerStyle = computed(() => ({
  width: showClear.value ? `${dim.value.h * APART - dim.value.pad / 2}px` : '0px',
}))

const clearStyle = computed(() => ({
  width: `${dim.value.h}px`,
  height: `${dim.value.h}px`,
}))

let timer: ReturnType<typeof setTimeout> | undefined
let runningShake: Animation | undefined

function playShake() {
  if (!p.shake) return
  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const el = (fieldEl.value?.$el ?? fieldEl.value) as HTMLElement | undefined
  if (el && typeof el.animate === 'function') {
    if (runningShake?.playState === 'running' && Number(runningShake.currentTime ?? 0) < 60) return
    runningShake?.cancel()
    runningShake = el.animate(
      INPUT_SHAKE.x.map((x) => ({ transform: `translateX(${x}px)`, easing: INPUT_SHAKE.ease })),
      { duration: INPUT_SHAKE.ms },
    )
    if (typeof document !== 'undefined' && document.timeline?.currentTime != null) {
      runningShake.startTime = document.timeline.currentTime
    }
    return
  }
  // Fallback CSS shake for non-WAAPI runtimes (mini-program)
  clearTimeout(timer)
  cssShaking.value = false
  nextTick(() => {
    cssShaking.value = true
    timer = setTimeout(() => {
      cssShaking.value = false
    }, 220)
  })
}

watch(
  () => p.error,
  (next, prev) => {
    if (next && next !== prev) {
      errorTick.value++
      playShake()
    }
  },
)

function input(e: any) {
  value.value = e?.detail?.value ?? e?.target?.value ?? ''
  localError.value = ''
}

function focus() {
  if (p.disabled) return
  wantsFocus.value = false
  nextTick(() => {
    wantsFocus.value = true
    inputEl.value?.focus?.()
  })
}

function onShellClick(e: MouseEvent) {
  if (p.disabled) return
  if ((e.target as Element | null)?.closest('button, input')) return
  focus()
}

function clear() {
  value.value = ''
  localError.value = ''
  emit('clear')
  focus()
}

function validate() {
  localError.value = p.check?.(value.value) || ''
  if (message.value) {
    errorTick.value++
    playShake()
  }
  return !message.value
}

function confirm() {
  if (validate()) emit('confirm', value.value)
}

function blurField() {
  focused.value = false
  wantsFocus.value = false
  if (p.check && value.value) validate()
  emit('blur', value.value)
}

onBeforeUnmount(() => {
  clearTimeout(timer)
  runningShake?.cancel()
})

defineExpose({ focus, validate, clear })
</script>

<style>
.lg-field {
  position: relative;
  width: 100%;
  min-width: 0;
}

.lg-field__label {
  display: block;
  margin-bottom: 7px;
  color: inherit;
  opacity: 0.8;
  font:
    500 13px/1.4 'PingFang SC',
    -apple-system,
    sans-serif;
}

.lg-field__shell {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  color: #171717;
  cursor: text;
}

.dark .lg-field__shell,
[data-theme='dark'] .lg-field__shell {
  border-color: rgba(255, 255, 255, 0.15);
  background: rgba(23, 23, 23, 0.7);
  color: #ffffff;
}

.lg-field__shell[data-glass-ready] {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.lg-field__shell[data-glass-tone='dark'] {
  color: #ffffff;
}

.lg-field__shell[data-glass-tone='light'] {
  color: #171717;
}

.lg-field--tinted {
  background: var(--glass-color, #c9dafa);
  border-color: transparent;
}

.lg-field--disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.lg-field--no-shadow {
  box-shadow: none;
}

.lg-field__affix {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  white-space: nowrap;
  color: inherit;
  opacity: 0.6;
  font:
    500 13px/1 'PingFang SC',
    -apple-system,
    sans-serif;
  user-select: none;
}

.lg-field__input {
  position: relative;
  z-index: 1;
  min-width: 0;
  flex: 1;
  height: 100%;
  border: 0;
  padding: 0;
  margin: 0;
  background: transparent;
  color: inherit;
  font:
    500 14px/1.4 'PingFang SC',
    -apple-system,
    sans-serif;
  outline: none;
}

.lg-field--sm .lg-field__input {
  font-size: 13px;
}

.lg-field--lg .lg-field__input {
  font-size: 16px;
}

@media (max-width: 639px) {
  .lg-field__input {
    font-size: 16px !important;
  }
}

.lg-field__input::placeholder {
  font-weight: 400;
  color: color-mix(in srgb, currentColor 50%, transparent);
}

.lg-field__input:disabled {
  cursor: not-allowed;
}

.lg-field__spacer {
  flex-shrink: 0;
  margin-left: -8px;
  transition: width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.lg-field__clear {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
  display: grid;
  place-items: center;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  outline: none;
  pointer-events: none;
}

.lg-field__clear--clear {
  right: -1px;
}

.lg-field__clear--tinted {
  right: 0;
}

.lg-field__clear--shown {
  pointer-events: auto;
}

.lg-field__clear:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 2px;
}

.lg-field__clear::after {
  border: 0;
}

.lg-field__clear-glyph {
  display: grid;
  place-items: center;
  transform: scale(0.4);
  opacity: 0;
  filter: blur(6px);
  transition:
    opacity 0.15s cubic-bezier(0.2, 0.8, 0.2, 1),
    transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1),
    filter 0.15s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.lg-field__clear--shown .lg-field__clear-glyph {
  transform: scale(1);
  opacity: 0.7;
  filter: blur(0px);
  transition:
    opacity 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s,
    transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s,
    filter 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s;
}

.lg-field__clear--shown:hover .lg-field__clear-glyph {
  opacity: 1;
}

.lg-field__clear-svg {
  width: 16px;
  height: 16px;
}

.lg-field--sm .lg-field__clear-svg {
  width: 14px;
  height: 14px;
}

.lg-field--lg .lg-field__clear-svg {
  width: 18px;
  height: 18px;
}

.lg-field--shake {
  animation: lg-invalid 0.2s cubic-bezier(0.42, 0, 1, 1);
}

@keyframes lg-invalid {
  20%,
  60% {
    transform: translateX(-2px);
  }
  40%,
  80% {
    transform: translateX(2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lg-field__spacer,
  .lg-field__clear-glyph {
    transition: opacity 0.15s ease !important;
    transform: none !important;
    filter: none !important;
  }
  .lg-field--shake {
    animation: none;
  }
}
</style>
