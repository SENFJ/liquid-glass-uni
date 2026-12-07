<template>
  <view
    class="lg-toast"
    :class="['lg-toast--' + item.kind, {'lg-wx-painted':painted}]"
    :style="{ ...controlStyle(), transform: 'translateX(' + offset + 'px)' }"
    data-glass-host=""
    :role="item.kind === 'error' ? 'alert' : 'status'"
    @touchstart="drag.down"
    @touchmove="drag.move"
    @touchend="drag.up"
    @touchcancel="drag.cancel"
    @mousedown="drag.down"
    @mouseenter="api.pause(item.id)"
    @mouseleave="api.resume(item.id)"
    @focusin="api.pause(item.id)"
    @focusout="api.resume(item.id)"
  >
    <GlassLayer @drawn="painted = $event"
      :config="{ tint, blur, optics, swell: false, pull: false, slack: { x: 80, fixedWidth: true } }"
    />
    <slot :item="item" :close="close" :action="act">
      <view class="lg-toast__icon"><GlassIcon :name="icon" :size="17" /></view>
      <view class="lg-toast__copy">
        <GlassToastTitle :text="item.title" />
        <GlassToastDescription v-if="item.description" :text="item.description" />
      </view>
      <GlassToastAction v-if="item.action" :label="item.action.label" />
      <GlassToastClose />
    </slot>
  </view>
</template>
<script setup lang="ts">
// #ifdef MP-WEIXIN
defineOptions({ options: { virtualHost: true, styleIsolation: 'shared' } })
// #endif

import { computed, provide, ref } from 'vue'
import { controlStyle } from '../static/control-size.js'
import { toastParts } from '../logic/parts'
import GlassToastTitle from './GlassToastTitle.vue'
import GlassToastDescription from './GlassToastDescription.vue'
import GlassToastAction from './GlassToastAction.vue'
import GlassToastClose from './GlassToastClose.vue'
import GlassLayer from './GlassLayer.vue'
import GlassIcon from './GlassIcon.vue'
import { useHorizontalDrag } from '../logic/interaction'
import type { GlassToastItem, GlassToasterApi } from '../logic/toast'
import type { GlassOptics } from '../render/layer'
const p = withDefaults(
  defineProps<{ item: GlassToastItem; api: GlassToasterApi; tint?: number; blur?: number; optics?: GlassOptics }>(),
  { tint: 0.85, blur: 6 },
)
const offset = ref(0)
const icon = computed(
  () => (({ success: 'check', error: 'close', info: 'bell', pending: 'sparkle' }) as const)[p.item.kind],
)
let width = 1
const drag = useHorizontalDrag('.lg-toast', {
  disabled: () => false,
  start(_, w) {
    width = w
    p.api.pause(p.item.id)
  },
  move(_, dx) {
    offset.value = dx
  },
  end(_, dx, cancel, velocity) {
    if (!cancel && (Math.abs(dx) > width * 0.28 || (Math.abs(dx) > 16 && Math.abs(velocity) > 0.65)))
      p.api.dismiss(p.item.id)
    else p.api.resume(p.item.id)
    offset.value = 0
  },
})
provide(toastParts, { close, action: act })
function close() {
  p.api.dismiss(p.item.id)
}
function act() {
  try {
    p.item.action?.run()
  } finally {
    p.api.dismiss(p.item.id)
  }
}
const painted = ref(false)
</script>
<style>
.lg-toast {
  display: flex;
  position: relative;
  isolation: isolate;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  min-height: var(--lg-control-height);
  padding: 5px 12px;
  border-radius: 18px;
  border: 1px solid #ffffffc4;
  background: #f9fbffee;
  box-shadow: 0 9px 32px #14244225;
  color: #25303e;
  touch-action: pan-y;
  user-select: none;
}
.lg-toast__icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: #dae7fb;
}
.lg-toast--success .lg-toast__icon {
  background: #cce8da;
}
.lg-toast--error .lg-toast__icon {
  background: #f5d9dc;
}
.lg-toast__copy {
  flex: 1;
  min-width: 0;
}
.lg-toast__title,
.lg-toast__desc {
  display: block;
  font:
    600 14px/1.4 'PingFang SC',
    sans-serif;
}
.lg-toast__desc {
  font-weight: 400;
  font-size: 12px;
  color: #596778;
  margin-top: 2px;
}
.lg-toast__close,
.lg-toast__action {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
.lg-toast__close {
  width: 25px;
  height: 25px;
  border-radius: 50%;
}
.lg-toast__action {
  font:
    550 12px/1 'PingFang SC',
    sans-serif;
  color: #2e65aa;
}
.lg-toast__close::after,
.lg-toast__action::after {
  border: 0;
}
</style>
