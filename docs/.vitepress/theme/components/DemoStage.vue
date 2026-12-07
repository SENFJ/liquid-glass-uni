<template>
  <div class="lg-demo-stage">
    <div class="lg-demo-toolbar">
      <div class="lg-demo-toolbar__group">
        <span class="lg-demo-toolbar__label">{{ isEn ? 'Backdrop' : '背景底图' }}</span>
        <button
          v-for="item in wallpapers"
          :key="item.value"
          type="button"
          class="lg-pill-btn"
          :class="{ 'lg-pill-btn--active': wallpaper === item.value }"
          @click="selectWallpaper(item.value)"
        >
          {{ isEn ? item.en : item.zh }}
        </button>
      </div>
      <div class="lg-demo-toolbar__group">
        <template v-if="showTempo">
          <span class="lg-demo-toolbar__label">{{ isEn ? 'Tempo' : '节奏' }}</span>
          <button
            type="button"
            class="lg-pill-btn"
            :class="{ 'lg-pill-btn--active': tempo === 'default' }"
            @click="switchTempo('default')"
          >
            {{ isEn ? 'Default' : '标准' }}
          </button>
          <button
            type="button"
            class="lg-pill-btn"
            :class="{ 'lg-pill-btn--active': tempo === 'quick' }"
            @click="switchTempo('quick')"
          >
            {{ isEn ? 'Quick' : '疾速' }}
          </button>
        </template>
        <button type="button" class="lg-pill-btn" @click="toggleLocale">
          {{ lang === 'zh-CN' ? '中文' : 'EN' }}
        </button>
        <span v-if="filename" class="lg-demo-filename">{{ filename }}</span>
      </div>
    </div>

    <div
      class="lg-demo-canvas"
      :class="[
        'lg-demo-canvas--' + wallpaper,
        {
          'lg-theme-dark': isDarkCanvas,
          'lg-demo-canvas--bleed': bleed,
          'lg-demo-canvas--has-footer': hasControls || !!code,
        },
      ]"
      :style="minHeight ? { minHeight: minHeight + 'px' } : undefined"
    >
      <ClientOnly>
        <slot :wallpaper="wallpaper" :dark="isDarkCanvas" />
      </ClientOnly>
    </div>

    <div v-if="hasControls" class="lg-demo-controls">
      <slot name="controls" />
    </div>

    <div v-if="code" class="lg-demo-code-bar">
      <button type="button" class="lg-code-toggle" @click="showCode = !showCode">
        {{ showCode ? (isEn ? 'Hide Code' : '收起完整源码') : (isEn ? 'Show Code' : '查看完整源码') }}
      </button>
      <button v-if="showCode" type="button" class="lg-pill-btn" @click="copyCode">
        {{ copied ? (isEn ? 'Copied!' : '已复制') : (isEn ? 'Copy' : '复制代码') }}
      </button>
    </div>

    <div v-if="code && showCode" class="lg-demo-code-panel">
      <pre><code>{{ code }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useSlots, watch } from 'vue'
import { useData } from 'vitepress'
import { setGlassLocale, setGlassTempo, useGlassTempo, type GlassTempo } from 'liquid-glass-uni/web'

const props = withDefaults(
  defineProps<{
    defaultWallpaper?: 'studio' | 'aurora' | 'ocean' | 'midnight' | 'minimal'
    minHeight?: number
    showTempo?: boolean
    bleed?: boolean
    filename?: string
    code?: string
  }>(),
  { defaultWallpaper: 'aurora', showTempo: false, bleed: false },
)

const slots = useSlots()
const hasControls = computed(() => !!slots.controls)
const { isDark, lang: siteLang } = useData()
const isEn = computed(() => siteLang.value.startsWith('en'))

const wallpapers = [
  { value: 'studio', zh: '纯灰画廊', en: 'Studio' },
  { value: 'aurora', zh: '极光', en: 'Aurora' },
  { value: 'ocean', zh: '海浪条纹', en: 'Ocean' },
  { value: 'midnight', zh: '暗夜霓虹', en: 'Midnight' },
  { value: 'minimal', zh: '极简点阵', en: 'Minimal' },
] as const

const wallpaper = ref<'studio' | 'aurora' | 'ocean' | 'midnight' | 'minimal'>(props.defaultWallpaper)
const manualWallpaper = ref(false)
const tempo = useGlassTempo()
const lang = ref<'zh-CN' | 'en-US'>(siteLang.value.startsWith('en') ? 'en-US' : 'zh-CN')
const showCode = ref(false)
const copied = ref(false)

const isDarkCanvas = computed(
  () => wallpaper.value === 'midnight' || wallpaper.value === 'ocean' || (wallpaper.value === 'studio' && isDark.value),
)

watch(
  isDark,
  (dark) => {
    if (manualWallpaper.value) return
    if (props.defaultWallpaper === 'studio') return
    if (dark) wallpaper.value = 'midnight'
    else wallpaper.value = props.defaultWallpaper
  },
  { immediate: true },
)

function selectWallpaper(next: 'studio' | 'aurora' | 'ocean' | 'midnight' | 'minimal') {
  manualWallpaper.value = true
  wallpaper.value = next
}

function switchTempo(next: GlassTempo) {
  setGlassTempo(next)
}

function toggleLocale() {
  lang.value = lang.value === 'zh-CN' ? 'en-US' : 'zh-CN'
  setGlassLocale(lang.value)
}

async function copyCode() {
  if (!props.code || typeof navigator === 'undefined') return
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  } catch {
    /* ignore clipboard permission error */
  }
}
</script>
