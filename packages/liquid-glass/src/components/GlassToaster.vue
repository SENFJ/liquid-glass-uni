<template>
  <!-- #ifdef H5 -->
  <Teleport to="body" :disabled="!mounted">
    <!-- #endif -->
    <view
      v-if="visibleEntries.length > 0 || keptHeader"
      ref="viewport"
      class="lg-toaster"
      :class="['lg-toaster--' + side, 'lg-toaster--' + align, { 'lg-toaster--expanded': open }]"
      :style="regionStyle"
      data-glass-skip=""
      :data-listed="open ? '' : undefined"
      :aria-label="labelText"
      aria-live="polite"
      @pointerdown="onPointerDown"
      @click="onRegionClick"
      @mouseenter="onEnter"
      @mouseleave="onLeave"
      @focusin="onFocusIn"
      @focusout="onFocusOut"
    >
      <!-- Notification-center header: 4-layer edgeless backdrop frost + morphing GlassButtons -->
      <view
        v-if="totalCount > 1 || keptHeader"
        ref="headEl"
        class="lg-toaster__head"
        :class="['lg-toaster__head--' + side, { 'lg-toaster__head--shown': showHead }]"
        :style="headStyle"
        :inert="!showHead"
      >
        <span class="lg-toaster__haze" aria-hidden="true" :style="hazeBoxStyle">
          <span
            v-for="(layer, idx) in haze"
            :key="idx"
            class="lg-toaster__haze-layer"
            :class="{ 'lg-toaster__haze-layer--shown': showHead }"
            :style="layer"
          />
        </span>

        <view
          class="lg-toaster__head-row lg-toaster__bar"
          :class="{ 'lg-toaster__head-row--shown': showHead }"
        >
          <text class="lg-toaster__title">{{ title || '' }}</text>

          <view class="lg-toaster__head-actions">
            <GlassButton
              v-if="!expanded || !!labels?.less"
              size="sm"
              :tint="1"
              :pull="false"
              :aria-label="lessText"
              class="lg-toaster__head-btn"
              :class="{ 'lg-toaster__head-btn--compact': clearing }"
              @click.stop="foldStack"
            >
              <GlassReveal :word="lessText" :shown="!clearing">
                <svg
                  class="lg-toaster__head-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path :d="side === 'top' ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'" />
                </svg>
              </GlassReveal>
            </GlassButton>

            <GlassButton
              size="sm"
              :tint="1"
              :pull="false"
              :aria-label="clearText"
              class="lg-toaster__head-btn"
              :class="{ 'lg-toaster__head-btn--compact': !clearing }"
              @click.stop="clearAll"
              @pointerenter="setClearing(true)"
              @pointerleave="setClearing(false)"
              @focusin="onClearFocus"
              @focusout="setClearing(false)"
            >
              <GlassReveal :word="clearText" :shown="clearing">
                <svg
                  class="lg-toaster__head-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </GlassReveal>
            </GlassButton>
          </view>
        </view>
      </view>

      <!-- Stacked / Expanded toast slots -->
      <view
        v-for="entry in visibleEntries"
        :key="entry.item.id"
        class="lg-toaster__slot"
        :class="[
          'lg-toaster__slot--' + side,
          {
            'lg-toaster__slot--front': entry.front,
            'lg-toaster__slot--ending': !!entry.item.leaving,
          },
        ]"
        :style="entry.slotStyle"
      >
        <slot :item="entry.item" :api="api" :front="entry.front">
          <GlassToast
            :item="entry.item"
            :api="api"
            :front="entry.front"
            :tint="tint"
            :blur="blur"
            :optics="mergedOptics"
          />
        </slot>
      </view>
    </view>
    <!-- #ifdef H5 -->
  </Teleport>
  <!-- #endif -->
</template>

<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import GlassButton from './GlassButton.vue'
import GlassReveal from './GlassReveal.vue'
import GlassToast from './GlassToast.vue'
import { registerToastStand, toast, type GlassToastItem, type GlassToasterApi } from '../logic/toast'
import { toastRegionContext } from '../logic/parts'
import { useGlassLocale } from '../logic/locale'
import type { GlassOptics } from '../render/layer'
// #ifdef H5
import { followGlass } from '../render/layer'
// #endif

const TOAST_TINT = 0.6
const TOAST_BLUR = 10.25
const GAP = 10
const ROW = 44
const HEAD = ROW + 10
const HAZE = { x: 40, top: 50, bottom: 40, rampX: 143, rampTop: 120, rampBottom: 0, layers: 4, peak: 2 }

const BASE_OPTICS: GlassOptics = {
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
const DARK_OPTICS = { tintColor: '#000000', borderColor: '#ffffff', borderAlpha: 0.79 }

function computeHazeLayers(blur: number, cut: { left: number; right: number }) {
  const n = Math.max(1, Math.round(HAZE.layers))
  const squares = (n * (n + 1) * (2 * n + 1)) / 6
  const most = Math.max(0, blur * HAZE.peak)
  return Array.from({ length: n }, (_, i) => {
    const at = (length: number, step: number, less = 0) =>
      `${((Math.max(0, length) * step) / n - less).toFixed(1)}px`
    const across = `linear-gradient(to right, transparent ${at(HAZE.rampX, i, cut.left)}, #000 ${at(HAZE.rampX, i + 1, cut.left)}, #000 calc(100% - ${at(HAZE.rampX, i + 1, cut.right)}), transparent calc(100% - ${at(HAZE.rampX, i, cut.right)}))`
    const down = `linear-gradient(to bottom, transparent ${at(HAZE.rampTop, i)}, #000 ${at(HAZE.rampTop, i + 1)}, #000 calc(100% - ${at(HAZE.rampBottom, i + 1)}), transparent calc(100% - ${at(HAZE.rampBottom, i)}))`
    const blurVal = `blur(${((most * (i + 1)) / Math.sqrt(squares)).toFixed(2)}px)`
    const mask = `${across}, ${down}`
    return {
      backdropFilter: blurVal,
      WebkitBackdropFilter: blurVal,
      maskImage: mask,
      WebkitMaskImage: mask,
      maskComposite: 'intersect',
      WebkitMaskComposite: 'source-in',
    }
  })
}

const p = withDefaults(
  defineProps<{
    toaster?: GlassToasterApi
    side?: 'top' | 'bottom'
    align?: 'start' | 'center' | 'end'
    expanded?: boolean
    maxVisible?: number
    offset?: number
    label?: string
    title?: string
    labels?: { less?: string; clear?: string }
    tint?: number
    blur?: number
    optics?: GlassOptics
    gather?: boolean
  }>(),
  {
    side: 'top',
    align: 'end',
    maxVisible: 3,
    offset: 16,
    tint: TOAST_TINT,
    blur: TOAST_BLUR,
    gather: true,
  },
)

const locale = useGlassLocale()
const labelText = computed(() => p.label ?? locale.value.toasterLabel)
const lessText = computed(() => p.labels?.less ?? locale.value.toastLess)
const clearText = computed(() => p.labels?.clear ?? locale.value.toastClear)
const api = computed(() => p.toaster ?? toast)

const mergedOptics = computed<GlassOptics>(() => ({
  ...BASE_OPTICS,
  ...p.optics,
  dark: {
    ...DARK_OPTICS,
    ...(p.optics?.borderColor ? { borderColor: p.optics.borderColor } : null),
    ...(p.optics?.borderAlpha !== undefined ? { borderAlpha: p.optics.borderAlpha } : null),
    ...p.optics?.dark,
  },
}))

const viewport = ref<any>(null)
const headEl = ref<any>(null)
const mounted = ref(false)
const listed = ref(false)
const clearing = ref(false)
const keptHeader = ref(false)
const cut = ref({ left: 0, right: 0 })

const heights = reactive<Record<string, number>>({})
const frozen = new Map<
  string,
  { index: number; offset: number; height: number; count: number; stack: number }
>()
const held = ref({ stack: 0, count: 1 })

const maxCount = computed(() => Math.max(1, p.maxVisible))

const activeItems = computed(() => api.value.items.value.slice(0, maxCount.value))
const activeCount = computed(() => activeItems.value.length)

const renderedItems = computed<GlassToastItem[]>(() => {
  const all = api.value.rendered.value
  const activeIds = new Set(activeItems.value.map((x) => x.id))
  return all.filter((x) => activeIds.has(x.id) || !!x.leaving)
})

const totalCount = computed(() => renderedItems.value.length)
const open = computed(() => p.expanded || (listed.value && totalCount.value > 1))
const hasHeadSpace = computed(() => open.value && totalCount.value > 1)
const showHead = computed(() => hasHeadSpace.value && activeCount.value > 1)

const frontHeight = computed(() => {
  const first = activeItems.value[0] ?? renderedItems.value[0]
  return (first ? heights[first.id] : 0) || 60
})

const stackHeight = computed(() => {
  let sum = 0
  for (const item of activeItems.value) {
    sum += heights[item.id] || 60
  }
  return sum
})

watch(
  [activeCount, stackHeight],
  ([cnt, st]) => {
    if (cnt > 1 && st > 0) {
      held.value = { stack: st, count: cnt }
    }
  },
  { immediate: true },
)

const visibleEntries = computed(() => {
  const active = activeItems.value
  const indexMap = new Map<string, number>()
  const offsetMap = new Map<string, number>()
  let acc = 0
  active.forEach((item, idx) => {
    indexMap.set(item.id, idx)
    offsetMap.set(item.id, acc)
    acc += heights[item.id] || 60
  })

  const activeTotal = Math.max(1, active.length)
  const stHeight = stackHeight.value

  return renderedItems.value.map((item) => {
    let idx: number
    let offset: number
    let height: number
    let count: number
    let stack: number

    if (item.leaving && frozen.has(item.id)) {
      const snap = frozen.get(item.id)!
      idx = snap.index
      offset = snap.offset
      height = snap.height
      count = snap.count
      stack = snap.stack
    } else {
      idx = indexMap.get(item.id) ?? 0
      offset = offsetMap.get(item.id) ?? 0
      height = heights[item.id] || 60
      count = activeTotal
      stack = stHeight
      frozen.set(item.id, { index: idx, offset, height, count, stack })
    }

    const front = idx === 0 && !item.leaving
    return {
      item,
      front,
      slotStyle: {
        '--toast-index': String(idx),
        '--toast-offset': `${offset}px`,
        '--toast-height': `${height}px`,
        '--toast-count': String(count),
        '--toast-stack-height': `${stack}px`,
        zIndex: String(100 - idx),
      },
    }
  })
})

watch(totalCount, (cnt) => {
  if (cnt < 2) listed.value = false
})

let keepTimer: ReturnType<typeof setTimeout> | null = null
watch(
  totalCount,
  (cnt) => {
    if (keepTimer) clearTimeout(keepTimer)
    if (cnt > 1) {
      keptHeader.value = true
      return
    }
    keepTimer = setTimeout(() => {
      keptHeader.value = false
    }, 320)
  },
  { immediate: true },
)

watch(showHead, (shown) => {
  if (!shown) clearing.value = false
})

function getRegionEl(): HTMLElement | null {
  if (!viewport.value) return null
  return (viewport.value.$el ?? viewport.value) as HTMLElement
}

function notifyMove() {
  // #ifdef H5
  const el = getRegionEl()
  if (el) followGlass(el)
  // #endif
}

function reportHeight(id: string, h: number) {
  if (heights[id] !== h) {
    heights[id] = h
  }
}

watch(open, () => {
  notifyMove()
})

function setClearing(next: boolean) {
  clearing.value = next
  notifyMove()
}

function onClearFocus(e: FocusEvent) {
  const target = e.target as HTMLElement | null
  if (target?.matches?.(':focus-visible')) setClearing(true)
}

function foldStack() {
  listed.value = false
  notifyMove()
}

function clearAll() {
  api.value.dismiss()
  notifyMove()
}

const downPos = ref({ x: 0, y: 0 })
function onPointerDown(e: PointerEvent) {
  downPos.value = { x: e.clientX, y: e.clientY }
}

function onRegionClick(e: MouseEvent) {
  if (open.value || totalCount.value < 2) return
  if ((e.target as Element | null)?.closest('button, a, input, textarea, select')) return
  if (Math.hypot(e.clientX - downPos.value.x, e.clientY - downPos.value.y) > 6) return
  listed.value = true
  notifyMove()
}

function onEnter() {
  api.value.pauseAll()
}

function onLeave() {
  api.value.resumeAll()
}

function onFocusIn(e: FocusEvent) {
  api.value.pauseAll()
  const target = e.target as HTMLElement | null
  if (!open.value && totalCount.value > 1 && target?.matches?.(':focus-visible')) {
    listed.value = true
    notifyMove()
  }
}

function onFocusOut(e: FocusEvent) {
  const region = getRegionEl()
  const next = e.relatedTarget as Node | null
  if (region && next && region.contains(next)) return
  api.value.resumeAll()
}

const haze = computed(() => computeHazeLayers(p.blur, cut.value))
const hazeBoxStyle = computed(() => ({
  top: `${-HAZE.top}px`,
  bottom: `${-HAZE.bottom}px`,
  left: `${cut.value.left - HAZE.x}px`,
  right: `${cut.value.right - HAZE.x}px`,
}))

const headStyle = computed<Record<string, string> | undefined>(() => {
  if (p.side !== 'bottom') return undefined
  const lift = showHead.value
    ? `calc(-1 * (${stackHeight.value}px + (${Math.max(1, activeCount.value)} - 1) * ${GAP}px + ${HEAD - ROW}px))`
    : `${-(held.value.stack + (held.value.count - 1) * GAP + HEAD - ROW)}px`
  return {
    translate: `0 calc(${lift} + ${showHead.value ? 0 : 8}px)`,
  }
})

const regionStyle = computed<Record<string, string | number>>(() => {
  const edge = `${Math.max(0, p.offset)}px`
  const openNum = open.value ? 1 : 0
  const headPx = hasHeadSpace.value ? HEAD : 0
  const expandedHeight = stackHeight.value + Math.max(0, activeCount.value - 1) * GAP + headPx
  return {
    '--lg-offset': edge,
    '--toast-front-height': `${frontHeight.value}px`,
    '--toast-stack-height': `${stackHeight.value}px`,
    '--toast-count': String(Math.max(1, activeCount.value)),
    '--glass-toast-gap': `${GAP}px`,
    '--glass-toast-open': String(openNum),
    '--glass-toast-head': `${headPx}px`,
    '--glass-toast-behind': open.value ? 'visible' : 'hidden',
    '--glass-toast-tint-alpha': String(Math.min(1, Math.max(0, p.tint))),
    '--glass-toast-blur': `${Math.max(0, p.blur)}px`,
    height: `${open.value ? expandedHeight : frontHeight.value}px`,
  }
})

// #ifdef H5
function measureCut() {
  const el = headEl.value?.$el ?? headEl.value
  if (!el || typeof el.getBoundingClientRect !== 'function') return
  const box = el.getBoundingClientRect()
  const reach = Math.max(0, HAZE.x)
  const left = Math.max(0, Math.ceil(reach - box.left))
  const right = Math.max(0, Math.ceil(reach - (document.documentElement.clientWidth - box.right)))
  if (cut.value.left !== left || cut.value.right !== right) {
    cut.value = { left, right }
  }
}

let stopStand: (() => void) | null = null

function bindStand() {
  stopStand?.()
  stopStand = registerToastStand(api.value, `${p.side} ${p.align}`)
}

watch([api, () => p.side, () => p.align], bindStand, { immediate: true })

onMounted(() => {
  mounted.value = true
  measureCut()
  window.addEventListener('resize', measureCut)
})

watch(keptHeader, (v) => {
  if (v) requestAnimationFrame(measureCut)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', measureCut)
  stopStand?.()
  if (keepTimer) clearTimeout(keepTimer)
})
// #endif

provide(toastRegionContext, {
  api,
  tint: computed(() => p.tint),
  blur: computed(() => p.blur),
  optics: mergedOptics,
  side: computed(() => p.side),
  gather: computed(() => p.gather),
  open,
  isFront: (id: string) => activeItems.value[0]?.id === id,
  notifyMove,
  reportHeight,
  getRegionEl,
})
</script>

<style>
.lg-toaster {
  position: fixed;
  z-index: 2147483001;
  width: min(22.5rem, calc(100vw - 2rem));
  contain: layout;
  overflow: visible;
  pointer-events: none;
  -webkit-tap-highlight-color: transparent;
}

.lg-toaster--top {
  top: calc(var(--status-bar-height, 0px) + env(safe-area-inset-top, 0px) + var(--lg-offset, 16px));
}

.lg-toaster--bottom {
  bottom: calc(var(--keyboard-inset, 0px) + env(safe-area-inset-bottom, 0px) + var(--lg-offset, 16px));
}

.lg-toaster--start {
  left: calc(env(safe-area-inset-left, 0px) + var(--lg-offset, 16px));
}

.lg-toaster--end {
  right: calc(env(safe-area-inset-right, 0px) + var(--lg-offset, 16px));
}

.lg-toaster--center {
  left: 50%;
  translate: -50% 0;
}

/* ── Stacked / Expanded Toast Slot Placement ─────────────────────────────── */

.lg-toaster__slot {
  position: absolute;
  left: 0;
  right: 0;
  pointer-events: auto;
  transform-origin: center bottom;
  height: calc(
    var(--glass-toast-open, 0) * var(--toast-height, 60px) + (1 - var(--glass-toast-open, 0)) *
      var(--toast-front-height, 60px)
  );
  scale: calc(1 - (1 - var(--glass-toast-open, 0)) * var(--toast-index, 0) * 0.05);
  translate: 0 var(--y, 0px);
  transition:
    translate 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    scale 0.45s cubic-bezier(0.22, 1, 0.36, 1),
    height 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

.lg-toaster__slot--front {
  height: var(--toast-height, 60px);
}

.lg-toaster__slot--ending {
  pointer-events: none;
}

.lg-toaster__slot--top {
  top: 0;
  --y: calc(
    var(--glass-toast-open, 0) *
      (
        var(--toast-offset, 0px) + var(--toast-index, 0) * var(--glass-toast-gap, 10px) +
          var(--glass-toast-head, 0px)
      ) +
      (1 - var(--glass-toast-open, 0)) * var(--toast-index, 0) * 10px
  );
}

.lg-toaster__slot--bottom {
  bottom: 0;
  --after: max(0, var(--toast-count, 1) - 1 - var(--toast-index, 0));
  --y: calc(
    -1 *
      (
        var(--glass-toast-open, 0) *
          (
            var(--toast-stack-height, 60px) - var(--toast-offset, 0px) - var(--toast-height, 60px) +
              var(--after) * var(--glass-toast-gap, 10px)
          ) +
          (1 - var(--glass-toast-open, 0)) * var(--after) * 10px
      )
  );
}

/* ── Notification-Center Frosted Header (ToastHead) ──────────────────────── */

.lg-toaster__head {
  position: absolute;
  left: 0;
  right: 0;
  height: 44px;
  pointer-events: none;
  transition: translate 0.3s ease-out;
}

.lg-toaster__head--top {
  top: 0;
  translate: 0 8px;
}

.lg-toaster__head--top.lg-toaster__head--shown {
  translate: 0 0;
}

.lg-toaster__head--bottom {
  bottom: 0;
}

.lg-toaster__head--shown {
  pointer-events: auto;
}

.lg-toaster__haze {
  position: absolute;
  pointer-events: none;
}

.lg-toaster__haze-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.3s ease-out;
}

.lg-toaster__haze-layer--shown {
  opacity: 1;
}

.lg-toaster__head-row {
  position: relative;
  display: flex;
  height: 100%;
  align-items: center;
  gap: 8px;
  padding: 0 6px 0 16px;
  color: #171717;
  opacity: 0;
  transition: opacity 0.3s ease-out;
}

.dark .lg-toaster__head-row,
[data-theme='dark'] .lg-toaster__head-row {
  color: #ffffff;
}

.lg-toaster:has([data-glass-toast][data-glass-tone='dark']) .lg-toaster__head-row {
  color: #ffffff;
}

.lg-toaster:has([data-glass-toast][data-glass-tone='light']) .lg-toaster__head-row {
  color: #171717;
}

.lg-toaster__head-row--shown {
  opacity: 1;
}

.lg-toaster__title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    'SF Pro Text',
    sans-serif;
  font-size: 15px;
  font-weight: 600;
}

.lg-toaster__head-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.lg-toaster__head-btn {
  gap: 0 !important;
  padding-left: 14px !important;
  padding-right: 14px !important;
  transition: padding 0.32s cubic-bezier(0.4, 0, 0.6, 1) !important;
}

.lg-toaster__head-btn--compact {
  padding-left: 9px !important;
  padding-right: 9px !important;
}

.lg-toaster__head-icon {
  width: 12px;
  height: 12px;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .lg-toaster__slot,
  .lg-toaster__head,
  .lg-toaster__haze-layer,
  .lg-toaster__head-row {
    transition: none !important;
  }
}
</style>
