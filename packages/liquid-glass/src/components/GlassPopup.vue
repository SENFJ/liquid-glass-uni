<template>
  <view ref="root" class="lg-popup" :class="{ 'lg-popup--open': present, 'lg-popup--wide': matchWidth }">
    <view v-if="open" class="lg-popup__outside" aria-hidden="true" @click="close(false)" />
    <slot v-if="hasAnchor()" name="anchor" />
    <template v-else>
      <GlassPopupTrigger ref="trigger">
        <slot name="trigger"><GlassPopupText :text="label" /></slot>
      </GlassPopupTrigger>
    </template>
    <template v-if="present">
      <slot v-if="hasSurface()" name="surface" />
      <GlassPopupContent v-else ref="panel"><slot :close="close" /></GlassPopupContent>
    </template>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { glassWindow, useGlassDismiss, type Measure, type Box } from '../logic/platform'
import { activateWithKey } from '../logic/interaction'

import { computed, provide, nextTick, onBeforeUnmount, ref, useSlots, watch } from 'vue'
import GlassPopupTrigger from './GlassPopupTrigger.vue'
import GlassPopupContent from './GlassPopupContent.vue'
import GlassPopupText from './GlassPopupText.vue'
import { dismissPopup, popupParts } from '../logic/parts'
import { stepFocus, useGlassPopup, type PopupOpening, type PopupFrom } from '../logic/popup'
import { useGlassTempo } from '../logic/tempo'
const p = withDefaults(
  defineProps<{
    label: string
    anchorProvided?: boolean
    surfaceProvided?: boolean
    modelValue?: boolean
    defaultOpen?: boolean
    disabled?: boolean
    role?: 'menu' | 'dialog' | 'listbox'
    opening?: PopupOpening
    from?: PopupFrom
    tempo?: 'quick' | 'default'
    matchWidth?: boolean
    chevron?: boolean
    round?: boolean
    align?: 'start' | 'end' | 'center'
    width?: number
    over?: 'center' | 'edge'
    preferredSide?: 'top' | 'bottom'
  }>(),
  {
    modelValue: undefined,
    anchorProvided: undefined,
    surfaceProvided: undefined,
    role: 'menu',
    opening: 'stretch',
    from: 'top',
    chevron: true,
    align: 'start',
    width: 228,
    preferredSide: 'bottom',
  },
)
// WeChat lists forwarded names in u-s even when the calling page supplied no slot.
const slots = useSlots()
const hasAnchor = () => p.anchorProvided ?? !!slots.anchor
const hasSurface = () => p.surfaceProvided ?? !!slots.surface
const emit = defineEmits<{ 'update:modelValue': [boolean] }>()
const { open, present, pair, closeId, finishClosing } = useGlassPopup(
  () => p.modelValue,
  !!p.defaultOpen,
  (v) => emit('update:modelValue', v),
)
const root = ref(),
  trigger = ref(),
  panel = ref(),
  side = ref<'top' | 'bottom'>(p.preferredSide),
  offset = ref(0)
const pace = useGlassTempo(() => p.tempo)
const panelStyle = computed(() => ({
  width: p.matchWidth ? '100%' : p.width + 'px',
  '--popup-shift': offset.value + 'px',
}))
useGlassDismiss(open, () => close(false))
const readers: Partial<Record<'anchor' | 'surface', Measure>> = {}
let measureVersion = 0
function registerBox(part: 'anchor' | 'surface', read: Measure | undefined) {
  readers[part] = read
  if (open.value && readers.anchor && readers.surface) nextTick(place)
}
provide(dismissPopup, close)
provide(popupParts, {
  measureAnchor: () => readers.anchor?.() ?? Promise.resolve(undefined),
  registerBox,
  state: computed(() => ({
    pair,
    closeId: closeId.value,
    open: open.value,
    label: p.label,
    role: p.role,
    opening: p.opening,
    from: p.from,
    tempo: pace.value,
    matchWidth: !!p.matchWidth,
    chevron: p.round ? false : p.chevron,
    round: !!p.round,
    disabled: !!p.disabled,
    align: p.align,
    over: p.over,
    side: side.value,
    style: panelStyle.value,
  })),
  toggle,
  close,
  triggerKey,
  panelKey,
  settled,
  finishClosing,
})
const element = (r: any): HTMLElement | undefined => r?.$el ?? r
const buttonElement = () => element(trigger.value) ?? document.getElementById(pair + '-trigger')
const panelElement = () => element(panel.value) ?? document.getElementById(pair)
function close(restore = true) {
  open.value = false
  // #ifdef H5
  if (restore) nextTick(() => buttonElement()?.focus())
  // #endif
}
function toggle() {
  if (!p.disabled) {
    if (open.value) close()
    else open.value = true
  }
}
async function place() {
  const version = ++measureVersion
  let anchor: Box | undefined,
    width = 0,
    height = 0
  // #ifdef H5
  const triggerNode = buttonElement(),
    surface = panelElement()
  anchor = triggerNode?.getBoundingClientRect()
  width = surface?.offsetWidth || 0
  height = surface?.offsetHeight || 0
  // #endif
  // #ifndef H5
  const [button, box] = await Promise.all([readers.anchor?.(), readers.surface?.()])
  anchor = button
  width = box?.width || 0
  height = box?.height || 0
  // #endif
  if (!open.value || version !== measureVersion || !anchor || !width || !height) return
  const win = glassWindow(),
    below = win.height - win.bottom - anchor.bottom,
    above = anchor.top - win.top
  side.value =
    p.preferredSide === 'bottom'
      ? below < height + 10 && above > below
        ? 'top'
        : 'bottom'
      : above < height + 10 && below > above
        ? 'bottom'
        : 'top'
  const left =
    p.align === 'end'
      ? anchor.right - width
      : p.align === 'center'
        ? anchor.left + (anchor.width - width) / 2
        : anchor.left
  offset.value =
    Math.min(Math.max(left, win.left + 8), Math.max(win.left + 8, win.width - win.right - width - 8)) -
    left
}
// #ifndef H5
watch(
  open,
  async (v) => {
    uni.offWindowResize?.(place)
    if (v) {
      await nextTick()
      if (open.value) {
        place()
        uni.onWindowResize?.(place)
      }
    }
  },
  { immediate: true },
)
onBeforeUnmount(() => uni.offWindowResize?.(place))
// #endif
function settled(e: AnimationEvent) {
  if (open.value || (e.target as HTMLElement | null)?.id !== pair) return
  const name = e.animationName || (e as AnimationEvent & { detail?: { animationName?: string } }).detail?.animationName
  // Some uni-app targets deliver animationend without the keyframe name.
  if (!name || name.includes('lg-pop-depart')) finishClosing()
}
function outside(e: Event) {
  const host = element(root.value)
  if (host && !host.contains(e.target as Node)) close(false)
}
function escape(e: KeyboardEvent) {
  if (e.key === 'Escape' && !e.defaultPrevented && open.value) {
    e.preventDefault()
    close()
  }
}
function triggerKey(e: KeyboardEvent) {
  if (p.disabled) return
  activateWithKey(e)
  // #ifdef H5
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault()
    open.value = true
    nextTick(() => {
      const rows = panelElement()?.querySelectorAll<HTMLElement>(
        '[data-glass-item]:not([aria-disabled="true"])',
      )
      rows?.[e.key === 'ArrowUp' ? rows.length - 1 : 0]?.focus()
    })
  }
  // #endif
}
function panelKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    close()
    return
  }
  // #ifdef H5
  const el = panelElement()
  if (el) stepFocus(e, el, '[data-glass-item]')
  if (e.key === 'Tab')
    nextTick(() => {
      const host = element(root.value)
      if (!host?.contains(document.activeElement)) close(false)
    })
  // #endif
}
// #ifdef H5
function removeListeners() {
  if (typeof document === 'undefined') return
  document.removeEventListener('pointerdown', outside, true)
  document.removeEventListener('keydown', escape)
  window.removeEventListener('resize', place)
}
watch(
  open,
  async (v) => {
    if (typeof document === 'undefined') return
    removeListeners()
    if (!v) {
      if (panelElement()?.contains(document.activeElement)) buttonElement()?.focus()
      return
    }
    await nextTick()
    if (!open.value) return
    place()
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape)
    window.addEventListener('resize', place)
  },
  { immediate: true },
)
onBeforeUnmount(removeListeners)
// #endif
defineExpose({ open, close })
</script>
<style>
.lg-popup {
  position: relative;
  display: inline-block;
  max-width: 100%;
}
.lg-popup--wide {
  display: block;
  width: 100%;
}
.lg-popup--open {
  z-index: 45;
}
:is(.lg-card, [data-glass-host]):has(.lg-popup--open) {
  z-index: 45;
}
.lg-popup__outside {
  position: fixed;
  inset: 0;
  z-index: 0;
  background: transparent;
}
</style>
