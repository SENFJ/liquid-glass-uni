<template>
  <view
    v-if="p"
    class="lg-popup__panel"
    :class="[
      'lg-popup__panel--' + p.side,
      'lg-popup__panel--' + p.opening,
      p.tempo === 'quick' ? 'lg-popup__panel--quick' : '',
      'lg-popup__panel--' + p.align,
      p.over ? 'lg-popup__panel--over-' + p.over : '',
      { 'lg-popup__panel--leaving': !p.open },
    ]"
    :id="p.pair"
    :style="p.style"
    :inert="!p.open"
    data-glass-popup=""
    data-glass-skip=""
    :data-side="p.side"
    :data-open="p.open ? '' : undefined"
    :data-ending-style="p.open ? undefined : String(p.closeId ?? 0)"
    :aria-hidden="!p.open"
    @animationend="settled"
    @keydown="key"
  >
    <!-- #ifdef MP-WEIXIN -->
    <view class="lg-popup__motion" :class="{ 'lg-wx-painted': painted }" :style="nativeShell">
      <!-- #endif -->
      <GlassPopupSurface
        @drawn="painted = $event"
        :bounds="surfaceBounds"
        :pair="p.pair"
        :opening="p.opening"
        :from="p.from"
        :tempo="p.tempo"
        :match-width="p.matchWidth"
      />
      <view
        class="lg-popup__content"
        data-glass-list=""
        :class="{ 'lg-popup__content--branches': p.role === 'menu' }"
        :style="contentStyle"
        :role="p.role"
        :aria-label="p.label"
      >
        <slot :close="parts?.close" />
      </view>
      <!-- #ifdef MP-WEIXIN -->
    </view>
    <!-- #endif -->
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { ref, computed, inject, onMounted, onBeforeUnmount, type Ref, type StyleValue } from 'vue'
import { useMeasure, type Box } from '../logic/platform'
// #ifdef MP-WEIXIN
import { usePopupMotion } from '../logic/wx-popup-motion'
// #endif
import { popupParts } from '../logic/parts'
import GlassPopupSurface from './GlassPopupSurface.vue'
const parts = inject(popupParts),
  p = parts?.state
const measure = useMeasure(() => '#' + p?.value.pair)
onMounted(() => parts?.registerBox('surface', measure))
onBeforeUnmount(() => parts?.registerBox('surface', undefined))
let contentStyle: StyleValue | undefined
let surfaceBounds: Ref<Box | undefined> | undefined
// #ifdef MP-WEIXIN
const motion =
  parts && p ? usePopupMotion(p, parts.measureAnchor, measure, (id) => parts.finishClosing?.(id)) : undefined
const nativeShell = motion?.shell
surfaceBounds = motion?.bounds
contentStyle = computed(() => ({ opacity: motion?.content.value ?? 1 }))
// #endif
function settled(e: AnimationEvent) {
  // #ifdef MP-WEIXIN
  if (motion) return
  // #endif
  parts?.settled(e)
}
function key(e: KeyboardEvent) {
  parts?.panelKey(e)
}
const painted = ref(false)
</script>
<style>
.lg-popup__panel {
  --popup-x: 0%;
  --popup-y: 0%;
  transform: translate(calc(var(--popup-x) + var(--popup-shift, 0px)), var(--popup-y));
  position: absolute;
  z-index: 3;
  isolation: isolate;
  border-radius: 20px;
  box-sizing: border-box;
  max-width: calc(100vw - 20px);
  color: #171717;
}
.dark .lg-popup__panel,
[data-theme='dark'] .lg-popup__panel {
  color: #ffffff;
}
.lg-popup__panel[data-glass-tone='dark'] {
  color: #ffffff;
}
.lg-popup__panel[data-glass-tone='light'] {
  color: #171717;
}
/* #ifndef H5 || APP-PLUS */
/* These targets animate the whole CSS panel, including its background and shadow. */
.lg-popup__panel {
  background: #fdfdff;
  box-shadow: 0 12px 32px #27374726;
}
/* #endif */
.lg-popup__panel--bottom {
  top: calc(100% + 7px);
}
.lg-popup__panel--top {
  bottom: calc(100% + 7px);
}
.lg-popup__panel--start {
  left: 0;
}
.lg-popup__panel--end {
  right: 0;
}
.lg-popup__panel--center {
  left: 50%;
  --popup-x: -50%;
}
.lg-popup__panel--leaving {
  pointer-events: none;
}
.lg-popup__panel--over-center {
  top: 50%;
  bottom: auto;
  --popup-y: -50%;
}
.lg-popup__panel--over-edge.lg-popup__panel--bottom {
  top: 0;
}
.lg-popup__panel--over-edge.lg-popup__panel--top {
  bottom: 0;
}
.lg-popup__panel--leaving[data-glass-off] {
  animation: lg-pop-depart-fallback 0.16s ease forwards;
}
@keyframes lg-pop-depart-fallback {
  to {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .lg-popup__panel--leaving[data-glass-off] {
    animation-duration: 0.01s;
  }
}
/* #ifdef MP-WEIXIN */
.lg-popup__panel {
  background: transparent;
  box-shadow: none;
}
.lg-popup__motion {
  position: relative;
  isolation: isolate;
  border-radius: inherit;
  transform-origin: center;
  background: rgba(252, 252, 255, 0.75);
  box-shadow: 0 12px 32px #27374726;
}
.lg-popup__motion.lg-wx-painted {
  box-shadow:
    0 20px 48px rgba(0, 0, 0, 0.105),
    0 3px 10px rgba(0, 0, 0, 0.045) !important;
}
/* #endif */
.lg-popup__content {
  position: relative;
  z-index: 1;
  padding: 6px;
  box-sizing: border-box;
  border-radius: inherit;
  max-height: 55vh;
  overflow-y: auto;
}
.lg-popup__content--branches {
  overflow: visible;
  max-height: none;
}
</style>
