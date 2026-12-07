<template>
  <div class="lg-demo-stage" :class="{ 'lg-demo-stage--code-open': showCode && !!code }">
    <div class="lg-demo-toolbar">
      <div class="lg-demo-toolbar__left">
        <div class="lg-swatch-group" role="group" :aria-label="isEn ? 'Backdrop wallpaper' : '背景底图'">
          <button
            v-for="item in wallpapers"
            :key="item.value"
            type="button"
            class="lg-swatch"
            :class="['lg-swatch--' + item.value, { 'lg-swatch--active': wallpaper === item.value }]"
            :title="isEn ? item.en : item.zh"
            :aria-label="isEn ? item.en : item.zh"
            :aria-pressed="wallpaper === item.value"
            :data-tooltip="isEn ? item.en : item.zh"
            @click="selectWallpaper(item.value)"
          />
        </div>

        <span v-if="filename" class="lg-toolbar-divider" aria-hidden="true" />

        <span v-if="filename" class="lg-demo-filename" :title="filename">
          <svg
            class="lg-demo-filename__icon"
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          <span class="lg-demo-filename__text">{{ filename }}</span>
        </span>
      </div>

      <div class="lg-demo-toolbar__right">
        <div
          v-if="showTempo"
          class="lg-segmented"
          role="group"
          :aria-label="isEn ? 'Animation tempo' : '动画节奏'"
        >
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': tempo === 'default' }"
            @click="switchTempo('default')"
          >
            {{ isEn ? 'Default' : '标准' }}
          </button>
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': tempo === 'quick' }"
            @click="switchTempo('quick')"
          >
            {{ isEn ? 'Quick' : '疾速' }}
          </button>
        </div>

        <button
          type="button"
          class="lg-tool-btn lg-tool-btn--locale"
          :title="isEn ? 'Switch component locale' : '切换组件语言'"
          @click="toggleLocale"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.9"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M2 12h20" />
            <path
              d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"
            />
          </svg>
          <span>{{ lang === 'zh-CN' ? '中文' : 'EN' }}</span>
        </button>

        <template v-if="code">
          <span class="lg-toolbar-divider" aria-hidden="true" />

          <button
            type="button"
            class="lg-icon-btn"
            :class="{ 'lg-icon-btn--copied': copied }"
            :title="copied ? (isEn ? 'Copied!' : '已复制') : isEn ? 'Copy code' : '复制代码'"
            :aria-label="copied ? (isEn ? 'Copied!' : '已复制') : isEn ? 'Copy code' : '复制代码'"
            @click="copyCode"
          >
            <svg
              v-if="!copied"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <svg
              v-else
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>

          <button
            type="button"
            class="lg-tool-btn lg-code-toggle"
            :class="{ 'lg-code-toggle--active': showCode }"
            :aria-expanded="showCode"
            :aria-label="
              showCode ? (isEn ? 'Hide Code' : '收起完整源码') : isEn ? 'Show Code' : '查看完整源码'
            "
            :title="showCode ? (isEn ? 'Hide Code' : '收起完整源码') : isEn ? 'Show Code' : '查看完整源码'"
            @click="toggleCode"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="16 18 22 12 16 6" />
              <polyline points="8 6 2 12 8 18" />
            </svg>
            <span>{{ showCode ? (isEn ? 'Hide' : '收起') : isEn ? 'Code' : '源码' }}</span>
          </button>
        </template>
      </div>
    </div>

    <div
      class="lg-demo-canvas"
      :class="[
        'lg-demo-canvas--' + wallpaper,
        {
          'lg-theme-dark': isDarkCanvas,
          'lg-demo-canvas--bleed': bleed,
          'lg-demo-canvas--has-footer': hasControls || (!!code && showCode),
        },
      ]"
      :style="minHeight ? { minHeight: minHeight + 'px' } : undefined"
    >
      <ClientOnly>
        <slot :wallpaper="wallpaper" :dark="isDarkCanvas" />
      </ClientOnly>
    </div>

    <div
      v-if="hasControls"
      class="lg-demo-controls"
      :class="{ 'lg-demo-controls--has-code': !!code && showCode }"
    >
      <slot name="controls" />
    </div>

    <Transition name="lg-code-drawer">
      <div v-if="code && showCode" class="lg-demo-code-panel">
        <div class="lg-demo-code-head">
          <div class="lg-demo-code-meta">
            <span class="lg-demo-code-lang">{{ displayLang }}</span>
            <span v-if="filename" class="lg-demo-code-file">{{ filename }}</span>
            <span v-if="hasControls" class="lg-demo-code-live">
              <span class="lg-demo-code-live__dot" aria-hidden="true" />
              {{ isEn ? 'Live sync' : '实时联动' }}
            </span>
          </div>
          <button
            type="button"
            class="lg-code-copy-btn"
            :class="{ 'lg-code-copy-btn--copied': copied }"
            @click="copyCode"
          >
            <svg
              v-if="!copied"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <svg
              v-else
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>{{ copied ? (isEn ? 'Copied' : '已复制') : isEn ? 'Copy' : '复制代码' }}</span>
          </button>
        </div>

        <div class="lg-demo-code-body">
          <ClientOnly>
            <ShikiMagicMove
              v-if="highlighter"
              :key="shikiTheme + ':' + detectedLang"
              :highlighter="highlighter"
              :lang="detectedLang"
              :theme="shikiTheme"
              :code="code"
              :options="magicMoveOptions"
            />
            <pre v-else class="lg-demo-code-fallback"><code>{{ code }}</code></pre>
            <template #fallback>
              <pre class="lg-demo-code-fallback"><code>{{ code }}</code></pre>
            </template>
          </ClientOnly>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useSlots,
  watch,
} from 'vue'
import { useData } from 'vitepress'
import type { HighlighterCore } from 'shiki/core'
import { setGlassLocale, setGlassTempo, useGlassTempo, type GlassTempo } from 'liquid-glass-uni/web'
import { detectSnippetLang, getDemoHighlighter } from '../utils/shiki'

const ShikiMagicMove = defineAsyncComponent(() =>
  import('@shikijs/magic-move/vue').then((m) => m.ShikiMagicMove),
)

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
  { value: 'studio', zh: '清透瓷白', en: 'Porcelain' },
  { value: 'minimal', zh: '极简细格', en: 'Grid' },
  { value: 'aurora', zh: '晴空冰蓝', en: 'Glacier' },
  { value: 'ocean', zh: '静海暮蓝', en: 'Deep Blue' },
  { value: 'midnight', zh: '墨夜纯黑', en: 'Obsidian' },
] as const

const wallpaper = ref<'studio' | 'aurora' | 'ocean' | 'midnight' | 'minimal'>(props.defaultWallpaper)
const manualWallpaper = ref(false)
const tempo = useGlassTempo()
const lang = ref<'zh-CN' | 'en-US'>(siteLang.value.startsWith('en') ? 'en-US' : 'zh-CN')
const showCode = ref(false)
const copied = ref(false)
const highlighter = shallowRef<HighlighterCore | null>(null)

let copyTimer: ReturnType<typeof setTimeout> | null = null
let warmupCancelled = false

const shikiTheme = computed(() => (isDark.value ? 'github-dark' : 'github-light'))
const detectedLang = computed(() => (props.code ? detectSnippetLang(props.code) : 'vue-html'))
const displayLang = computed(() => (detectedLang.value === 'ts' ? 'TS' : 'VUE'))
const magicMoveOptions = {
  duration: 360,
  stagger: 0.25,
  lineNumbers: true,
  animateContainer: true,
}

const isDarkCanvas = computed(
  () =>
    wallpaper.value === 'midnight' ||
    wallpaper.value === 'ocean' ||
    (wallpaper.value === 'studio' && isDark.value),
)

function syncDarkWallpaper(dark: boolean) {
  if (manualWallpaper.value) return
  if (props.defaultWallpaper === 'studio') return
  const next = dark ? 'midnight' : props.defaultWallpaper
  if (wallpaper.value !== next) {
    wallpaper.value = next
    void nextTick(() => {
      if (typeof window !== 'undefined') window.dispatchEvent(new Event('resize'))
    })
  }
}

watch(isDark, syncDarkWallpaper)

async function ensureHighlighter() {
  if (highlighter.value || typeof window === 'undefined') return
  try {
    const instance = await getDemoHighlighter()
    if (!warmupCancelled) {
      highlighter.value = instance
    }
  } catch {
    /* keep plain fallback if highlighter fails */
  }
}

onMounted(() => {
  syncDarkWallpaper(isDark.value)
  if (!props.code) return
  const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback
  if (typeof idle === 'function') {
    idle(() => {
      void ensureHighlighter()
    })
  } else {
    setTimeout(() => {
      void ensureHighlighter()
    }, 240)
  }
})

onBeforeUnmount(() => {
  warmupCancelled = true
  if (copyTimer) clearTimeout(copyTimer)
})

function selectWallpaper(next: 'studio' | 'aurora' | 'ocean' | 'midnight' | 'minimal') {
  manualWallpaper.value = true
  wallpaper.value = next
  void nextTick(() => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('resize'))
    }
  })
}

function switchTempo(next: GlassTempo) {
  setGlassTempo(next)
}

function toggleLocale() {
  lang.value = lang.value === 'zh-CN' ? 'en-US' : 'zh-CN'
  setGlassLocale(lang.value)
}

function toggleCode() {
  showCode.value = !showCode.value
  if (showCode.value) {
    void ensureHighlighter()
  }
}

async function copyCode() {
  if (!props.code || typeof navigator === 'undefined') return
  try {
    await navigator.clipboard.writeText(props.code)
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 1600)
  } catch {
    /* ignore clipboard permission error */
  }
}
</script>
