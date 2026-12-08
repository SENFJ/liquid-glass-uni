<template>
  <button
    ref="btnEl"
    type="button"
    class="lg-group__item"
    :class="[
      'lg-group__item--' + size,
      {
        'lg-group__item--picked': selected,
        'lg-group__item--reveal': hasReveal,
        'lg-group__item--icon-only': iconOnly && !hasReveal,
        'lg-group__item--disabled': isDisabled,
      },
    ]"
    :style="itemStyle"
    data-glass-group-item=""
    role="button"
    :aria-label="accessibleLabel"
    :aria-pressed="selected"
    :aria-disabled="isDisabled ? 'true' : undefined"
    :aria-expanded="isPopupTrigger ? popupState?.open : undefined"
    :aria-haspopup="isPopupTrigger ? popupState?.role : undefined"
    :aria-controls="isPopupTrigger ? popupState?.pair : undefined"
    :tabindex="tabindex"
    hover-class="none"
    @keydown="onKeydown"
    @click="onClick"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @focus="onFocus"
    @blur="onBlur"
  >
    <span class="lg-group__item-body">
      <GlassReveal v-if="hasReveal" :word="revealWord" :shown="over" keep>
        <slot>
          <GlassIcon v-if="icon" :name="icon" :size="iconSize" />
        </slot>
      </GlassReveal>
      <slot v-else>
        <GlassIcon v-if="icon" :name="icon" :size="iconSize" />
        <GlassSwap v-if="!iconOnly && label" :text="label" />
      </slot>
    </span>
  </button>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, getCurrentInstance, inject, onBeforeUnmount, ref } from 'vue'
import { activateWithKey } from '../logic/interaction'
import { buttonGroupContext, popupParts } from '../logic/parts'
import GlassIcon from './GlassIcon.vue'
import GlassReveal from './GlassReveal.vue'
import GlassSwap from './GlassSwap.vue'
import type { IconName } from '../render/controls/icons'
// #ifdef H5
import { followGlass } from '../render/layer'
// #endif

const PADS = { sm: 12, md: 14, lg: 18 } as const
const GAPS = { sm: 6, md: 8, lg: 8 } as const
const ICON_SIZES = { sm: 14, md: 16, lg: 18 } as const
/** How long a word revealed by touch stays visible after finger lift (ms). */
const TOUCH_HOLD = 1200

const p = withDefaults(
  defineProps<{
    label?: string
    icon?: IconName
    iconOnly?: boolean
    /** Reveal word beside icon on hover/focus. Accepts boolean (uses `label`) or custom string. */
    reveal?: boolean | string
    /** Keep the revealed word open (`--glass-open: 1`). Alternatively set `--glass-open: 1` via CSS breakpoints. */
    open?: boolean
    /** When inside a GlassMenu / GlassDropdownMenu anchor group, mark this item as the popup trigger. */
    popupTrigger?: boolean
    selected?: boolean
    tabindex?: number
    disabled?: boolean
  }>(),
  { selected: undefined, popupTrigger: undefined, tabindex: 0 },
)

const emit = defineEmits<{ click: [any]; focus: [] }>()

const instance = getCurrentInstance()
const groupCtx = inject(buttonGroupContext, undefined)
const popup = inject(popupParts, undefined)
const popupState = popup?.state
const size = computed(() => groupCtx?.size.value ?? 'md')
const iconSize = computed(() => ICON_SIZES[size.value])
const isDisabled = computed(() => Boolean(p.disabled || groupCtx?.disabled?.value))

const hasClickListener = computed(() => Boolean(instance?.vnode.props?.onClick))
const isPopupTrigger = computed(
  () => Boolean(popup && (p.popupTrigger === true || (p.popupTrigger !== false && !hasClickListener.value))),
)

const hasReveal = computed(() => Boolean(p.reveal))
const revealWord = computed(() => (typeof p.reveal === 'string' ? p.reveal : p.label || ''))
const accessibleLabel = computed(() => p.label || (hasReveal.value ? revealWord.value : undefined))

const btnEl = ref<any>(null)
const over = ref(false)
let closeTimer: ReturnType<typeof setTimeout> | undefined

function turn(next: boolean, after = 0) {
  clearTimeout(closeTimer)
  const go = () => {
    if (over.value === next) return
    over.value = next
    // #ifdef H5
    const el = (btnEl.value?.$el ?? btnEl.value) as HTMLElement | null
    const scope = el?.closest('[role="toolbar"]') ?? el?.closest('[data-glass-host]') ?? el
    if (scope) followGlass(scope)
    // #endif
  }
  if (after > 0) closeTimer = setTimeout(go, after)
  else go()
}

function onPointerEnter() {
  if (hasReveal.value && !isDisabled.value) turn(true)
}

function onPointerLeave(e: PointerEvent) {
  if (hasReveal.value) {
    turn(false, e.pointerType === 'touch' ? TOUCH_HOLD : 0)
  }
}

function onFocus(e: FocusEvent) {
  emit('focus')
  if (hasReveal.value && !isDisabled.value) {
    const target = e.currentTarget as HTMLElement | null
    if (!target?.matches || target.matches(':focus-visible')) {
      turn(true)
    }
  }
}

function onBlur() {
  if (hasReveal.value) turn(false)
}

function onClick(e: any) {
  if (isDisabled.value) return
  if (isPopupTrigger.value) {
    popup?.toggle()
  }
  emit('click', e)
}

function onKeydown(e: KeyboardEvent) {
  if (isDisabled.value) {
    if (e.key === 'Enter' || e.key === ' ') e.preventDefault()
    return
  }
  if (isPopupTrigger.value) {
    popup?.triggerKey(e)
    return
  }
  activateWithKey(e)
}

const itemStyle = computed(() => {
  if (!hasReveal.value) return undefined
  const pad = PADS[size.value]
  const gap = GAPS[size.value]
  return {
    '--glass-gap': `${gap}px`,
    ...(p.open ? { '--glass-open': '1' } : {}),
    paddingInline: `calc(${pad}px * max(var(--glass-open, 0), ${over.value ? 1 : 0}))`,
  }
})

onBeforeUnmount(() => clearTimeout(closeTimer))
</script>

<style>
.lg-group__item {
  position: relative;
  z-index: 1;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    'SF Pro Text',
    sans-serif;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  outline: none;
  user-select: none;
  transition: background-color 0.16s ease;
}

.lg-group__item::after {
  border: 0;
}

.lg-group__item--sm {
  height: 28px;
  min-width: 28px;
  padding: 0 12px;
  font-size: 13px;
}

.lg-group__item--md {
  height: 32px;
  min-width: 32px;
  padding: 0 14px;
  font-size: 14px;
}

.lg-group__item--lg {
  height: 40px;
  min-width: 40px;
  padding: 0 18px;
  font-size: 15px;
}

.lg-group__item--icon-only {
  padding-left: 0;
  padding-right: 0;
}

.lg-group__item--reveal {
  transition:
    padding 0.32s cubic-bezier(0.4, 0, 0.6, 1),
    background-color 0.16s ease;
}

.lg-group__item-body {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  scale: var(--glass-bend, 1);
}

.lg-group__item--md .lg-group__item-body,
.lg-group__item--lg .lg-group__item-body {
  gap: 8px;
}

/* No flat hover fill — the shared glass lens swells for the whole group; subtle soft pill only for explicit selected state */
.lg-group__item--picked {
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.lg-group__item:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: -2px;
}

.lg-group__item[disabled],
.lg-group__item[aria-disabled='true'] {
  pointer-events: none;
  opacity: 0.4;
}

@media (prefers-reduced-motion: reduce) {
  .lg-group__item--reveal {
    transition: none;
  }
}
</style>
