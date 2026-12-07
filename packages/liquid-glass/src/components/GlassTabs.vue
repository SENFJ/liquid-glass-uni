<template>
  <view
    :class="[
      layout === 'scroll' ? 'lg-tabs-scroll-frame' : 'lg-tabs-contents',
      { 'lg-tabs-scroll-frame--dark': layout === 'scroll' && dark },
    ]"
    :style="controlStyle(size)"
  >
    <view :class="layout === 'scroll' ? 'lg-tabs-viewport' : 'lg-tabs-contents'">
      <view ref="track" class="lg-tabs" :class="['lg-tabs--' + size, 'lg-tabs--' + layout, { 'lg-tabs--dark': dark }]" data-glass-host="">
        <!-- #ifdef APP-PLUS -->
        <view style="display: none" aria-hidden="true" :glassstate="motionState" :change:glassstate="glassView.update" />
        <!-- #endif -->
        <view class="lg-tabs__choices" role="radiogroup" :aria-label="label" @keydown="onKey">
          <button v-for="(option, i) in options" :key="option.value" class="lg-tabs__item"
            :class="{ 'lg-tabs__item--selected': modelValue === option.value }" role="radio"
            :aria-checked="modelValue === option.value" :aria-label="option.label"
            :tabindex="(modelValue === null ? i === 0 : modelValue === option.value) ? 0 : -1"
            :data-glass-value="option.value" hover-class="none" @click="choose(option.value)">
            <view v-if="modelValue === option.value" class="lg-tabs__highlight" data-glass-highlight="" aria-hidden="true" />
            <view v-if="option.icon" class="lg-tabs__icon" :style="iconStyle(option)"
              :data-glass-icon="iconUrl(option)" aria-hidden="true" />
            <text class="lg-tabs__label">{{ option.label }}</text>
          </button>
        </view>
        <button v-if="action" class="lg-tabs__item tab-item--more" role="button" tabindex="0"
          :aria-label="action.label" :aria-haspopup="action.popup" hover-class="none" @click="$emit('action', action.value)">
          <view v-if="action.icon" class="lg-tabs__icon" :style="iconStyle(action)" :data-glass-icon="action.icon" aria-hidden="true" />
          <text class="lg-tabs__label">{{ action.label }}</text>
        </button>
        <!-- #ifdef H5 -->
        <input v-if="name && modelValue !== null" type="hidden" :name="name" :value="modelValue" />
        <!-- #endif -->
      </view>
    </view>
  </view>
</template>

<script lang="ts">
import { computed, defineComponent, onBeforeUnmount, onMounted, ref, watch, type PropType } from 'vue'
import { controlStyle } from '../static/control-size.js'
// #ifdef H5
import { mountTabLens, revealSelectedTab } from './tabLens'
// #endif

type Option = { value: string; label: string; icon?: string; selectedIcon?: string; popup?: 'dialog' | 'menu' | 'listbox' | 'tree' | 'grid' | boolean }
type Flight = { from: string; to: string; remaining: number; time: number }

export default defineComponent({
  name: 'GlassTabs',
  props: {
    options: { type: Array as PropType<readonly Option[]>, required: true },
    modelValue: { type: String as PropType<string | null>, default: null },
    label: { type: String, required: true },
    name: String,
    size: { type: String as PropType<'sm' | 'md' | 'lg'>, default: 'md' },
    layout: { type: String as PropType<'auto' | 'equal' | 'scroll'>, default: 'auto' },
    dark: Boolean,
    action: Object as PropType<Option>,
    flight: Object as PropType<Flight>,
  },
  emits: ['update:modelValue', 'action'],
  setup(props, { emit }) {
    const track = ref()
    const iconUrl = (option: Option) => (option.value === props.modelValue && option.selectedIcon) || option.icon
    const iconStyle = (option: Option) => ({ '--lg-icon': 'url("' + iconUrl(option) + '")' })
    const motionState = computed(() => ({ value: props.modelValue, flight: props.flight, options: props.options }))
    const choose = (key: string) => {
      if (key !== props.modelValue && props.options.some(option => option.value === key)) emit('update:modelValue', key)
    }

    function onKey(event: KeyboardEvent) {
      // #ifdef H5
      const items = props.options
      const index = items.findIndex(item => item.value === props.modelValue)
      const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
      if (!items.length || !keys.includes(event.key)) return
      event.preventDefault()
      let next = (index + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = items.length - 1
      const group = event.currentTarget as HTMLElement
      group.querySelectorAll<HTMLElement>('[role="radio"]')[next]?.focus()
      choose(items[next].value)
      // #endif
    }

    // #ifdef H5
    let lens: ReturnType<typeof mountTabLens>
    let played = -1
    let frame = 0
    function sync() {
      const root = (track.value?.$el ?? track.value) as HTMLElement | undefined
      if (root) revealSelectedTab(root)
      if (!lens) return
      const flight = props.flight
      if (flight && flight.to === props.modelValue && flight.time !== played && Date.now() - flight.time < 720) {
        played = flight.time
        // A cached page becomes visible just after its onShow handler.
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => lens?.replay(flight.from, flight.remaining))
      } else lens.sync(true)
    }
    onMounted(() => {
      const root = (track.value?.$el ?? track.value) as HTMLElement
      lens = mountTabLens(root, choose)
      sync()
    })
    watch(motionState, sync, { flush: 'post' })
    onBeforeUnmount(() => { cancelAnimationFrame(frame); lens?.destroy() })
    // #endif
    return { track, motionState, iconUrl, iconStyle, onKey, choose, controlStyle }
  },
  methods: {
    selectFromView(value: string) { this.choose(value) },
  },
})
</script>

<!-- #ifdef APP-PLUS -->
<script module="glassView" lang="renderjs">
import { mountTabLens, revealSelectedTab } from './tabLens'

import { bindAppView } from '../render/app-view'
export default {
  methods: {
    update(value, previous, owner, instance) {
      this._glassState = value
      if (!this._stop && instance?.$el) {
        const marker = instance.$el
        this._stop = bindAppView(marker, () => {
          this._track = marker.closest('.lg-tabs')
          if (this._track) this._glass = mountTabLens(this._track, key => owner.callMethod('selectFromView', key))
          this.glassSync()
        }, () => {
          cancelAnimationFrame(this._glassFrame || 0)
          this._glass?.destroy()
          this._track = this._glass = null
        })
      } else this.glassSync()
    },
    glassSync() {
      if (!this._track) return
      cancelAnimationFrame(this._glassFrame || 0)
      this._glassFrame = requestAnimationFrame(() => {
        revealSelectedTab(this._track)
        if (!this._glass) return
        const state = this._glassState
        const flight = state?.flight
        if (flight && flight.to === state.value && this._played !== flight.time && Date.now() - flight.time < 720) {
          this._played = flight.time
          this._glass.replay(flight.from, flight.remaining)
        } else this._glass.sync(true)
      })
    },
  },
}
</script>
<!-- #endif -->

<style>
@import '../static/glass-tabs.wxss';
/* #ifndef MP-WEIXIN */
.lg-tabs[data-glass-moving] .lg-tabs__highlight { opacity: 0; }
.lg-tabs[data-glass-moving] .lg-tabs__item { transition: none; }
.lg-tabs[data-glass-traveling] .lg-tabs__item--selected { color: var(--lg-muted); }
/* #endif */
</style>
