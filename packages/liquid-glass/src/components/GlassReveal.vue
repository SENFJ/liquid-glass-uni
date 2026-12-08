<template>
  <view class="lg-reveal" :class="{ 'lg-reveal--keep': keep, 'lg-reveal--shown': shown }" :style="style">
    <view v-if="keep" ref="icon" class="lg-reveal__icon"><slot /></view>
    <view class="lg-reveal__frame" :style="frameStyle" :aria-hidden="!shown">
      <text ref="wordNode" class="lg-reveal__word">{{ word }}</text>
    </view>
    <view v-if="!keep" ref="icon" class="lg-reveal__icon" :aria-hidden="shown"><slot /></view>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useMeasure } from '../logic/platform'
const p = withDefaults(defineProps<{ word: string; shown: boolean; keep?: boolean }>(), { keep: false })
const wordNode = ref(),
  icon = ref(),
  wordWidth = ref(0),
  iconWidth = ref(0)

const style = computed(() => ({
  '--word-width': wordWidth.value ? wordWidth.value + 'px' : 'max-content',
  '--icon-width': iconWidth.value ? iconWidth.value + 'px' : 'max-content',
}))

/**
 * In `keep` mode (ButtonGroupItem `reveal`), `--glass-open: 1` on the item or an ancestor keeps
 * the word permanently open (e.g. responsive breakpoint via CSS container/media query), while
 * `shown` opens it on pointer hover / keyboard focus.
 */
const frameStyle = computed(() => {
  if (!p.keep) return undefined
  const open = `max(var(--glass-open, 0), ${p.shown ? 1 : 0})`
  return wordWidth.value > 0
    ? { width: `calc(${wordWidth.value}px * ${open})`, opacity: open }
    : { maxWidth: `calc(999px * ${open})`, opacity: open }
})

// #ifdef H5
let observer: ResizeObserver | undefined
const dom = (r: any): HTMLElement | undefined => r?.$el ?? r
function measure() {
  const wEl = dom(wordNode.value)
  const iEl = dom(icon.value)
  // Read computed layout width rather than bounding box so hover/press CSS scale never distorts measurement.
  const w = wEl ? parseFloat(getComputedStyle(wEl).width) || wEl.offsetWidth : 0
  const i = iEl ? parseFloat(getComputedStyle(iEl).width) || iEl.offsetWidth : 0
  if (w > 0) wordWidth.value = w
  if (i > 0) iconWidth.value = i
}
onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(measure)
    for (const r of [wordNode, icon]) {
      const el = dom(r.value)
      if (el) observer.observe(el)
    }
  }
})
watch(
  () => p.word,
  () => nextTick(measure),
)
onBeforeUnmount(() => observer?.disconnect())
// #endif
// #ifndef H5
const wordBox = useMeasure('.lg-reveal__word'),
  iconBox = useMeasure('.lg-reveal__icon')
let revision = 0
async function measureNative() {
  const turn = ++revision
  await nextTick()
  const [word, glyph] = await Promise.all([wordBox(), iconBox()])
  if (turn !== revision) return
  wordWidth.value = word?.width || 0
  iconWidth.value = glyph?.width || 0
}
onMounted(() => {
  measureNative()
  uni.onWindowResize?.(measureNative)
})
watch(() => p.word, measureNative)
onBeforeUnmount(() => {
  ++revision
  uni.offWindowResize?.(measureNative)
})
// #endif
</script>
<style>
.lg-reveal {
  display: inline-grid;
  place-items: center;
  grid-template-columns: minmax(0, 1fr);
  position: relative;
  overflow: hidden;
  width: var(--icon-width);
  transition: width 0.32s cubic-bezier(0.4, 0, 0.6, 1);
}
.lg-reveal--shown {
  width: var(--word-width);
}
.lg-reveal__frame,
.lg-reveal__icon {
  grid-area: 1/1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: max-content;
  white-space: nowrap;
  transition: opacity 0.32s cubic-bezier(0.4, 0, 0.6, 1);
}
.lg-reveal__frame {
  opacity: 0;
  visibility: hidden;
}
.lg-reveal__word {
  display: inline-block;
  width: max-content;
}
.lg-reveal--shown .lg-reveal__frame {
  opacity: 1;
  visibility: visible;
}
.lg-reveal--shown .lg-reveal__icon {
  opacity: 0;
}
.lg-reveal--keep {
  display: inline-flex;
  align-items: center;
  width: auto;
  overflow: visible;
}
.lg-reveal--keep .lg-reveal__icon {
  flex-shrink: 0;
  opacity: 1;
}
.lg-reveal--keep .lg-reveal__frame {
  flex-shrink: 0;
  display: block;
  visibility: visible;
  overflow: hidden;
  transition:
    width 0.32s cubic-bezier(0.4, 0, 0.6, 1),
    opacity 0.32s cubic-bezier(0.4, 0, 0.6, 1);
}
.lg-reveal--keep .lg-reveal__word {
  display: block;
  padding-left: var(--glass-gap, 0.5em);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .lg-reveal,
  .lg-reveal__frame,
  .lg-reveal__icon {
    transition: none;
  }
}
</style>
