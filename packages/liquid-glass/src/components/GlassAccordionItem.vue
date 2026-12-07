<template>
  <view
    class="lg-accordion__tile"
    :class="{ 'lg-wx-painted': painted, 'lg-accordion__tile--open': open }"
    data-glass-host=""
    :data-glass-accordion-item="value"
    :data-open="open ? '' : undefined"
    :style="nativeSize"
    @transitionend.self="layoutSettled"
  >
    <GlassLayer @drawn="painted = $event" :config="material" />
    <view data-glass-accordion-clip="" class="lg-accordion__mask"><slot /></view>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { computed, inject, provide, watch, ref, nextTick, onBeforeUnmount } from 'vue'
import GlassLayer from './GlassLayer.vue'
import { accordionItem, accordionParts } from '../logic/parts'
// #ifdef MP-WEIXIN
import { tileSpring, stepTile, tileFeel } from '../render/tile-motion'
// #endif
import type { Measure } from '../logic/platform'
import { glassId } from '../logic/model'
const p = defineProps<{ value: string; label?: string; disabled?: boolean }>(),
  acc = inject(accordionParts, undefined),
  id = glassId('fold')
const materialRevision = ref(0)
function layoutSettled() {
  // #ifdef MP-WEIXIN
  materialRevision.value++
  // #endif
}
const entry = computed(() => ({ value: p.value, label: p.label ?? p.value, disabled: p.disabled })),
  open = computed(() => acc?.isOpen(p.value) ?? false),
  material = computed(() => ({
    ...acc?.surface.value,
    pull: false,
    swell: false,
    wxLayoutKey: materialRevision.value,
    slack: acc?.pill.value ? { x: 320, y: 256 } : { y: 256 },
    except: '.lg-accordion__tile',
  }))
watch(
  entry,
  (item, _, cleanup) => {
    const unregister = acc?.register(item)
    if (unregister) cleanup(unregister)
  },
  { immediate: true },
)
const nativeSize = ref<Record<string, string>>({})
const measures: Partial<Record<'heading' | 'panel', Measure>> = {}
function registerBox(part: 'heading' | 'panel', read: Measure) {
  measures[part] = read
  // #ifdef MP-WEIXIN
  nextTick(sizeItem)
  // #endif
}
// #ifdef MP-WEIXIN
let revision = 0,
  last = 0,
  initial = true,
  frame: ReturnType<typeof setTimeout> | undefined
const height = tileSpring(0)
function animate() {
  frame = undefined
  const now = Date.now(),
    dt = last ? Math.min((now - last) / 1000, 0.064) : 1 / 60
  last = now
  const { k, c } = tileFeel(acc?.pace.value === 'quick', acc?.bounce.value ?? true)
  const moving = stepTile(height, k, c, dt)
  nativeSize.value = {
    '--lg-native-panel': Math.max(0, height.x).toFixed(2) + 'px',
    '--lg-native-edge': Math.min(0, height.x).toFixed(2) + 'px',
  }
  if (moving) frame = setTimeout(animate, 16)
  else {
    last = 0
    layoutSettled()
  }
}
async function sizeItem() {
  const turn = ++revision
  const box = await measures[open.value ? 'panel' : 'heading']?.()
  if (turn !== revision || !box) return
  if (acc?.pill.value) {
    nativeSize.value = { width: box.width + 'px', height: box.height + 'px' }
    layoutSettled()
  } else {
    height.to = open.value ? box.height : 0
    if (initial) {
      height.x = height.to
      initial = false
    }
    if (!frame) animate()
  }
}
watch([open, () => acc?.pill.value], () => nextTick(sizeItem))
uni.onWindowResize?.(sizeItem)
onBeforeUnmount(() => {
  ++revision
  clearTimeout(frame)
  uni.offWindowResize?.(sizeItem)
})
// #endif
provide(accordionItem, { id, entry, open, registerBox })
const painted = ref(false)
</script>
<style>
.lg-accordion__tile {
  position: relative;
  isolation: isolate;
  border-radius: 16px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10.25px) saturate(1.5);
  -webkit-backdrop-filter: blur(10.25px) saturate(1.5);
  color: #171717;
}

.dark .lg-accordion__tile,
[data-theme='dark'] .lg-accordion__tile {
  border-color: rgba(255, 255, 255, 0.12);
  background: rgba(0, 0, 0, 0.6);
  color: #ffffff;
}

.lg-accordion__tile[data-glass-tone] {
  border-color: transparent;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.lg-accordion__tile[data-glass-tone='dark'] {
  color: #ffffff;
}

.lg-accordion__tile[data-glass-tone='light'] {
  color: #171717;
}

.lg-accordion__mask {
  position: relative;
  border-radius: inherit;
  overflow: hidden;
  height: 100%;
}

.lg-accordion--pill .lg-accordion__tile {
  box-sizing: border-box;
  width: max-content;
  max-width: 100%;
  border: 0;
  border-radius: 28px;
  box-shadow: inset 0 0 0 1px #00000014;
}

.lg-accordion--tile .lg-accordion__tile {
  margin-top: -1px;
  border-radius: 0;
}

.lg-accordion--tile .lg-accordion__tile:first-child,
.lg-accordion--tile .lg-accordion__tile--open + .lg-accordion__tile {
  border-top-left-radius: 18px;
  border-top-right-radius: 18px;
  margin-top: 0;
}

.lg-accordion--tile .lg-accordion__tile:last-child,
.lg-accordion--tile .lg-accordion__tile:has(+ .lg-accordion__tile--open) {
  border-bottom-left-radius: 18px;
  border-bottom-right-radius: 18px;
}

.lg-accordion--tile .lg-accordion__tile--open {
  margin: 10px 0;
  border-radius: 18px;
}

/* #ifdef MP-WEIXIN */

.lg-accordion__tile.lg-wx-painted {
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05) !important;
}
.lg-accordion--pill .lg-accordion__tile {
  transition:
    width 0.45s cubic-bezier(0.645, 0.045, 0.355, 1),
    height 0.45s cubic-bezier(0.645, 0.045, 0.355, 1);
}

.lg-accordion--quick.lg-accordion--pill .lg-accordion__tile {
  transition-duration: 0.25s;
}

.lg-accordion--quick.lg-accordion--pill .lg-accordion__tile--open {
  transition-duration: 0.3s;
}

/* #endif */

@media (prefers-reduced-motion: reduce) {
  .lg-accordion .lg-accordion__tile {
    transition: none;
  }
}
</style>
