<template>
  <button
    v-if="p"
    tabindex="0"
    role="button"
    class="lg-popup__trigger"
    :class="{
      'lg-wx-painted': painted,
      'lg-popup__trigger--wide': p.matchWidth,
      'lg-popup__trigger--round': p.round,
      'lg-popup__trigger--covered': p.over && p.open,
    }"
    :style="{ ...controlStyle(), transform: press.style() }"
    data-glass-host=""
    :id="p.pair + '-trigger'"
    :aria-label="label || p.label"
    :aria-expanded="p.open"
    :aria-haspopup="p.role"
    :aria-controls="p.pair"
    :disabled="p.disabled"
    hover-class="none"
    @touchstart="press.down"
    @touchmove="press.move"
    @touchend="press.end"
    @touchcancel="press.end"
    @click="toggle"
    @keydown="key"
  >
    <GlassPopupAnchor
      @drawn="painted = $event"
      :pair="p.pair"
      :contact="press.contact()"
      :opening="p.opening"
      :from="p.from"
      :tempo="p.tempo"
      :match-width="p.matchWidth"
    />
    <view class="lg-popup__caption lg-paint" :data-lg-text="label || p.label" data-lg-order="4">
      <slot><GlassPopupText :text="label || p.label" /></slot>
    </view>
    <GlassIcon v-if="p.chevron" name="chevron-down" :size="14" />
  </button>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
import { useGlassBackdrop } from '../render/wx-backdrop'
useGlassBackdrop(true)
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { ref, inject, onMounted, onBeforeUnmount } from 'vue'
import { controlStyle } from '../static/control-size.js'
import { useNativePress } from '../logic/button-touch'
import { useMeasure } from '../logic/platform'
import { popupParts } from '../logic/parts'
import GlassPopupAnchor from './GlassPopupAnchor.vue'
import GlassPopupText from './GlassPopupText.vue'
import GlassIcon from './GlassIcon.vue'
defineProps<{ label?: string }>()
const parts = inject(popupParts),
  p = parts?.state
const press = useNativePress('.lg-popup__trigger', () => !p?.value.disabled)
const measure = useMeasure(() => '#' + p?.value.pair + '-trigger')
onMounted(() => parts?.registerBox('anchor', measure))
onBeforeUnmount(() => parts?.registerBox('anchor', undefined))
function toggle() {
  parts?.toggle()
}
function key(e: KeyboardEvent) {
  parts?.triggerKey(e)
}
const painted = ref(false)
</script>
<style>
.lg-popup__trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  position: relative;
  isolation: isolate;
  z-index: 1;
  height: var(--lg-control-height);
  margin: 0;
  padding: 0 15px;
  box-sizing: border-box;
  max-width: 100%;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.65);
  color: #171717;
  font:
    550 14px/1.3 'PingFang SC',
    -apple-system,
    sans-serif;
  overflow: visible;
  cursor: pointer;
}
.dark .lg-popup__trigger,
[data-theme='dark'] .lg-popup__trigger {
  border-color: rgba(255, 255, 255, 0.15);
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
}
.lg-popup__trigger[data-glass-ready] {
  border-color: transparent;
  background: transparent;
}
.lg-popup__trigger[data-glass-tone='dark'] {
  color: #ffffff;
}
.lg-popup__trigger[data-glass-tone='light'] {
  color: #171717;
}
.lg-popup__trigger::after {
  border: 0;
}
/* #ifdef MP-WEIXIN */
.lg-popup__trigger {
  transition: opacity 0.12s ease-out;
}
.lg-popup__trigger--covered {
  opacity: 0;
  pointer-events: none;
}
/* #endif */
.lg-popup__trigger--wide {
  width: 100%;
  justify-content: space-between;
}
.lg-popup__trigger--round {
  width: 48px;
  height: 48px;
  padding: 0;
  gap: 0;
}
.lg-popup__caption {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.lg-popup__trigger:focus-visible {
  outline: 2px solid #3478f6;
  outline-offset: 3px;
}
</style>
