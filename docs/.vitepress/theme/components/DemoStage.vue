<template>
  <div class="lg-demo-stage">
    <div class="lg-demo-toolbar">
      <div class="lg-demo-toolbar__group">
        <span class="lg-demo-toolbar__label">背景底图</span>
        <button
          v-for="item in wallpapers"
          :key="item.value"
          type="button"
          class="lg-pill-btn"
          :class="{ 'lg-pill-btn--active': wallpaper === item.value }"
          @click="wallpaper = item.value"
        >
          {{ item.label }}
        </button>
      </div>
      <div class="lg-demo-toolbar__group">
        <template v-if="showTempo">
          <span class="lg-demo-toolbar__label">节奏</span>
          <button
            type="button"
            class="lg-pill-btn"
            :class="{ 'lg-pill-btn--active': tempo === 'default' }"
            @click="switchTempo('default')"
          >
            标准
          </button>
          <button
            type="button"
            class="lg-pill-btn"
            :class="{ 'lg-pill-btn--active': tempo === 'quick' }"
            @click="switchTempo('quick')"
          >
            疾速
          </button>
        </template>
        <button type="button" class="lg-pill-btn" @click="toggleLocale">
          {{ lang === 'zh-CN' ? '中文' : 'EN' }}
        </button>
      </div>
    </div>

    <div
      class="lg-demo-canvas"
      :class="'lg-demo-canvas--' + wallpaper"
      :style="minHeight ? { minHeight: minHeight + 'px' } : undefined"
    >
      <ClientOnly>
        <slot :wallpaper="wallpaper" :dark="wallpaper === 'midnight' || wallpaper === 'ocean'" />
      </ClientOnly>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { setGlassLocale, setGlassTempo, useGlassTempo, type GlassTempo } from 'liquid-glass-uni/web'

const props = withDefaults(
  defineProps<{
    defaultWallpaper?: 'aurora' | 'ocean' | 'midnight' | 'minimal'
    minHeight?: number
    showTempo?: boolean
  }>(),
  { defaultWallpaper: 'aurora', showTempo: false },
)

const wallpapers = [
  { value: 'aurora', label: '极光' },
  { value: 'ocean', label: '海浪条纹' },
  { value: 'midnight', label: '暗夜霓虹' },
  { value: 'minimal', label: '极简点阵' },
] as const

const wallpaper = ref<'aurora' | 'ocean' | 'midnight' | 'minimal'>(props.defaultWallpaper)
const tempo = useGlassTempo()
const lang = ref<'zh-CN' | 'en-US'>('zh-CN')

function switchTempo(next: GlassTempo) {
  setGlassTempo(next)
}

function toggleLocale() {
  lang.value = lang.value === 'zh-CN' ? 'en-US' : 'zh-CN'
  setGlassLocale(lang.value)
}
</script>
