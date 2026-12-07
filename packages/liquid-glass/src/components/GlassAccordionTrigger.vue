<template>
  <!-- #ifdef MP-WEIXIN -->
  <view class="lg-accordion__heading-box">
    <!-- #endif -->
    <button
      class="lg-accordion__head"
      :tabindex="acc?.pill.value && open ? -1 : 0"
      role="button"
      data-accordion-heading=""
      data-glass-accordion-heading=""
      :id="id + '-head'"
      :aria-expanded="open"
      :aria-controls="id + '-panel'"
      :disabled="entry?.disabled"
      hover-class="none"
      @keydown="activateWithKey"
      @click="choose"
    >
      <GlassIcon v-if="icon" :name="icon" :size="17" />
      <text class="lg-accordion__title">
        <slot>{{ label || entry?.label }}</slot>
      </text>
      <view class="lg-accordion__chevron">
        <GlassIcon :name="acc?.pill.value ? 'plus' : 'chevron-down'" :size="15" />
      </view>
    </button>
    <!-- #ifdef MP-WEIXIN -->
  </view>
  <!-- #endif -->
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { useMeasure } from '../logic/platform'
import { inject, onMounted } from 'vue'
import GlassIcon from './GlassIcon.vue'
import { accordionItem, accordionParts } from '../logic/parts'
import { activateWithKey } from '../logic/interaction'
import type { IconName } from '../render/controls/icons'
defineProps<{ label?: string; icon?: IconName }>()
const acc = inject(accordionParts, undefined),
  item = inject(accordionItem, undefined),
  entry = item?.entry,
  open = item?.open,
  id = item?.id
let target = '.lg-accordion__head'
// #ifdef MP-WEIXIN
// The label scales to 90% while closing. Its layout wrapper retains the resting size.
target = '.lg-accordion__heading-box'
// #endif
const measure = useMeasure(target)
onMounted(() => item?.registerBox('heading', measure))
function choose() {
  if (entry?.value) acc?.toggle(entry.value)
}
</script>
<style>
.lg-accordion__head {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  box-sizing: border-box;
  min-height: calc(var(--lg-control-height) - 2px);
  padding: 0 14px;
  margin: 0;
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font:
    550 14px/1.4 'PingFang SC',
    -apple-system,
    sans-serif;
  cursor: pointer;
}
.lg-accordion__head::after {
  border: 0;
}
.lg-accordion__head:focus-visible {
  outline: 2px solid #3478f6;
}
.lg-accordion__title {
  flex: 1;
  text-align: left;
}
.lg-accordion__chevron {
  display: flex;
  transition: transform 0.3s;
}
.lg-accordion__tile--open .lg-accordion__chevron {
  transform: rotate(180deg);
}
.lg-accordion--pill .lg-accordion__head {
  width: max-content;
  min-height: 56px;
  padding: 0 32px 0 14px;
  gap: 12px;
  font-size: 16px;
  transform-origin: left center;
  transition:
    opacity 0.3s 0.2s,
    transform 0.3s 0.2s,
    visibility 0s 0.2s;
}
.lg-accordion--pill .lg-accordion__tile--open .lg-accordion__head {
  position: absolute;
  left: 0;
  top: 0;
  opacity: 0;
  visibility: hidden;
  transform: scale(0.9);
  transition:
    opacity 0.15s,
    transform 0.15s,
    visibility 0s 0.15s;
}

@media (prefers-reduced-motion: reduce) {
  .lg-accordion .lg-accordion__head {
    transition: none;
  }
}
/* #ifdef MP-WEIXIN */
.lg-accordion__heading-box {
  display: flex;
  border-radius: inherit;
}
.lg-accordion--pill .lg-accordion__heading-box {
  width: max-content;
  max-width: 100%;
}
.lg-accordion--pill .lg-accordion__tile--open .lg-accordion__heading-box {
  position: absolute;
  left: 0;
  top: 0;
}
.lg-accordion--pill .lg-accordion__tile--open .lg-accordion__head {
  position: relative;
}
/* #endif */
</style>
