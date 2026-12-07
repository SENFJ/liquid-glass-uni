<template>
  <!-- #ifdef H5 -->
  <view ref="marker" class="lg-marker" aria-hidden="true" />
  <!-- #endif -->
  <!-- #ifdef APP-PLUS -->
  <view class="lg-marker" aria-hidden="true" :optics="settings" :change:optics="glass.update" />
  <!-- #endif -->
  <!-- #ifdef MP-WEIXIN -->
  <GlassControlNative v-if="control" :config="control" @drawn="onNativeDraw" />
  <GlassMaterialNative v-else-if="!settings.disabled && settings.kind !== 'accordion' && settings.kind !== 'lens'" :config="settings" @drawn="onNativeDraw" />
  <view v-else class="lg-marker" aria-hidden="true" />
  <!-- #endif -->
  <!-- #ifndef H5 || APP-PLUS || MP-WEIXIN -->
  <view class="lg-marker" aria-hidden="true" />
  <!-- #endif -->
</template>
<script setup lang="ts">
defineOptions({
  // #ifdef MP-WEIXIN
  options: { virtualHost: true, styleIsolation: 'shared' },
  // #endif
  // #ifdef APP-PLUS
  methods: {
    selectFromView(value: string) { this.$emit('select', value) },
    surfaceRetracted(id: number) { this.$emit('retracted', id) },
  },
  // #endif
})

import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Optic } from '../render/host'
// #ifdef H5
import { attachOptic } from '../render/host'
// #endif
// #ifdef MP-WEIXIN
import GlassControlNative from './GlassControlNative.vue'
import type { ControlConfig } from '../render/controls/specs'
import GlassMaterialNative from './GlassMaterialNative.vue'
// #endif
const props = withDefaults(
  defineProps<{
    config?: Optic
    material?: 'clear' | 'tinted'
    tint?: number
    blur?: number
    backdrop?: string
    live?: boolean
    swell?: boolean
    disabled?: boolean
    pull?: boolean
  }>(),
  { swell: true, pull: true },
)
const emit = defineEmits<{ select: [value: string]; drawn: [boolean]; retracted: [id: number] }>()
const settings = computed(() => ({
  swell: props.swell,
  pull: props.pull,
  ...(props.material ? { material: props.material } : {}),
  ...(props.tint == null ? {} : { tint: props.tint }),
  ...(props.blur == null ? {} : { blur: props.blur }),
  ...(props.backdrop ? { backdrop: props.backdrop } : {}),
  ...(props.live ? { live: true } : {}),
  ...(props.disabled ? { disabled: true } : {}),
  ...props.config,
}))
const marker = ref()
const select = (value: string) => emit('select', value)
defineExpose({ select })
// #ifdef H5
let layer: ReturnType<typeof attachOptic>
onMounted(() => {
  const el = marker.value?.$el ?? marker.value
  if (el) layer = attachOptic(el, settings.value, select, (id) => emit('retracted', id))
})
watch(settings, (value) => layer?.update(value), { flush: 'post', deep: true })
onBeforeUnmount(() => layer?.dispose())
// #endif
// #ifdef MP-WEIXIN
const control = computed(() => {
  const v: Optic = settings.value
  return v.kind === 'slider' || v.kind === 'switch' || v.kind === 'checkbox'
    ? ({ ...v, kind: v.kind, swell: typeof v.swell === 'number' ? v.swell : undefined } as ControlConfig)
    : undefined
})
function onNativeDraw(ready: boolean) {
  emit('drawn', ready)
}
// #endif
</script>
<!-- #ifdef APP-PLUS -->
<script module="glass" lang="renderjs">
import { attachOptic } from '../render/host'
import { bindAppView } from '../render/app-view'
export default {
  methods: {
    update(config, previous, owner, instance) {
      if (!config) return
      this._config = config
      if (!this._stop && instance?.$el) {
        const marker = instance.$el
        this._stop = bindAppView(marker, () => {
          this._binding = attachOptic(marker, this._config,
            value => owner.callMethod('selectFromView', value),
            id => owner.callMethod('surfaceRetracted', id))
        }, () => { this._binding?.dispose(); this._binding = null })
      } else this._binding?.update(config)
    },
  },
}
</script>
<!-- #endif -->
<style>
.lg-marker {
  display: none;
}
</style>
