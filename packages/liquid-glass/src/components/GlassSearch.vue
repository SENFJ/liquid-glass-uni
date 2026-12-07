<template>
  <view
    class="lg-search"
    :style="controlStyle()"
    :data-glass-tempo="pace"
    :class="{ 'lg-search--active': focused, 'lg-search--arrive': arrive, 'lg-search--quick': pace === 'quick' }"
  >
    <view v-if="focused" class="lg-search__outside" aria-hidden="true" @click="close" />
    <view
      class="lg-search__box"
      :class="{ 'lg-wx-painted': painted, 'lg-search__box--results': showList, 'lg-search__box--apart': apart }"
      :style="{ '--lg-drop-room': (apart ? droplets.length * dropPitch : 0) + 'px' }"
      data-glass-host=""
    >
      <GlassLayer @drawn="painted = $event"
        :config="{
          material,
          tint,
          blur,
          swell: false,
          pull: false,
          optics,
          active: focused,
          restHeight: CONTROL_HEIGHT.md,
          wxDropCount: droplets.length,
          wxDropPitch: dropPitch,
          wxLayoutKey: showList ? rows.length + ':' + status : '',
          droplet: droplets.length ? (apart ? 'apart' : 'merged') : 'none',
        }"
      />
      <view class="lg-search__field">
        <GlassIcon name="search" :size="18" />
        <button
          @keydown="activateWithKey"
          tabindex="0"
          role="button"
          v-if="activeLayer"
          class="lg-search__chip"
          :aria-label="locale.searchExitPrefix + activeLayer.label"
          hover-class="none"
          @click="setLayer(null)"
        >
          {{ activeLayer.label }} ×
        </button>
        <input
          ref="inputEl"
          class="lg-search__input"
          :value="query"
          :placeholder="placeholderText"
          :aria-label="label"
          role="combobox"
          :aria-expanded="showList"
          :aria-controls="listId"
          :aria-activedescendant="focusRow < 0 ? undefined : listId + '-' + focusRow"
          :focus="wantsFocus"
          @input="input"
          @focus="start"
          @keydown="key"
          @confirm="enter"
        />
        <button
          @keydown="activateWithKey"
          tabindex="0"
          role="button"
          v-if="query"
          class="lg-search__clear"
          hover-class="none"
          :aria-label="locale.searchClear"
          @click="clear"
        >
          <GlassIcon name="close" :size="14" />
        </button>
      </view>
      <view v-if="showList" :id="listId" class="lg-search__list" role="listbox" :aria-label="label">
        <button
          @keydown="activateWithKey"
          tabindex="0"
          v-for="(row, i) in rows"
          :key="row.layer.value + '-' + row.item.value"
          :id="listId + '-' + i"
          class="lg-menu-row"
          :class="{ 'lg-menu-row--hover': focusRow === i }"
          role="option"
          :aria-selected="focusRow === i"
          :disabled="row.item.disabled || !!pending"
          @click="pick(row)"
          hover-class="lg-menu-row--hover"
        >
          <GlassIcon
            v-if="row.item.icon || row.layer.icon"
            :name="(row.item.icon || row.layer.icon)!"
            :size="16"
          />
          <view class="lg-menu-copy">
            <text>{{ row.item.label }}</text>
            <text v-if="row.item.description" class="lg-menu-detail">{{ row.item.description }}</text>
          </view>
          <text class="lg-menu-detail">{{ row.layer.label }}</text>
        </button>
        <text v-if="status" class="lg-search__empty" role="status">{{ status }}</text>
      </view>
      <button
        v-for="(layer, i) in droplets"
        :key="layer.value"
        class="lg-search__bud"
        data-glass-drop=""
        :style="{ right: (droplets.length - 1 - i) * dropPitch + 'px', '--lg-bud-index': i, ...budStyles[i] }"
        :aria-label="layer.label"
        :aria-hidden="!apart"
        :tabindex="apart ? 0 : -1"
        :disabled="!apart"
        hover-class="none"
        @keydown="activateWithKey"
        @click="setLayer(layer.value)"
      >
        <view data-glass-fallback="" class="lg-search__bud-surface" />
        <GlassIcon :name="layer.icon || 'search'" :size="20" />
      </button>
    </view>
    <view
      v-if="focused && showLayers && !query && !activeLayer && extraLayers.length"
      class="lg-search__layers"
    >
      <button
        v-for="layer in extraLayers"
        :key="layer.value"
        class="lg-search__layer"
        :aria-label="layer.label"
        hover-class="none"
        @click="setLayer(layer.value)"
      >
        {{ layer.label }}
      </button>
    </view>
  </view>
</template>
<script setup lang="ts">
import { onGlassWindowResize, useGlassDismiss, useMeasure } from '../logic/platform'
import { useGlassLocale } from '../logic/locale'
import { CONTROL_HEIGHT, controlStyle } from '../static/control-size.js'
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { activateWithKey } from '../logic/interaction'

import { computed, ref, shallowRef, watch, nextTick, onMounted, onBeforeUnmount, provide } from 'vue'
import GlassIcon from './GlassIcon.vue'
import GlassLayer from './GlassLayer.vue'
import type { GlassOptics } from '../render/layer'
import type { GlassSearchLayer, GlassSearchItem } from '../logic/items'
import { glassId, useValue } from '../logic/model'
import { useGlassTempo } from '../logic/tempo'
type Row = { layer: GlassSearchLayer; item: GlassSearchItem }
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
    material?: 'tinted' | 'clear'
    tint?: number
    blur?: number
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
  },
)
const locale = useGlassLocale()
const pace = useGlassTempo(() => p.tempo)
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
  ),
  selected = ref(p.defaultLayer ?? null),
  focused = ref(false),
  wantsFocus = ref(false),
  showLayers = ref(false),
  remote = ref<Row[]>([]),
  loading = ref(false),
  failure = ref(false),
  pending = ref(false),
  focusRow = ref(-1),
  listId = glassId('search')
const activeLayer = computed(() => p.layers.find((l) => l.value === selected.value)),
  layersToSearch = computed(() => (activeLayer.value ? [activeLayer.value] : p.layers)),
  showList = computed(() => focused.value && !!query.value.trim())
const normal = (s: string) => s.trim().toLocaleLowerCase()
function rank(item: GlassSearchItem, find: string) {
  const label = normal(item.label)
  if (label === find) return 0
  if (label.startsWith(find)) return 1
  if (label.includes(find)) return 2
  return [item.description, ...(item.keywords ?? [])].some((x) => x && normal(x).includes(find)) ? 3 : 4
}
const rows = computed(() => {
  const find = normal(query.value)
  if (!find) return []
  const found: Row[] = []
  for (const layer of layersToSearch.value)
    for (const item of layer.items ?? []) if (rank(item, find) < 4) found.push({ layer, item })
  const seen = new Set<string>()
  return [...found, ...remote.value]
    .filter((r) => {
      const k = JSON.stringify([r.layer.value, r.item.value])
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
    .sort((a, b) => rank(a.item, find) - rank(b.item, find))
    .slice(0, p.limit)
})
const status = computed(() =>
  pending.value
    ? locale.value.searchOpening
    : loading.value
      ? locale.value.searchSearching
      : failure.value
        ? locale.value.searchError
        : !rows.value.length
          ? (p.empty ?? locale.value.searchEmpty)
          : '',
)
let timer: ReturnType<typeof setTimeout> | undefined,
  revision = 0,
  activeAction = 0
const width = ref(0),
  measureBox = useMeasure('.lg-search__box')
const dropPitch = CONTROL_HEIGHT.md + 8
const budStyles = shallowRef<Record<string, string>[]>([])
// #ifdef MP-WEIXIN
import { searchBudMotion } from '../logic/parts'
provide(searchBudMotion, (poses) => {
  const next = poses.map(({ offset, size, out }) => ({
    '--glass-drop-x': offset.toFixed(2) + 'px',
    '--glass-drop-size': size.toFixed(3),
    '--glass-drop-out': out.toFixed(3),
  }))
  if (next.length !== budStyles.value.length ||
      next.some((style, i) => Object.entries(style).some(([key, value]) => budStyles.value[i][key] !== value))) {
    budStyles.value = next
  }
})
// #endif
const droplets = computed(() => {
  const fit = Math.min(4, Math.floor((width.value - 120) / dropPitch))
  return p.layers.length > 1 && fit > 1 ? p.layers.slice(0, fit) : []
})
const extraLayers = computed(() => p.layers.slice(droplets.value.length))
const apart = computed(
  () =>
    focused.value && showLayers.value && !query.value && !activeLayer.value && droplets.value.length > 0,
)
async function resize() {
  const box = await measureBox()
  if (box) width.value = box.width
}
let stopResize: (() => void) | undefined
onMounted(() => {
  nextTick(resize)
  stopResize = onGlassWindowResize(resize)
})
onBeforeUnmount(() => stopResize?.())
function scheduleLayers() {
  clearTimeout(timer)
  showLayers.value = false
  if (focused.value && !query.value && !activeLayer.value)
    timer = setTimeout(
      () => {
        showLayers.value = true
      },
      Math.max(0, p.layersAfter),
    )
}
function start() {
  focused.value = true
  scheduleLayers()
}
function focus() {
  wantsFocus.value = false
  nextTick(() => {
    wantsFocus.value = true
    inputEl.value?.focus?.()
  })
  start()
}
function close() {
  focused.value = false
  wantsFocus.value = false
  clearTimeout(timer)
}
function clear() {
  query.value = ''
  focus()
}
function input(e: any) {
  query.value = e?.detail?.value ?? e?.target?.value ?? ''
  focused.value = true
}
function setLayer(v: string | null) {
  selected.value = v
  emit('layer-change', v)
  focus()
}
useGlassDismiss(focused, close)
watch([query, activeLayer, focused], scheduleLayers)
watch(
  [query, layersToSearch, focused],
  async ([text, layers, isOpen], _, cleanup) => {
    const turn = ++revision
    remote.value = []
    failure.value = false
    loading.value = false
    focusRow.value = -1
    const term = text.trim()
    const providers = layers.filter((l) => l.search)
    if (!term || !isOpen || !providers.length) return
    const ctrl = typeof AbortController === 'function' ? new AbortController() : undefined
    cleanup(() => ctrl?.abort())
    loading.value = true
    const result = await Promise.all(
      providers.map(async (layer) => {
        try {
          return (await layer.search!(term, ctrl?.signal)).map((item) => ({ layer, item }))
        } catch (error) {
          if (turn === revision && !ctrl?.signal.aborted) {
            failure.value = true
            emit('error', error)
          }
          return []
        }
      }),
    )
    if (turn === revision) {
      remote.value = result.flat()
      loading.value = false
    }
  },
  { immediate: true },
)
async function pick(row: Row) {
  if (!row || row.item.disabled || pending.value) return
  const turn = ++activeAction
  pending.value = true
  try {
    await p.action?.(row.item, row.layer)
    if (turn !== activeAction) return
    emit('select', row.item, row.layer)
    query.value = ''
    close()
  } catch (e) {
    if (turn === activeAction) {
      failure.value = true
      emit('error', e)
    }
  } finally {
    if (turn === activeAction) pending.value = false
  }
}
function enter() {
  const row = rows.value[focusRow.value] ?? rows.value.find((r) => !r.item.disabled)
  if (row) void pick(row)
}
function key(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    close()
    return
  }
  if (e.key === 'Backspace' && !query.value && selected.value) {
    setLayer(null)
    return
  }
  if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
  e.preventDefault()
  const enabled = rows.value.map((r, i) => (r.item.disabled ? -1 : i)).filter((i) => i >= 0)
  if (enabled.length) {
    const i = enabled.indexOf(focusRow.value)
    focusRow.value =
      enabled[
        i === -1
          ? e.key === 'ArrowUp'
            ? enabled.length - 1
            : 0
          : (i + (e.key === 'ArrowUp' ? -1 : 1) + enabled.length) % enabled.length
      ]
  }
}
onBeforeUnmount(() => {
  clearTimeout(timer)
  ++revision
  ++activeAction
})
const painted = ref(false)
</script>
<style>
.lg-search {
  position: relative;
  width: 100%;
  min-width: 0;
}
.lg-search--arrive {
  animation: lg-search-arrive 0.36s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
.lg-search--quick .lg-search__box,
.lg-search--quick .lg-search__bud {
  transition-duration: 0.22s !important;
}
@keyframes lg-search-arrive {
  from {
    opacity: 0;
    transform: scale(1.04);
    filter: blur(8px);
  }
}
.lg-search--active {
  z-index: 44;
}
.lg-search__outside {
  position: fixed;
  inset: 0;
}
.lg-search__box {
  isolation: isolate;
  position: relative;
  border-radius: calc(var(--lg-control-height) / 2);
  border: 1px solid #23334d29;
  background: #ffffffbd;
}
.lg-search__field {
  height: calc(var(--lg-control-height) - 2px);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 13px;
}
.lg-search__input {
  min-width: 20px;
  flex: 1;
  height: 100%;
  font-size: 16px;
  color: #27313f;
}
.lg-search__chip,
.lg-search__clear,
.lg-search__layer {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 0 9px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  color: #315785;
  background: #dce8f3;
  font:
    500 12px/24px 'PingFang SC',
    sans-serif;
}
.lg-search__clear {
  height: 25px;
  width: 25px;
  padding: 0;
}
.lg-search__chip::after,
.lg-search__clear::after,
.lg-search__layer::after {
  border: 0;
}
.lg-search__list {
  position: relative;
  padding: 0 6px 7px;
  max-height: 220px;
  overflow: auto;
}
.lg-search__empty {
  display: block;
  padding: 10px;
  color: #697584;
  font-size: 13px;
}
.lg-search__layers {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 3px 0;
}
.lg-search__layer {
  background: #ffffffd9;
  border: 1px solid #26364a20;
  box-sizing: border-box;
  min-height: var(--lg-control-height);
  line-height: 1.35;
  cursor: pointer;
}
.lg-search__field {
  box-sizing: border-box;
  width: calc(100% - var(--lg-drop-room, 0px));
  transition: width 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.lg-search__bud {
  position: absolute;
  top: -1px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: var(--lg-control-height);
  height: var(--lg-control-height);
  padding: 0;
  margin: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  opacity: 0;
  pointer-events: none;
  transform: translateX(var(--glass-drop-x, 0px)) scale(var(--glass-drop-size, 0.62));
  transition:
    opacity 0.18s,
    transform 0.3s cubic-bezier(0.23, 1, 0.32, 1);
}
.lg-search__bud::after {
  border: 0;
}
.lg-search__bud-surface {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: #ffffffcc;
  border: 1px solid #0000001a;
  border-radius: 50%;
}
.lg-search__box--apart .lg-search__bud {
  opacity: 1;
  pointer-events: auto;
  transform: translateX(var(--glass-drop-x, 0px)) scale(var(--glass-drop-size, 1));
  transition-delay: calc(var(--lg-bud-index, 0) * 35ms);
}
.lg-search__box[data-glass-ready] .lg-search__bud {
  opacity: var(--glass-drop-out, 0);
  transition: none;
}
.lg-search__box--apart:not([data-glass-ready]) {
  background: transparent;
  border-color: transparent;
}
.lg-search__box--apart:not([data-glass-ready]) .lg-search__field {
  background: #ffffffbf;
  border: 1px solid #0000001a;
  border-radius: 999px;
}
/* #ifdef MP-WEIXIN */
.lg-search__box.lg-wx-painted .lg-search__bud {
  opacity: var(--glass-drop-out, 0);
  transform: translateX(var(--glass-drop-x, 0px)) scale(var(--glass-drop-size, 1));
  transition: none;
}
.lg-search__box--apart.lg-wx-painted .lg-search__field,
.lg-search__box.lg-wx-painted .lg-search__bud-surface {
  background: transparent;
  border-color: transparent;
}
/* #endif */
</style>

<style>@import '../static/menu.css';</style>
