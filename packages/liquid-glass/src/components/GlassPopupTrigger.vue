<template>
  <button
    v-if="p"
    tabindex="0"
    role="button"
    class="lg-popup__trigger"
    :class="{ 'lg-wx-painted': painted, 'lg-popup__trigger--wide': p.matchWidth, 'lg-popup__trigger--covered': p.over && p.open }"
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
    <GlassPopupAnchor @drawn="painted = $event"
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
const press = useNativePress('.lg-popup__trigger',()=>!p?.value.disabled)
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
  border: 1px solid #24375222;
  border-radius: 999px;
  background: #ffffffbb;
  color: #26313f;
  font:
    550 14px/1.3 'PingFang SC',
    sans-serif;
  overflow: visible;
  cursor: pointer;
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
