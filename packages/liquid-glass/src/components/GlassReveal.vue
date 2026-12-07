<template>
  <view class="lg-reveal" :class="{ 'lg-reveal--keep': keep, 'lg-reveal--shown': shown }" :style="style">
    <view v-if="keep" ref="icon" class="lg-reveal__icon"><slot /></view>
    <view class="lg-reveal__frame" :aria-hidden="!shown">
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
// #ifdef H5
let observer: ResizeObserver | undefined
const dom = (r: any): HTMLElement | undefined => r?.$el ?? r
function measure() {
  wordWidth.value = dom(wordNode.value)?.offsetWidth ?? 0
  iconWidth.value = dom(icon.value)?.offsetWidth ?? 0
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
  transition: opacity 0.32s;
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
  width: auto;
}
.lg-reveal--keep .lg-reveal__icon {
  flex-shrink: 0;
  opacity: 1;
}
.lg-reveal--keep .lg-reveal__frame {
  flex-shrink: 0;
  width: 0;
  justify-content: flex-start;
  overflow: hidden;
  transition:
    width 0.32s,
    opacity 0.32s;
}
.lg-reveal--keep.lg-reveal--shown .lg-reveal__frame {
  width: var(--word-width);
}
.lg-reveal--keep .lg-reveal__word {
  padding-left: var(--glass-gap, 0.5em);
}
@media (prefers-reduced-motion: reduce) {
  .lg-reveal,
  .lg-reveal__frame,
  .lg-reveal__icon {
    transition: none;
  }
}
</style>
