<template>
  <view class="lg-field" :class="{ 'lg-field--shake': shaking }">
    <text v-if="label" class="lg-field__label" @click="focus">{{ label }}</text>
    <view
      class="lg-field__shell"
      :style="controlStyle(size)"
      :class="[
        'lg-field--' + size,
        {
          'lg-field--focused': focused,
          'lg-wx-painted': painted,
          'lg-field--invalid': message,
          'lg-field--split': showClear,
          'lg-field--tinted': material === 'tinted',
        },
      ]"
      data-glass-host=""
    >
      <GlassLayer @drawn="painted = $event"
        :config="{
          material,
          tint,
          blur,
          droplet: showClear ? 'apart' : 'merged',
          swell: false,
          pull: false,
        }"
      />
      <view class="lg-field__main">
        <slot name="start" />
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
        <slot name="end" />
      </view>
      <button
        @keydown="activateWithKey"
        tabindex="0"
        role="button"
        v-show="showClear"
        data-glass-drop=""
        class="lg-field__clear"
        :aria-label="clearLabelText"
        hover-class="none"
        @mousedown.prevent
        @click="clear"
      >
        <GlassIcon name="close" :size="15" />
      </button>
    </view>
    <GlassInputError :id="fieldId + '-error'" :message="message" />
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'

import { computed, ref, onBeforeUnmount, nextTick } from 'vue'
import { controlStyle } from '../static/control-size.js'
import GlassLayer from './GlassLayer.vue'
import GlassIcon from './GlassIcon.vue'
import GlassInputError from './GlassInputError.vue'
import { glassId, useValue } from '../logic/model'
import { useGlassLocale } from '../logic/locale'
const locale = useGlassLocale()
const inputEl = ref<HTMLInputElement | null>(null)
const p = withDefaults(
  defineProps<{
    modelValue?: string
    defaultValue?: string
    label?: string
    placeholder?: string
    name?: string
    type?: 'text' | 'number' | 'digit' | 'idcard'
    password?: boolean
    disabled?: boolean
    clearable?: boolean
    clearLabel?: string
    error?: string
    check?: (value: string) => string | undefined
    maxlength?: number
    material?: 'clear' | 'tinted'
    size?: 'sm' | 'md' | 'lg'
    tint?: number
    blur?: number
    shake?: boolean
  }>(),
  {
    defaultValue: '',
    type: 'text',
    size: 'md',
    clearable: true,
    maxlength: -1,
    tint: 0.72,
    blur: 3,
    material: 'clear',
    shake: true,
  },
)
const emit = defineEmits<{
  'update:modelValue': [string]
  clear: []
  confirm: [string]
  blur: [string]
}>()
const value = useValue(
  () => p.modelValue,
  p.defaultValue,
  (v) => emit('update:modelValue', v),
)
const fieldId = glassId('field'),
  localError = ref(''),
  focused = ref(false),
  wantsFocus = ref(false),
  shaking = ref(false)
const clearLabelText = computed(() => p.clearLabel ?? locale.value.clearInput)
const message = computed(() => p.error || localError.value),
  showClear = computed(() => p.clearable && !p.disabled && !!value.value)
let timer: ReturnType<typeof setTimeout> | undefined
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
function clear() {
  value.value = ''
  localError.value = ''
  emit('clear')
  focus()
}
function validate() {
  localError.value = p.check?.(value.value) || ''
  if (message.value && p.shake) {
    clearTimeout(timer)
    shaking.value = true
    timer = setTimeout(() => {
      shaking.value = false
    }, 220)
  }
  return !message.value
}
function confirm() {
  if (validate()) emit('confirm', value.value)
}
function blurField() {
  focused.value = false
  wantsFocus.value = false
  validate()
  emit('blur', value.value)
}
onBeforeUnmount(() => clearTimeout(timer))
defineExpose({ focus, validate, clear })
const painted = ref(false)
</script>
<style>
.lg-field {
  width: 100%;
  min-width: 0;
}
.lg-field__label {
  display: block;
  color: #383f4a;
  font:
    500 13px/1.4 'PingFang SC',
    sans-serif;
  margin-bottom: 7px;
}
.lg-field__shell {
  display: flex;
  align-items: stretch;
  position: relative;
  isolation: isolate;
  border-radius: 999px;
  height: var(--lg-control-height);
  color: #202733;
  gap: 8px;
}
.lg-field__main,
.lg-field__clear {
  border: 1px solid #23334d29;
  box-sizing: border-box;
  background: #ffffffc2;
  border-radius: 999px;
}
.lg-field__main {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 14px;
  flex: 1;
  min-width: 0;
}
.lg-field__input {
  min-width: 0;
  flex: 1;
  color: inherit;
  font:
    400 16px/1.4 'PingFang SC',
    sans-serif;
  height: 100%;
}
.lg-field__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  margin: 0;
  width: var(--lg-control-height);
  height: var(--lg-control-height);
  cursor: pointer;
}
.lg-field__clear::after {
  border: 0;
}
.lg-field__shell[data-glass-ready] .lg-field__main,
.lg-field__shell[data-glass-ready] .lg-field__clear {
  background: transparent;
  border-color: transparent;
}
.lg-field--tinted {
  background: var(--glass-color, #c9dafa);
}
.lg-field--focused .lg-field__main {
  outline: 2px solid #3478f690;
  outline-offset: 1px;
}
.lg-field--invalid .lg-field__main {
  outline: 1px solid #bd404d;
}
.lg-field--shake {
  animation: lg-invalid 0.2s ease-in;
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
</style>
