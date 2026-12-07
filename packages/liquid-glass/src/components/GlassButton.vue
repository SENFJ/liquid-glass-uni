<template>
  <button
    @keydown="activateWithKey"
    class="lg-button"
    :class="[
      'lg-button--' + size,
      'lg-button--' + material,
      {
        'lg-button--round': round,
        'lg-button--light-tint': isLightTinted,
        'lg-wx-painted': painted && !disabled,
      },
    ]"
    :style="buttonStyle"
    data-glass-host=""
    :data-glass-tempo="pace"
    :disabled="disabled"
    :aria-label="label || undefined"
    :aria-pressed="pressed"
    :form-type="formType"
    hover-class="none"
    @touchstart="pressDown"
    @touchmove="pressMove"
    @touchend="pressEnd"
    @touchcancel="pressEnd"
    role="button"
    :tabindex="disabled ? -1 : 0"
    @click="activate"
  >
    <GlassLayer
      @drawn="painted = $event"
      :config="{
        material,
        tint,
        pull,
        disabled,
        color,
        radius,
        active: held,
        contact: native?.contact.value,
      }"
    />
    <view class="lg-button__body lg-paint" :data-lg-text="label" data-lg-order="4">
      <slot name="start">
        <GlassIcon v-if="icon && iconPosition === 'start'" :name="icon" :size="iconSize" :color="iconColor" />
      </slot>
      <slot>
        <GlassSwap v-if="swap && label" :text="label" :tempo="pace" />
        <template v-else>{{ label }}</template>
      </slot>
      <slot name="end">
        <GlassIcon v-if="icon && iconPosition === 'end'" :name="icon" :size="iconSize" :color="iconColor" />
      </slot>
    </view>
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
import { useGlassBackdrop } from '../render/wx-backdrop'
useGlassBackdrop(true)
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'

import { computed, ref } from 'vue'
import { controlStyle } from '../static/control-size.js'
// #ifdef MP-WEIXIN
import { useButtonTouch } from '../logic/button-touch'
// #endif
import GlassLayer from './GlassLayer.vue'
import GlassIcon from './GlassIcon.vue'
import GlassSwap from './GlassSwap.vue'
import { useGlassTempo } from '../logic/tempo'
import type { IconName } from '../render/controls/icons'

function isLightHex(hex?: string): boolean {
  if (!hex) return false
  const clean = hex.trim().replace(/^#/, '')
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return false
  const r = parseInt(full.slice(0, 2), 16) / 255
  const g = parseInt(full.slice(2, 4), 16) / 255
  const b = parseInt(full.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.72
}

const props = withDefaults(
  defineProps<{
    label?: string
    disabled?: boolean
    pressed?: boolean
    formType?: 'submit' | 'reset'
    size?: 'sm' | 'md' | 'lg' | 'xl'
    material?: 'clear' | 'tinted'
    tint?: number
    color?: string
    radius?: number
    round?: boolean
    icon?: IconName
    iconPosition?: 'start' | 'end'
    swap?: boolean
    tempo?: 'quick' | 'default'
    pull?: boolean
  }>(),
  {
    size: 'md',
    material: 'clear',
    tint: 0.6,
    pull: true,
    iconPosition: 'end',
    swap: true,
    pressed: undefined,
  },
)
const pace = useGlassTempo(() => props.tempo)
const isLightTinted = computed(() => props.material === 'tinted' && isLightHex(props.color))
const iconSize = computed(() => ({ sm: 14, md: 16, lg: 18, xl: 20 })[props.size])
const iconColor = computed(() =>
  props.material === 'tinted' ? (isLightTinted.value ? '#171717' : '#ffffff') : undefined,
)
const emit = defineEmits<{ click: [event: any] }>()
const held = ref(false)
let native:
  | {
      contact: { value: import('../render/wx-material').Contact }
      transform: { value: string }
      down: (e: any) => void
      move: (e: any) => void
      end: (e: any) => void
    }
  | undefined
// #ifdef MP-WEIXIN
native = useButtonTouch(
  () => !props.disabled,
  () => props.pull,
)
// #endif
const buttonStyle = computed(() => ({
  ...controlStyle(props.size),
  ...(props.size === 'xl' ? { '--lg-control-height': '64px' } : {}),
  ...(props.color ? { '--glass-color': props.color } : {}),
  ...(props.radius != null ? { borderRadius: props.radius + 'px' } : {}),
  ...(native ? { transform: native.transform.value } : {}),
}))
function pressDown(e: any) {
  if (!props.disabled) {
    held.value = true
    native?.down(e)
  }
}
function pressMove(e: any) {
  native?.move(e)
}
function pressEnd(e: any) {
  held.value = false
  native?.end(e)
}
function activate(event: any) {
  if (!props.disabled) emit('click', event)
}
const painted = ref(false)
</script>
<style>
.lg-button {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  height: var(--lg-control-height);
  margin: 0;
  padding: 0 20px;
  border: 1px solid rgba(60, 60, 67, 0.12);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.68);
  color: #171717;
  font:
    600 14px/1.15 'PingFang SC',
    -apple-system,
    sans-serif;
  cursor: pointer;
  overflow: visible;
  white-space: nowrap;
  user-select: none;
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}
.lg-button[data-glass-tone='dark'] {
  color: #ffffff;
}
.lg-button[data-glass-tone='light'] {
  color: #171717;
}
.lg-button::after {
  border: 0;
}
.lg-button--tinted {
  background: var(--glass-color, #325fde);
  color: #ffffff;
  border-color: transparent;
}
.lg-button--light-tint {
  color: #171717;
  border-color: rgba(0, 0, 0, 0.15);
}
.lg-button--sm {
  padding: 0 16px;
  font-size: 13px;
}
.lg-button--lg {
  padding: 0 24px;
  font-size: 15px;
}
.lg-button--xl {
  padding: 0 32px;
  font-size: 18px;
}
.lg-button--round {
  width: var(--lg-control-height);
  padding: 0 !important;
}
.lg-button__body {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  scale: var(--glass-bend, 1);
}
.lg-button__body svg {
  flex-shrink: 0;
}
.lg-button[disabled] {
  opacity: 0.45;
  cursor: default;
}
.lg-button:focus-visible {
  outline: 2px solid #327cee;
  outline-offset: 3px;
}
</style>
