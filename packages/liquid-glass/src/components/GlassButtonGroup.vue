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

  <!-- Single shared liquid glass lens body -->
  <view
    v-else
    class="lg-group"
    :class="[
      'lg-group--' + orientation,
      'lg-group--' + size,
      'lg-group--' + material,
      {
        'lg-group--colored': material === 'tinted' && !!color,
        'lg-group--disabled': disabled,
        'lg-wx-painted': painted,
      },
    ]"
    :style="groupStyle"
    data-glass-host=""
    :data-glass-tempo="pace"
    :role="isNested ? 'group' : 'toolbar'"
    :aria-label="label"
    :aria-disabled="disabled || undefined"
    @keydown="moveFocus"
  >
    <GlassLayer
      @drawn="painted = $event"
      :config="{
        material,
        tint,
        color: material === 'tinted' ? color || '#ffffff' : undefined,
        swell: !disabled,
        pull: false,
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
        :selected="selectable ? picked === item.value : undefined"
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

import { computed, inject, provide, ref, useSlots, type VNode } from 'vue'
import GlassLayer from './GlassLayer.vue'
import GlassButtonGroupItem from './GlassButtonGroupItem.vue'
import type { IconName } from '../render/controls/icons'
import type { GlassOptics } from '../render/layer'
import { useValue } from '../logic/model'
import { useGlassTempo } from '../logic/tempo'
import { buttonGroupContext, type ButtonGroupSize } from '../logic/parts'

/** Vertical groups are several items tall: tame shadow depth to match a single row. */
const STACKED_OPTICS: GlassOptics = { shadowOffset: 0.35, shadowSoftness: 0.35 }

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
    loop?: boolean
    tempo?: 'quick' | 'default'
  }>(),
  {
    items: () => [],
    orientation: 'horizontal',
    size: 'md',
    material: 'tinted',
    defaultValue: '',
    selectable: true,
    loop: true,
  },
)

const emit = defineEmits<{ 'update:modelValue': [string]; action: [string] }>()

const parentCtx = inject(buttonGroupContext, undefined)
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
  }
  return false
}

const hasNestedGroups = computed(() => {
  if (p.items.length > 0) return false
  return containsButtonGroup(slots.default?.())
})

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

provide(buttonGroupContext, {
  size: computed(() => p.size),
  vertical: computed(() => p.orientation === 'vertical'),
  nested: true,
})

function choose(item: Item, i: number) {
  if (p.disabled || item.disabled) return
  focusIndex.value = i
  if (p.selectable) picked.value = item.value
  emit('action', item.value)
}

function moveFocus(e: KeyboardEvent) {
  if (isNested) return
  const step = p.orientation === 'horizontal' ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown']
  if (![...step, 'Home', 'End'].includes(e.key)) return
  const buttons = Array.from(
    (e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('[data-glass-group-item]'),
  )
  const enabled = buttons.filter((b) => !b.hasAttribute('disabled'))
  if (!enabled.length) return
  e.preventDefault()
  const index = enabled.indexOf(document.activeElement as HTMLElement)
  let next: number
  if (e.key === 'Home') {
    next = 0
  } else if (e.key === 'End') {
    next = enabled.length - 1
  } else {
    const delta = e.key === step[0] ? -1 : 1
    const raw = (index < 0 ? 0 : index) + delta
    next = p.loop ? (raw + enabled.length) % enabled.length : Math.min(enabled.length - 1, Math.max(0, raw))
  }
  focusIndex.value = buttons.indexOf(enabled[next])
  enabled[next].focus()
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

.lg-group[data-glass-tone='dark'] {
  color: #ffffff;
}

.lg-group[data-glass-tone='light'] {
  color: #171717;
}

.lg-group--disabled {
  opacity: 0.5;
}
</style>
