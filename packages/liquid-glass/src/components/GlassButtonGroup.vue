<template>
  <!-- Nested container mode: spaces inner GlassButtonGroups apart under one shared toolbar -->
  <view
    v-if="hasNestedGroups"
    class="lg-group-stack"
    :class="'lg-group-stack--' + orientation"
    :role="isNested ? 'group' : 'toolbar'"
    :aria-label="label"
    :aria-disabled="disabled || undefined"
    :data-glass-tempo="pace"
    @keydown="moveFocus"
  >
    <slot />
  </view>

  <!-- Single shared liquid glass lens body (or popup anchor when wrapped in GlassMenu / GlassDropdownMenu) -->
  <view
    v-else
    :id="popupState ? popupState.pair + '-trigger' : undefined"
    class="lg-group"
    :class="[
      'lg-group--' + orientation,
      'lg-group--' + size,
      'lg-group--' + material,
      {
        'lg-group--colored': material === 'tinted' && !!color,
        'lg-group--light-tint': material === 'tinted' && isLightTinted,
        'lg-group--disabled': disabled,
        'lg-wx-painted': painted,
      },
    ]"
    :style="groupStyle"
    data-glass-host=""
    :data-glass-tempo="pace"
    :data-glass-fill="popupState && material === 'tinted' ? '' : undefined"
    :role="isNested ? 'group' : 'toolbar'"
    :aria-label="label"
    :aria-disabled="disabled || undefined"
    @keydown="moveFocus"
  >
    <GlassPopupAnchor
      v-if="popupState"
      @drawn="painted = $event"
      :pair="popupState.pair"
      :opening="popupState.opening"
      :from="popupState.from"
      :tempo="popupState.tempo"
      :match-width="popupState.matchWidth"
    />
    <GlassLayer
      v-else
      @drawn="painted = $event"
      :config="{
        material,
        tint,
        color: material === 'tinted' ? color || '#ffffff' : undefined,
        swell: !disabled,
        pull: pull && !disabled,
        disabled,
        optics: orientation === 'vertical' ? STACKED_OPTICS : undefined,
      }"
    />
    <slot>
      <GlassButtonGroupItem
        v-for="(item, i) in items"
        :key="item.value"
        :label="item.label"
        :icon="item.icon"
        :icon-only="iconOnly"
        :reveal="item.reveal"
        :selected="isSelectable ? picked === item.value : undefined"
        :disabled="disabled || item.disabled"
        :tabindex="focusIndex === i ? 0 : -1"
        @focus="focusIndex = i"
        @click="choose(item, i)"
      />
    </slot>
  </view>
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ name: 'GlassButtonGroup', options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
// #ifndef MP-WEIXIN
defineOptions({ name: 'GlassButtonGroup' })
// #endif

import { computed, inject, onBeforeUnmount, onMounted, provide, ref, useSlots, type VNode } from 'vue'
import GlassLayer from './GlassLayer.vue'
import GlassPopupAnchor from './GlassPopupAnchor.vue'
import GlassButtonGroupItem from './GlassButtonGroupItem.vue'
import type { IconName } from '../render/controls/icons'
import type { GlassOptics } from '../render/layer'
import { useValue } from '../logic/model'
import { useGlassTempo } from '../logic/tempo'
import { useMeasure } from '../logic/platform'
import { buttonGroupContext, popupParts, type ButtonGroupSize } from '../logic/parts'

/** Vertical groups are several items tall: tame shadow depth to match a single row. */
const STACKED_OPTICS: GlassOptics = { shadowOffset: 0.35, shadowSoftness: 0.35 }

function isLightHex(hex?: string): boolean {
  if (!hex) return true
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

type Item = {
  value: string
  label: string
  icon?: IconName
  reveal?: boolean | string
  disabled?: boolean
}

const p = withDefaults(
  defineProps<{
    items?: Item[]
    label?: string
    modelValue?: string
    defaultValue?: string
    selectable?: boolean
    orientation?: 'horizontal' | 'vertical'
    size?: ButtonGroupSize
    material?: 'tinted' | 'clear'
    tint?: number
    color?: string
    iconOnly?: boolean
    disabled?: boolean
    pull?: boolean
    loop?: boolean
    tempo?: 'quick' | 'default'
  }>(),
  {
    items: () => [],
    orientation: 'horizontal',
    size: 'md',
    material: 'tinted',
    defaultValue: '',
    selectable: undefined,
    pull: true,
    loop: true,
  },
)

const emit = defineEmits<{ 'update:modelValue': [string]; action: [string] }>()

const parentCtx = inject(buttonGroupContext, undefined)
const popup = inject(popupParts, undefined)
const popupState = popup?.state
const isNested = !!parentCtx
const pace = useGlassTempo(() => p.tempo)
const slots = useSlots()

function containsButtonGroup(nodes: VNode[] | undefined): boolean {
  if (!nodes) return false
  for (const node of nodes) {
    const type = node.type as { name?: string; __name?: string } | undefined
    if (type && (type.name === 'GlassButtonGroup' || type.__name === 'GlassButtonGroup')) {
      return true
    }
    if (Array.isArray(node.children) && containsButtonGroup(node.children as VNode[])) {
      return true
    }
    if (node.children && typeof node.children === 'object' && !Array.isArray(node.children)) {
      const slotMap = node.children as Record<string, unknown>
      for (const fn of Object.values(slotMap)) {
        if (typeof fn === 'function') {
          try {
            if (containsButtonGroup((fn as () => VNode[])())) return true
          } catch {
            /* ignore scoped slots requiring args */
          }
        }
      }
    }
  }
  return false
}

const hasNestedGroups = computed(() => {
  if (p.items.length > 0) return false
  return containsButtonGroup(slots.default?.())
})

const isLightTinted = computed(() => p.material === 'tinted' && isLightHex(p.color))
const isSelectable = computed(() => p.selectable ?? p.modelValue !== undefined)

const groupStyle = computed(() => {
  if (p.material === 'tinted' && p.color) {
    return { '--glass-color': p.color }
  }
  return undefined
})

const picked = useValue(
  () => p.modelValue,
  p.defaultValue,
  (v) => emit('update:modelValue', v),
)

const focusIndex = ref(
  Math.max(
    0,
    p.items.findIndex((x) => !x.disabled && (x.value === picked.value || !picked.value)),
  ),
)

const painted = ref(false)

// Register this GlassButtonGroup as the popup anchor when wrapped inside GlassMenu / GlassDropdownMenu
const measureAnchor = useMeasure(() => (popupState ? '#' + popupState.value.pair + '-trigger' : ''))
onMounted(() => {
  if (popup && !hasNestedGroups.value) {
    popup.registerBox('anchor', measureAnchor)
  }
})
onBeforeUnmount(() => {
  if (popup && !hasNestedGroups.value) {
    popup.registerBox('anchor', undefined)
  }
})

provide(buttonGroupContext, {
  size: computed(() => p.size),
  vertical: computed(() => p.orientation === 'vertical'),
  disabled: computed(() => Boolean(p.disabled || parentCtx?.disabled?.value)),
  nested: true,
})

function choose(item: Item, i: number) {
  if (p.disabled || item.disabled) return
  focusIndex.value = i
  if (isSelectable.value) picked.value = item.value
  emit('action', item.value)
}

function moveFocus(e: KeyboardEvent) {
  if (isNested) return
  const step = p.orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
  if (![...step, 'Home', 'End'].includes(e.key)) return
  const buttons = Array.from(
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-glass-group-item]'),
  )
  // Match upstream toolbar accessibility: disabled items stay reachable via arrow keys
  // (using aria-disabled) so the group keeps its tab stop and screen readers discover them.
  const reachable = buttons.filter((b) => !b.hasAttribute('disabled'))
  if (!reachable.length) return
  e.preventDefault()
  const index = reachable.indexOf(document.activeElement as HTMLElement)
  let next: number
  if (e.key === 'Home') {
    next = 0
  } else if (e.key === 'End') {
    next = reachable.length - 1
  } else {
    const delta = e.key === step[0] ? -1 : 1
    const raw = (index < 0 ? 0 : index) + delta
    next = p.loop ? (raw + reachable.length) % reachable.length : Math.min(reachable.length - 1, Math.max(0, raw))
  }
  focusIndex.value = buttons.indexOf(reachable[next])
  reachable[next].focus()
}
</script>

<style>
.lg-group-stack {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  max-width: 100%;
}

.lg-group-stack--vertical {
  flex-direction: column;
  align-items: stretch;
}

.lg-group {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  box-sizing: border-box;
  max-width: 100%;
  border-radius: 999px;
  padding: 4px;
  font-weight: 600;
  white-space: nowrap;
  user-select: none;
  color: #171717;
}

.lg-group--sm {
  padding: 2px;
}

.lg-group--md,
.lg-group--lg {
  padding: 4px;
}

.lg-group--vertical {
  flex-direction: column;
  align-items: stretch;
}

.lg-group--vertical.lg-group--sm {
  border-radius: 16px;
}

.lg-group--vertical.lg-group--md {
  border-radius: 20px;
}

.lg-group--vertical.lg-group--lg {
  border-radius: 24px;
}

/* Tinted glass defaults to crisp white (in light and dark) unless custom color is supplied */
.lg-group--tinted {
  background: #ffffff;
  color: #171717;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.lg-group--tinted.lg-group--colored {
  background: var(--glass-color);
  color: #ffffff;
}

.lg-group--tinted.lg-group--light-tint {
  color: #171717;
}

/* Clear glass fallback until WebGL2 draws */
.lg-group--clear {
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  color: #171717;
}

.dark .lg-group--clear,
[data-theme='dark'] .lg-group--clear {
  border-color: rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}

.lg-group[data-glass-ready] {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.lg-group--clear[data-glass-tone='dark'] {
  color: #ffffff;
}

.lg-group--clear[data-glass-tone='light'] {
  color: #171717;
}

.lg-group--disabled {
  opacity: 0.5;
}
</style>
