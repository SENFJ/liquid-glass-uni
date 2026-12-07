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
    400 13.5px/1.65 'PingFang SC',
    -apple-system,
    sans-serif;
  color: inherit;
  opacity: 0.78;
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
  padding: 24px 28px;
  font-size: 15px;
  opacity: 0;
  transform: translateY(16px);
  transition:
    opacity 0.15s ease-out,
    transform 0.15s ease-out;
}
.lg-accordion--pill .lg-accordion__tile--open .lg-accordion__body {
  opacity: 0.85;
  transform: translateY(0);
  transition:
    opacity 0.4s ease-out 0.15s,
    transform 0.4s ease-out 0.15s;
}
.lg-accordion--quick.lg-accordion--pill .lg-accordion__tile--open .lg-accordion__body {
  transition:
    opacity 0.2s cubic-bezier(0.23, 1, 0.32, 1) 0.1s,
    transform 0.2s cubic-bezier(0.23, 1, 0.32, 1) 0.1s;
}
.lg-accordion--tile .lg-accordion__body {
  opacity: 0;
  filter: blur(2px);
  transition:
    opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    filter 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}
.lg-accordion--tile .lg-accordion__tile--open .lg-accordion__body {
  opacity: 0.78;
  filter: blur(0px);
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
