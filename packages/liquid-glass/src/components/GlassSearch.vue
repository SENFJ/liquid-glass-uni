<template>
  <view
    ref="rootEl"
    class="lg-search"
    :data-glass-tempo="pace"
    :data-glass-arrive="arrive ? '' : undefined"
    :class="{
      'lg-search--active': open || leaving || focused,
      'lg-search--arrive': arrive,
      'lg-search--quick': pace === 'quick',
    }"
    :style="rootStyle"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <view v-if="focused || open" class="lg-search__outside" aria-hidden="true" @click="close" />

    <view
      ref="hostEl"
      class="lg-search__box"
      :class="[
        'lg-search__box--' + material,
        {
          'lg-wx-painted': painted,
          'lg-search__box--results': open || leaving,
          'lg-search__box--apart': apart,
          'lg-search__box--no-shadow': !shadow,
        },
      ]"
      :data-state="open ? 'open' : 'closed'"
      data-glass-host=""
      @pointerdown="onHostPointerDown"
    >
      <!-- Glass layer must be the host's first child; shaded for HEIGHT regardless of expanded list height -->
      <GlassLayer
        @drawn="painted = $event"
        :config="{
          material,
          tint,
          blur,
          swell: false,
          pull: false,
          optics: mergedOptics,
          active: focused,
          restHeight: HEIGHT,
          wxDropCount: droplets.length,
          wxDropPitch: dropPitch,
          wxLayoutKey: open ? rows.length + ':' + status : '',
          droplet: droplets.length ? (apart ? 'apart' : 'merged') : 'none',
        }"
      />

      <!-- Clipped interior that tracks host height one frame behind so rows never poke past the glass -->
      <view ref="clipEl" class="lg-search__clip">
        <view class="lg-search__field" :style="fieldRowStyle">
          <svg
            class="lg-search__lens"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>

          <button
            v-if="activeLayer"
            type="button"
            class="lg-search__chip"
            aria-pressed="true"
            :aria-label="locale.searchExitPrefix + activeLayer.label"
            hover-class="none"
            @keydown="activateWithKey"
            @click.stop="setLayer(null)"
          >
            <GlassIcon v-if="activeLayer.icon" :name="activeLayer.icon" :size="14" />
            <text>{{ activeLayer.label }}</text>
          </button>

          <view ref="roomEl" class="lg-search__room">
            <input
              ref="inputEl"
              class="lg-search__input"
              :value="query"
              :placeholder="placeholderText"
              :aria-label="label"
              role="combobox"
              autocomplete="off"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="search"
              :aria-expanded="open"
              :aria-controls="listId"
              :aria-activedescendant="focusRow < 0 ? undefined : listId + '-' + focusRow"
              :focus="wantsFocus"
              @input="onInput"
              @focus="onInputFocus"
              @keydown="onKeyDown"
              @confirm="enter"
            />

            <!-- Drawn placeholder: still while it fits, flowing edge-faded marquee when droplets narrow the field -->
            <span
              v-if="placeholderText"
              aria-hidden="true"
              class="lg-search__placeholder"
              :class="{ 'lg-search__placeholder--flow': flowWidth > 0 && !query }"
            >
              <span ref="sizerEl" class="lg-search__sizer">{{ placeholderText }}</span>
              <template v-if="!query">
                <span
                  v-if="flowWidth > 0"
                  data-glass-marquee=""
                  class="lg-search__marquee"
                  :style="marqueeStyle"
                >
                  <span v-for="half in 2" :key="half" class="lg-search__marquee-copy">
                    {{ placeholderText }}
                  </span>
                </span>
                <span v-else class="lg-search__placeholder-static">{{ placeholderText }}</span>
              </template>
            </span>

            <!-- Inline ghost completion (Tab / ArrowRight accepts) -->
            <span v-if="completion && top" aria-hidden="true" class="lg-search__ghost">
              <span class="lg-search__ghost-typed">{{ query }}</span>
              <span class="lg-search__ghost-rest">{{ completion }}</span>
              <span class="lg-search__ghost-layer"> — {{ top.layer.label }}</span>
            </span>
          </view>

          <!-- Best match's icon at field end once open and droplets have melted back in -->
          <span
            v-if="open && top && !melting && (top.item.icon || top.layer.icon)"
            :key="top.key"
            aria-hidden="true"
            class="lg-search__top-icon"
          >
            <GlassIcon :name="(top.item.icon || top.layer.icon)!" :size="18" />
          </span>

          <button
            v-else-if="query && !open"
            type="button"
            class="lg-search__clear"
            hover-class="none"
            :aria-label="locale.searchClear"
            @keydown="activateWithKey"
            @click.stop="clear"
          >
            <GlassIcon name="close" :size="14" />
          </button>
        </view>

        <!-- Measured expanding body: hairline divider + matching-layer filter chips + results list -->
        <view ref="bodyEl" class="lg-search__body">
          <view v-if="open || leaving" aria-hidden="true" class="lg-search__divider" />

          <view v-if="(open || leaving) && shown.chips.length > 1" class="lg-search__chips">
            <button
              v-for="l in shown.chips"
              :key="l.value"
              type="button"
              data-glass-pick=""
              aria-pressed="false"
              class="lg-search__filter-chip"
              :tabindex="open ? 0 : -1"
              hover-class="none"
              @click.stop="setLayer(l.value)"
            >
              <GlassIcon v-if="l.icon" :name="l.icon" :size="14" />
              <text>{{ l.label }}</text>
            </button>
          </view>

          <view
            v-if="open && rows.length"
            :id="listId"
            class="lg-search__list"
            role="listbox"
            :aria-label="label"
          >
            <button
              v-for="(row, i) in rows"
              :key="row.key"
              :id="listId + '-' + i"
              type="button"
              data-glass-item=""
              class="lg-search__row"
              :class="{
                'lg-search__row--highlighted': focusRow === i,
                'lg-search__row--pending': pendingKey === row.key,
              }"
              :data-highlighted="focusRow === i ? '' : undefined"
              :data-disabled="row.item.disabled ? '' : undefined"
              role="option"
              :aria-selected="focusRow === i"
              :disabled="row.item.disabled || !!pendingKey"
              hover-class="lg-search__row--highlighted"
              @pointermove="focusRow = i"
              @keydown="activateWithKey"
              @click.stop="pick(row)"
            >
              <span aria-hidden="true" class="lg-search__row-icon">
                <GlassIcon
                  v-if="row.item.icon || row.layer.icon"
                  :name="(row.item.icon || row.layer.icon)!"
                  :size="18"
                />
              </span>
              <span class="lg-search__row-copy">
                <text class="lg-search__row-label">{{ row.item.label }}</text>
                <text v-if="row.item.description" class="lg-search__row-desc">{{
                  row.item.description
                }}</text>
              </span>
              <text v-if="shown.root" class="lg-search__row-layer">{{ row.layer.label }}</text>
            </button>
          </view>

          <!-- Shutter snapshot while closing: kept visually inside clip until spring lands -->
          <view
            v-else-if="leaving && shown.rows.length"
            aria-hidden="true"
            class="lg-search__list lg-search__list--leaving"
          >
            <view
              v-for="(row, i) in shown.rows"
              :key="row.key"
              class="lg-search__row"
              :class="{ 'lg-search__row--highlighted': i === 0 }"
            >
              <span class="lg-search__row-icon">
                <GlassIcon
                  v-if="row.item.icon || row.layer.icon"
                  :name="(row.item.icon || row.layer.icon)!"
                  :size="18"
                />
              </span>
              <span class="lg-search__row-copy">
                <text class="lg-search__row-label">{{ row.item.label }}</text>
                <text v-if="row.item.description" class="lg-search__row-desc">{{
                  row.item.description
                }}</text>
              </span>
              <text v-if="shown.root" class="lg-search__row-layer">{{ row.layer.label }}</text>
            </view>
          </view>

          <text v-if="open && status" class="lg-search__empty" role="status">{{ status }}</text>
        </view>
      </view>

      <!-- Layer droplets that bud off the field's right end after layersAfter ms -->
      <button
        v-for="(layer, i) in droplets"
        :key="layer.value"
        type="button"
        class="lg-search__bud"
        data-glass-drop=""
        :style="{
          right: (droplets.length - 1 - i) * dropPitch + 'px',
          '--lg-bud-index': i,
          ...budStyles[i],
        }"
        :aria-label="layer.label"
        :title="layer.label"
        aria-pressed="false"
        :aria-hidden="!apart || undefined"
        :tabindex="apart ? 0 : -1"
        :disabled="!apart"
        hover-class="none"
        @keydown="activateWithKey"
        @click.stop="setLayer(layer.value)"
      >
        <span aria-hidden="true" data-glass-fallback="" class="lg-search__bud-surface" />
        <span aria-hidden="true" class="lg-search__bud-glyph" :style="budGlyphStyle">
          <GlassIcon :name="layer.icon || 'search'" :size="20" />
        </span>
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { onGlassWindowResize, useGlassDismiss, useMeasure } from '../logic/platform'
import { useGlassLocale } from '../logic/locale'
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'
import { computed, nextTick, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch } from 'vue'
import GlassIcon from './GlassIcon.vue'
import GlassLayer from './GlassLayer.vue'
import type { GlassOptics } from '../render/layer'
import type { GlassSearchItem, GlassSearchLayer } from '../logic/items'
import { glassId, useValue } from '../logic/model'
import { useGlassTempo } from '../logic/tempo'
// #ifdef H5
import { getGlassEngine, stepSpring, type Spring } from '../render/engine'
// #endif

const HEIGHT = 48
const DROPLETS = 4

const SEARCH = {
  gap: 8,
  bodyMin: 120,
  opening: { mass: 7, stiffness: 586, damping: 132 },
  closing: { mass: 4, stiffness: 307, damping: 132 },
  meltMs: 91,
  rowMs: 500,
  rowBackMs: 248,
  iconFrom: 0.7,
  iconTo: 0.99,
  iconScale: 0.4,
  iconBlur: 7,
  flowSpeed: 44,
  flowGap: 40,
  arriveMs: 149,
  arriveScale: 1.1,
} as const

const SEARCH_QUICK = {
  opening: { mass: 1, stiffness: 545, damping: 47 },
  closing: { mass: 1, stiffness: 841, damping: 58 },
  rowMs: 250,
  rowBackMs: 200,
} as const

const SEARCH_OPTICS: GlassOptics = {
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

const dropPitch = HEIGHT + SEARCH.gap

/** Accent & case folding matching upstream (e.g. ç -> c, İ -> i). */
const fold = (text: string) =>
  text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
    .toLowerCase()

function rankItem(item: GlassSearchItem, typed: string): number {
  if (!typed) return 1
  const text = fold(item.label)
  if (text.startsWith(typed)) return 5
  if (text.split(/[\s\-_./]+/).some((w) => w.startsWith(typed))) return 4
  if (text.includes(typed)) return 3
  if (item.keywords?.some((w) => fold(w).includes(typed))) return 2
  if (item.description && fold(item.description).includes(typed)) return 2
  return 0
}

type Row = { key: string; layer: GlassSearchLayer; item: GlassSearchItem; score: number }

const p = withDefaults(
  defineProps<{
    layers: GlassSearchLayer[]
    label: string
    placeholder?: string
    modelValue?: string
    defaultLayer?: string | null
    layersAfter?: number
    limit?: number
    empty?: string
    action?: (item: GlassSearchItem, layer: GlassSearchLayer) => unknown
    onAction?: (item: GlassSearchItem, layer: GlassSearchLayer) => unknown
    material?: 'tinted' | 'clear'
    tint?: number
    blur?: number
    shadow?: boolean
    optics?: GlassOptics
    arrive?: boolean
    tempo?: 'quick' | 'default'
  }>(),
  {
    layersAfter: 2000,
    limit: 50,
    material: 'clear',
    tint: 0.74,
    blur: 3.5,
    shadow: true,
  },
)

const locale = useGlassLocale()
const pace = useGlassTempo(() => p.tempo)
const timing = computed(() => (pace.value === 'quick' ? SEARCH_QUICK : SEARCH))
const mergedOptics = computed<GlassOptics>(() => ({
  ...SEARCH_OPTICS,
  ...p.optics,
  ...(p.shadow ? {} : { shadow: 0 }),
  dark: { ...SEARCH_OPTICS.dark, ...p.optics?.dark },
}))

const rootEl = ref<any>(null)
const hostEl = ref<any>(null)
const clipEl = ref<any>(null)
const bodyEl = ref<any>(null)
const roomEl = ref<any>(null)
const sizerEl = ref<any>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const placeholderText = computed(() => p.placeholder ?? locale.value.searchPlaceholder)

const emit = defineEmits<{
  'update:modelValue': [string]
  'layer-change': [string | null]
  select: [GlassSearchItem, GlassSearchLayer]
  error: [unknown]
}>()

const query = useValue(
  () => p.modelValue,
  '',
  (v) => emit('update:modelValue', v),
)

const selected = ref<string | null>(p.defaultLayer ?? null)
const focused = ref(false)
const hovered = ref(false)
const rested = ref(false)
const wantsFocus = ref(false)
const remote = ref<Record<string, GlassSearchItem[]>>({})
const waitingCount = ref(0)
const failure = ref(false)
const pendingKey = ref<string | null>(null)
const focusRow = ref(0)
const listId = glassId('search')
const painted = ref(false)

const activeLayer = computed(() => p.layers.find((l) => l.value === selected.value) ?? null)
const active = computed(() => query.value !== '' || activeLayer.value !== null)
const loading = computed(() => waitingCount.value > 0)

const rankedResult = computed<{ rows: Row[]; answered: Set<GlassSearchLayer> }>(() => {
  if (!active.value) return { rows: [], answered: new Set() }
  const typed = fold(query.value.trim())
  const seen = new Set<string>()
  const found: Row[] = []
  for (const l of p.layers) {
    if (activeLayer.value && l !== activeLayer.value) continue
    const own = (l.items ?? []).map((item) => ({ item, score: rankItem(item, typed) }))
    const sent = (remote.value[l.value] ?? []).map((item) => ({
      item,
      score: Math.max(1, rankItem(item, typed)),
    }))
    for (const { item, score } of [...own, ...sent]) {
      const key = `${l.value}:${item.value}`
      if (score <= 0 || seen.has(key)) continue
      seen.add(key)
      found.push({ key, item, layer: l, score })
    }
  }
  const sorted = found.sort((a, b) => b.score - a.score)
  return {
    rows: sorted.slice(0, Math.max(1, p.limit)),
    answered: new Set(found.map((r) => r.layer)),
  }
})

const rows = computed(() => rankedResult.value.rows)
const chips = computed(() =>
  activeLayer.value ? [] : p.layers.filter((l) => rankedResult.value.answered.has(l)),
)
const top = computed(() => rows.value[0] ?? null)

const completion = computed(() => {
  const q = query.value
  const best = top.value
  if (!best || !q || q.length >= 32 || best.item.label.length <= q.length) return ''
  return fold(best.item.label.slice(0, q.length)) === fold(q) ? best.item.label.slice(q.length) : ''
})

const open = computed(() => active.value && (rows.value.length > 0 || !loading.value))
const status = computed(() =>
  failure.value
    ? locale.value.searchError
    : !loading.value && rows.value.length === 0
      ? (p.empty ?? locale.value.searchEmpty)
      : '',
)

// Shutter snapshot while spring closes over the results
const leaving = ref(false)
const lastSnapshot = ref<{ rows: Row[]; chips: GlassSearchLayer[]; root: boolean }>({
  rows: [],
  chips: [],
  root: true,
})

watch(
  [open, rows, chips, activeLayer],
  ([isOpen, r, c, chosen], [wasOpen]) => {
    if (isOpen) {
      lastSnapshot.value = { rows: r, chips: c, root: !chosen }
      leaving.value = false
      if (focusRow.value < 0 || focusRow.value >= r.length) focusRow.value = r.length ? 0 : -1
    } else if (wasOpen) {
      leaving.value = true
    }
  },
  { flush: 'sync' },
)

const shown = computed(() =>
  open.value ? { rows: rows.value, chips: chips.value, root: !activeLayer.value } : lastSnapshot.value,
)

// Width & body height tracking
const boxWidth = ref(320)
const bodyHeight = ref(0)
const flowWidth = ref(0)
const measureBox = useMeasure('.lg-search__box')

const droplets = computed(() => {
  const fit = Math.min(DROPLETS, Math.floor((boxWidth.value - SEARCH.bodyMin) / dropPitch))
  return p.layers.length > 1 && fit > 1 ? p.layers.slice(0, fit) : []
})

const waitable = computed(
  () => (focused.value || hovered.value) && !active.value && droplets.value.length > 0,
)

let restTimer: ReturnType<typeof setTimeout> | undefined
watch(
  [waitable, () => p.layersAfter],
  ([canWait, delay]) => {
    clearTimeout(restTimer)
    if (!canWait) {
      rested.value = false
      return
    }
    restTimer = setTimeout(
      () => {
        rested.value = true
      },
      Math.max(0, delay),
    )
  },
  { immediate: true },
)

const apart = computed(() => waitable.value && rested.value)
const room = computed(() => droplets.value.length * dropPitch)

// When droplets melt back in, wait meltMs before opening results list
const melting = ref(false)
let meltTimer: ReturnType<typeof setTimeout> | undefined
watch(apart, (next, prev) => {
  clearTimeout(meltTimer)
  if (prev && !next) {
    melting.value = true
    meltTimer = setTimeout(() => {
      melting.value = false
    }, SEARCH.meltMs)
  } else if (next) {
    melting.value = false
  }
})

// MP-WEIXIN bud pose provider
const budStyles = shallowRef<Record<string, string>[]>([])
// #ifdef MP-WEIXIN
import { searchBudMotion } from '../logic/parts'
provide(searchBudMotion, (poses) => {
  const next = poses.map(({ offset, size, out }) => ({
    '--glass-drop-x': offset.toFixed(2) + 'px',
    '--glass-drop-size': size.toFixed(3),
    '--glass-drop-out': out.toFixed(3),
  }))
  if (
    next.length !== budStyles.value.length ||
    next.some((style, i) => Object.entries(style).some(([key, value]) => budStyles.value[i][key] !== value))
  ) {
    budStyles.value = next
  }
})
// #endif

const rootStyle = computed(() =>
  p.arrive
    ? {
        '--glass-search-from': String(SEARCH.arriveScale),
        '--glass-search-ms': `${SEARCH.arriveMs}ms`,
      }
    : undefined,
)

const fieldRowStyle = computed(() => ({
  paddingRight: `${apart.value ? room.value + 8 : 14}px`,
  transitionDuration: `${apart.value ? timing.value.rowMs : timing.value.rowBackMs}ms`,
}))

const focusProgress = `(var(--glass-drop-out, 1) - ${SEARCH.iconFrom}) / ${Math.max(0.01, SEARCH.iconTo - SEARCH.iconFrom)}`
const budGlyphStyle = {
  opacity: `clamp(0, ${focusProgress}, 1)`,
  scale: `calc(${SEARCH.iconScale} + ${1 - SEARCH.iconScale} * clamp(0, ${focusProgress}, 1))`,
  filter: `blur(calc((1 - clamp(0, ${focusProgress}, 1)) * ${SEARCH.iconBlur}px))`,
}

const marqueeStyle = computed(() => ({
  '--glass-marquee-duration': `${((flowWidth.value + SEARCH.flowGap) / Math.max(1, SEARCH.flowSpeed)).toFixed(2)}s`,
  '--lg-flow-gap': `${SEARCH.flowGap}px`,
}))

function domOf(r: any): HTMLElement | null {
  if (!r) return null
  return (r.$el ?? r) as HTMLElement
}

// Engine-driven weighted spring height (exact upstream glass-search.tsx lines 398-457)
// #ifdef H5
const tall: Spring = { x: HEIGHT, v: 0 }
let stopSpring: (() => void) | null = null
let ro: ResizeObserver | null = null
let flowRo: ResizeObserver | null = null

const goalHeight = computed(() => HEIGHT + (open.value && !melting.value ? bodyHeight.value : 0))

function driveHeight() {
  stopSpring?.()
  stopSpring = null

  const el = domOf(hostEl.value)
  const inside = domOf(clipEl.value)
  if (!el || !inside) return

  const goal = goalHeight.value
  const isOpen = open.value
  const cfg = timing.value

  const land = () => {
    tall.x = goal
    tall.v = 0
    el.style.height = inside.style.height = `${goal}px`
    el.dispatchEvent(new Event('glass-measure'))
    if (!isOpen) leaving.value = false
  }

  if (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches) {
    land()
    return
  }

  const growing = Math.abs(tall.v) > 0.5
  if (isOpen && !growing && tall.x > HEIGHT + 0.5) {
    land()
    return
  }

  const advance = (dt: number) => {
    const { mass, stiffness, damping } = isOpen ? cfg.opening : cfg.closing
    const m = Math.max(0.05, mass)
    const k = Math.max(1, stiffness)
    const moving = stepSpring(
      tall,
      goal,
      { omega: Math.sqrt(k / m), zeta: Math.max(0.05, damping) / (2 * Math.sqrt(k * m)) },
      Math.min(dt, 1 / 30),
    )
    // Clip stays one frame behind host so results never poke past the glass edge
    inside.style.height = el.style.height
    el.style.height = `${Math.max(HEIGHT * 0.85, tall.x).toFixed(2)}px`
    el.dispatchEvent(new Event('glass-measure'))
    if (!moving) land()
    return moving
  }

  let done = false
  const engine = getGlassEngine()
  if (engine) {
    const release = engine.drive((dt) => !done && advance(dt))
    stopSpring = () => {
      done = true
      release()
    }
    return
  }

  let raf = 0
  let last = 0
  const tick = (now: number) => {
    if (done) return
    const dt = last ? (now - last) / 1000 : 1 / 60
    last = now
    if (advance(dt)) raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
  stopSpring = () => {
    done = true
    cancelAnimationFrame(raf)
  }
}

watch([goalHeight, open, timing], driveHeight)

function measureFlow() {
  const box = domOf(roomEl.value)
  const text = domOf(sizerEl.value)
  if (!box || !text) return
  flowWidth.value = text.offsetWidth > box.clientWidth + 0.5 ? text.offsetWidth : 0
}
// #endif

async function resizeNative() {
  const box = await measureBox()
  if (box?.width) boxWidth.value = box.width
}

let stopResize: (() => void) | undefined
onMounted(() => {
  // #ifdef H5
  const host = domOf(hostEl.value)
  const body = domOf(bodyEl.value)
  if (host) boxWidth.value = host.offsetWidth || 320
  if (body) bodyHeight.value = body.offsetHeight
  if (typeof ResizeObserver !== 'undefined' && host && body) {
    ro = new ResizeObserver(() => {
      bodyHeight.value = body.offsetHeight
      boxWidth.value = host.offsetWidth || 320
    })
    ro.observe(body)
    ro.observe(host)
  }
  const box = domOf(roomEl.value)
  const sizer = domOf(sizerEl.value)
  if (typeof ResizeObserver !== 'undefined' && box && sizer) {
    flowRo = new ResizeObserver(measureFlow)
    flowRo.observe(box)
    flowRo.observe(sizer)
  }
  measureFlow()
  driveHeight()
  // #endif
  // #ifndef H5
  nextTick(resizeNative)
  stopResize = onGlassWindowResize(resizeNative)
  // #endif
})

// Async layer providers
let revision = 0
let activeAction = 0
watch(
  [query, selected, active],
  ([q, layerVal, isActive], _, cleanup) => {
    const turn = ++revision
    failure.value = false
    if (!isActive) {
      remote.value = {}
      waitingCount.value = 0
      return
    }
    const asked = p.layers.filter((l) => l.search && (!layerVal || l.value === layerVal))
    if (!asked.length) {
      waitingCount.value = 0
      return
    }
    const ctrl = typeof AbortController === 'function' ? new AbortController() : undefined
    let live = true
    waitingCount.value = asked.length
    cleanup(() => {
      live = false
      ctrl?.abort()
      waitingCount.value = 0
    })
    for (const l of asked) {
      Promise.resolve()
        .then(() => l.search!(q, ctrl?.signal))
        .then(
          (items) => {
            if (live && turn === revision) {
              remote.value = { ...remote.value, [l.value]: items }
            }
          },
          (err) => {
            if (live && turn === revision && !ctrl?.signal.aborted) {
              failure.value = true
              emit('error', err)
            }
          },
        )
        .finally(() => {
          if (live && turn === revision) waitingCount.value = Math.max(0, waitingCount.value - 1)
        })
    }
  },
  { immediate: true },
)

function onPointerEnter(e: PointerEvent) {
  if (e.pointerType === 'mouse') hovered.value = true
}

function onPointerLeave() {
  hovered.value = false
}

function onFocusIn() {
  focused.value = true
}

function onFocusOut(e: FocusEvent) {
  const root = domOf(rootEl.value)
  const next = e.relatedTarget as Node | null
  if (root && next && root.contains(next)) return
  focused.value = false
}

function onInputFocus() {
  focused.value = true
}

function onHostPointerDown(e: PointerEvent) {
  if ((e.target as Element | null)?.closest('button, input, [role="option"]')) return
  e.preventDefault()
  focus()
}

function focus() {
  wantsFocus.value = false
  nextTick(() => {
    wantsFocus.value = true
    inputEl.value?.focus?.()
  })
  focused.value = true
}

function close() {
  focused.value = false
  hovered.value = false
  wantsFocus.value = false
  if (query.value) query.value = ''
  if (selected.value) {
    selected.value = null
    emit('layer-change', null)
  }
}

function clear() {
  query.value = ''
  focus()
}

function onInput(e: any) {
  query.value = e?.detail?.value ?? e?.target?.value ?? ''
  focused.value = true
}

function setLayer(v: string | null) {
  selected.value = v
  emit('layer-change', v)
  focus()
}

async function pick(row: Row) {
  if (!row || row.item.disabled || pendingKey.value) return
  const turn = ++activeAction
  pendingKey.value = row.key
  try {
    const handler = p.onAction ?? p.action
    await handler?.(row.item, row.layer)
    if (turn !== activeAction) return
    emit('select', row.item, row.layer)
    query.value = ''
  } catch (e) {
    if (turn === activeAction) {
      failure.value = true
      emit('error', e)
    }
  } finally {
    if (turn === activeAction) pendingKey.value = null
  }
}

function enter() {
  const row = rows.value[focusRow.value] ?? rows.value.find((r) => !r.item.disabled)
  if (row) void pick(row)
}

function onKeyDown(e: KeyboardEvent) {
  const input = e.currentTarget as HTMLInputElement | null
  const atEnd =
    !input || (input.selectionStart === query.value.length && input.selectionEnd === query.value.length)

  if (
    completion.value &&
    top.value &&
    ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'ArrowRight' && atEnd))
  ) {
    e.preventDefault()
    query.value = top.value.item.label
    return
  }
  if (e.key === 'Backspace' && !query.value && activeLayer.value) {
    e.preventDefault()
    setLayer(null)
    return
  }
  if (e.key === 'Escape') {
    e.preventDefault()
    if (query.value) query.value = ''
    else if (activeLayer.value) setLayer(null)
    else close()
    return
  }
  if (e.key === 'Enter') {
    if (open.value && rows.value.length) {
      e.preventDefault()
      enter()
    }
    return
  }
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    if (!rows.value.length) return
    e.preventDefault()
    const enabled = rows.value.map((r, i) => (r.item.disabled ? -1 : i)).filter((i) => i >= 0)
    if (!enabled.length) return
    const idx = enabled.indexOf(focusRow.value)
    focusRow.value =
      enabled[
        idx === -1
          ? e.key === 'ArrowUp'
            ? enabled.length - 1
            : 0
          : (idx + (e.key === 'ArrowUp' ? -1 : 1) + enabled.length) % enabled.length
      ]
  }
}

useGlassDismiss(open, close)

onBeforeUnmount(() => {
  clearTimeout(restTimer)
  clearTimeout(meltTimer)
  stopResize?.()
  // #ifdef H5
  stopSpring?.()
  ro?.disconnect()
  flowRo?.disconnect()
  // #endif
  ++revision
  ++activeAction
})

defineExpose({ focus, clear, close, setLayer })
</script>

<style>
.lg-search {
  position: relative;
  height: 48px;
  width: 100%;
  min-width: 0;
  font-family:
    'PingFang SC',
    -apple-system,
    BlinkMacSystemFont,
    'SF Pro Text',
    sans-serif;
}

.lg-search--active {
  z-index: 44;
}

.lg-search--arrive {
  animation: lg-search-arrive var(--glass-search-ms, 149ms) cubic-bezier(0.2, 0.9, 0.3, 1.12);
}

@keyframes lg-search-arrive {
  from {
    opacity: 0;
    scale: var(--glass-search-from, 1.1);
    filter: blur(4px);
  }
}

.lg-search__outside {
  position: fixed;
  inset: 0;
  z-index: 0;
}

.lg-search__box {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  z-index: 1;
  isolation: isolate;
  height: 48px;
  border-radius: 24px;
  font-size: 16px;
  color: #171717;
  cursor: text;
}

.lg-search__box--clear {
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.dark .lg-search__box--clear,
[data-theme='dark'] .lg-search__box--clear {
  border-color: rgba(255, 255, 255, 0.15);
  background: rgba(23, 23, 23, 0.7);
  color: #ffffff;
}

.lg-search__box--no-shadow {
  box-shadow: none;
}

.lg-search__box[data-glass-ready] {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.lg-search__box[data-glass-tone='dark'] {
  color: #ffffff;
}

.lg-search__box[data-glass-tone='light'] {
  color: #171717;
}

.lg-search__clip {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  z-index: 1;
  height: 48px;
  border-radius: inherit;
  overflow: hidden;
}

.lg-search__field {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding-left: 16px;
  padding-right: 14px;
  box-sizing: border-box;
  transition: padding 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}

.lg-search__lens {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  opacity: 0.6;
}

.lg-search__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  flex-shrink: 0;
  padding: 0 10px 0 8px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: inherit;
  font:
    500 13px/1 'PingFang SC',
    -apple-system,
    sans-serif;
  cursor: pointer;
  outline: none;
  user-select: none;
}

.lg-search__chip:hover {
  background: color-mix(in srgb, currentColor 15%, transparent);
}

.lg-search__chip::after,
.lg-search__clear::after,
.lg-search__filter-chip::after,
.lg-search__row::after,
.lg-search__bud::after {
  border: 0;
}

.lg-search__room {
  position: relative;
  height: 100%;
  min-width: 0;
  flex: 1;
}

.lg-search__input {
  position: relative;
  z-index: 2;
  width: 100%;
  height: 100%;
  padding: 0;
  margin: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font:
    500 16px/48px 'PingFang SC',
    -apple-system,
    sans-serif;
  outline: none;
}

.lg-search__input::placeholder {
  color: transparent;
}

.lg-search__placeholder {
  pointer-events: none;
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  overflow: hidden;
  white-space: pre;
  font-size: 16px;
  font-weight: 400;
  color: color-mix(in srgb, currentColor 50%, transparent);
}

.lg-search__placeholder--flow {
  mask-image: linear-gradient(to right, transparent, #000 14px, #000 calc(100% - 14px), transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, #000 14px, #000 calc(100% - 14px), transparent);
}

.lg-search__sizer {
  position: absolute;
  visibility: hidden;
  white-space: pre;
}

.lg-search__marquee {
  display: flex;
  width: max-content;
  animation: lg-search-marquee var(--glass-marquee-duration, 6s) linear infinite;
}

.lg-search__marquee-copy {
  padding-right: var(--lg-flow-gap, 40px);
}

@keyframes lg-search-marquee {
  to {
    transform: translateX(-50%);
  }
}

.lg-search__ghost {
  pointer-events: none;
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  overflow: hidden;
  white-space: pre;
  font-size: 16px;
  font-weight: 500;
}

.lg-search__ghost-typed {
  visibility: hidden;
}

.lg-search__ghost-rest {
  border-radius: 5px;
  background: color-mix(in srgb, currentColor 15%, transparent);
}

.lg-search__ghost-layer {
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 400;
  opacity: 0.5;
}

.lg-search__top-icon {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
}

.lg-search__clear {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: inherit;
  cursor: pointer;
}

.lg-search__body {
  position: relative;
}

.lg-search__divider {
  margin: 0 16px;
  height: 1px;
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.lg-search__chips {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding: 10px 12px 0;
  scrollbar-width: none;
}

.lg-search__chips::-webkit-scrollbar {
  display: none;
}

.lg-search__filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  flex-shrink: 0;
  padding: 0 10px 0 8px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  color: inherit;
  font:
    500 13px/1 'PingFang SC',
    -apple-system,
    sans-serif;
  white-space: nowrap;
  cursor: pointer;
  outline: none;
  user-select: none;
}

.lg-search__filter-chip:hover {
  background: color-mix(in srgb, currentColor 15%, transparent);
}

.lg-search__list {
  max-height: min(20rem, 60vh);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 6px;
  box-sizing: border-box;
  outline: none;
}

.lg-search__list--leaving {
  overflow: hidden;
}

.lg-search__row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 6px 10px;
  margin: 0;
  border: 0;
  border-radius: 16px;
  box-sizing: border-box;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
  outline: none;
  user-select: none;
  transition: background-color 0.12s ease;
}

.lg-search__row--highlighted {
  background: color-mix(in srgb, currentColor 10%, transparent);
}

.lg-search__row--pending {
  opacity: 0.6;
}

.lg-search__row:disabled {
  cursor: not-allowed;
  opacity: 0.4;
}

.lg-search__row-icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex-shrink: 0;
}

.lg-search__row-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.lg-search__row-label {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 500;
  line-height: 20px;
}

.lg-search__row-desc {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  line-height: 16px;
  opacity: 0.6;
}

.lg-search__row-layer {
  flex-shrink: 0;
  padding-right: 4px;
  font-size: 12px;
  opacity: 0.5;
}

.lg-search__empty {
  display: block;
  padding: 24px 16px;
  text-align: center;
  font-size: 14px;
  opacity: 0.6;
}

/* Layer droplets riding off the field's end */
.lg-search__bud {
  position: absolute;
  top: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  outline: none;
  translate: var(--glass-drop-x, 0px) 0;
  scale: var(--glass-drop-size, 1);
}

.lg-search__bud:disabled {
  pointer-events: none;
}

.lg-search__box:not([data-glass-ready]) .lg-search__bud:disabled {
  opacity: 0;
}

.lg-search__bud:focus-visible {
  outline: 2px solid #3291ff;
  outline-offset: 2px;
}

.lg-search__bud-surface {
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.dark .lg-search__bud-surface,
[data-theme='dark'] .lg-search__bud-surface {
  border-color: rgba(255, 255, 255, 0.15);
  background: rgba(23, 23, 23, 0.7);
}

.lg-search__box[data-glass-ready] .lg-search__bud-surface {
  visibility: hidden;
}

.lg-search__bud-glyph {
  display: grid;
  place-items: center;
}

@media (prefers-reduced-motion: reduce) {
  .lg-search--arrive {
    animation: none;
  }
  .lg-search__field,
  .lg-search__marquee {
    transition: none !important;
    animation: none !important;
  }
}
</style>
