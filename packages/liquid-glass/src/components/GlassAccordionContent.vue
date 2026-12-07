<template>
  <view
    class="lg-accordion__panel"
    data-glass-accordion-panel=""
    tabindex="-1"
    :aria-labelledby="id + '-head'"
    :aria-hidden="!open"
    :id="id + '-panel'"
    role="region"
  >
    <view class="lg-accordion__body">
      <slot>{{ text }}</slot>
    </view>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif
import { useMeasure } from '../logic/platform'
import { inject, onMounted } from 'vue'
import { accordionItem } from '../logic/parts'
defineProps<{ text?: string }>()
const item = inject(accordionItem, undefined),
  open = item?.open,
  id = item?.id
const measure = useMeasure('.lg-accordion__body')
onMounted(() => item?.registerBox('panel', measure))
</script>
<style>
.lg-accordion__body {
  padding: 0 14px 13px;
  font:
    400 13px/1.65 'PingFang SC',
    sans-serif;
  color: #586778;
}
.lg-accordion--pill .lg-accordion__panel {
  position: absolute;
  top: 0;
  left: 0;
  width: max-content;
  max-width: min(400px, calc(100vw - 100px));
  visibility: hidden;
  transition: visibility 0s 0.45s;
}
@supports (width: 1cqw) {
  .lg-accordion--pill .lg-accordion__panel {
    max-width: min(400px, calc(100cqw - 24px));
  }
}
.lg-accordion--pill .lg-accordion__tile--open .lg-accordion__panel {
  position: relative;
  visibility: visible;
  transition-delay: 0s;
}
.lg-accordion--pill .lg-accordion__body {
  padding: 18px 22px;
  font-size: 16px;
  opacity: 0;
  transition: opacity 0.15s;
}
.lg-accordion--pill .lg-accordion__tile--open .lg-accordion__body {
  opacity: 1;
  transition: opacity 0.25s 0.2s;
}
.lg-accordion--tile .lg-accordion__panel {
  height: 0;
  overflow: hidden;
  visibility: hidden;
  transition: visibility 0s 0.7s;
}
.lg-accordion--tile .lg-accordion__tile--open .lg-accordion__panel {
  height: auto;
  visibility: visible;
  transition-delay: 0s;
}
/* #ifdef MP-WEIXIN */
.lg-accordion--tile .lg-accordion__panel {
  height: var(--lg-native-panel, 0px);
  margin-bottom: var(--lg-native-edge, 0px);
}
.lg-accordion--tile .lg-accordion__tile--open .lg-accordion__panel {
  height: var(--lg-native-panel, auto);
}
/* #endif */
@media (prefers-reduced-motion: reduce) {
  .lg-accordion .lg-accordion__body,
  .lg-accordion .lg-accordion__panel {
    transition: none;
  }
}
</style>
