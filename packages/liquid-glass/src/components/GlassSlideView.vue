<template>
  <!-- #ifdef H5 -->
  <view class="lg-marker" aria-hidden="true" />
  <!-- #endif -->
  <!-- #ifdef APP-PLUS -->
  <view class="lg-marker" aria-hidden="true" :payload="config" :change:payload="slideView.update" />
  <!-- #endif -->
</template>
<script lang="ts">
import { defineComponent, markRaw, type PropType } from 'vue'
import type { SlideOptions } from '../render/slide-motion'
// #ifdef H5
import { mountSlide } from '../render/slide-view'
// #endif
export default defineComponent({
  props: { config: { type: Object as PropType<SlideOptions>, required: true } },
  emits: ['confirm'],
  methods: {
    confirm() {
      this.$emit('confirm')
    },
  },
  // #ifdef H5
  data() {
    return { binding: undefined as ReturnType<typeof mountSlide> }
  },
  mounted() {
    const binding = mountSlide(this.$el, this.config, () => this.confirm())
    if (binding) this.binding = markRaw(binding)
  },
  watch: {
    config: {
      handler(value: SlideOptions) {
        this.binding?.update(value)
      },
      flush: 'post',
    },
  },
  beforeUnmount() {
    this.binding?.dispose()
  },
  // #endif
})
</script>
<!-- #ifdef APP-PLUS -->
<script module="slideView" lang="renderjs">
import { mountSlide } from '../render/slide-view'
import { bindAppView } from '../render/app-view'
export default {
  methods: {
    update(value, previous, owner, instance) {
      this._options = value
      if (!value) return
      if (!this._stop && instance?.$el) {
        const marker = instance.$el
        this._stop = bindAppView(marker, () => {
          this._slide = mountSlide(marker, this._options, () => owner.callMethod('confirm'))
        }, () => { this._slide?.dispose(); this._slide = null })
      } else this._slide?.update(value)
    },
  },
}
</script>
<!-- #endif -->
