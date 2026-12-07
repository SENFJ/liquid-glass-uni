<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="320"
    filename="glass-tabs-platforms.vue"
    :code="snippet"
  >
    <template #default="{ dark }">
      <div class="tabs-hero">
        <!-- 上方：跨端渲染引擎实时状态看板（随透镜切换平滑过渡） -->
        <div class="tabs-hero__readout">
          <div class="tabs-hero__fps-line">
            <span class="tabs-hero__fps">{{ Math.round(displayFps) }}</span>
            <span class="tabs-hero__unit">fps</span>
            <span class="tabs-hero__pill" :style="{ '--accent': activeSpec.accent }">
              <span class="tabs-hero__dot" />
              {{ isEn ? activeSpec.engineEn : activeSpec.engine }}
            </span>
          </div>
          <p class="tabs-hero__desc">
            {{ isEn ? activeSpec.descEn : activeSpec.desc }}
          </p>
          <div class="tabs-hero__metrics">
            <span v-for="m in activeMetrics" :key="m.k" class="tabs-hero__chip">
              <span class="tabs-hero__chip-k">{{ m.k }}</span>
              <strong class="tabs-hero__chip-v">{{ m.v }}</strong>
            </span>
          </div>
        </div>

        <!-- 下方：可点击、可直接按住透镜左右拖拽的分段控制条 -->
        <div class="tabs-hero__bar" :class="{ 'tabs-hero__bar--equal': layout === 'equal' }">
          <GlassTabs
            v-model="current"
            :options="options"
            :label="isEn ? 'Target Platform' : '运行平台'"
            :layout="layout"
            :size="size"
            :dark="dark || forceDark"
          />
        </div>
        <p class="lg-demo-note">
          {{
            isEn
              ? 'Click any segment or drag the glass lens directly across labels to inspect refraction.'
              : '点击选项，或直接按住高亮透镜左右拖拽滑过文字，观察玻璃透镜的实时弯曲折射。'
          }}
        </p>
      </div>
    </template>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in (['sm', 'md', 'lg'] as const)"
            :key="s"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': size === s }"
            @click="size = s"
          >
            {{ s }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Layout' : '布局' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="l in (['auto', 'equal'] as const)"
            :key="l"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': layout === l }"
            @click="layout = l"
          >
            {{ l }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="forceDark" type="checkbox" />
          {{ isEn ? 'Dark track' : '暗色轨道' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { GlassTabs } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

type PlatformKey = 'web' | 'ios' | 'android' | 'wx'
const current = ref<string | null>('web')
const size = ref<'sm' | 'md' | 'lg'>('lg')
const layout = ref<'auto' | 'equal'>('auto')
const forceDark = ref(false)

const specs: Record<
  PlatformKey,
  {
    fps: number
    accent: string
    engine: string
    engineEn: string
    desc: string
    descEn: string
    metrics: [string, string][]
    metricsEn: [string, string][]
  }
> = {
  web: {
    fps: 120,
    accent: '#2563eb',
    engine: 'WebGL2 共享着色器',
    engineEn: 'Shared WebGL2 Shader',
    desc: 'H5 与纯 Vue 3 Web 共享单画布折射管线，完整支持色散与拖拽融合',
    descEn: 'Single shared WebGL2 canvas for H5 & pure Vue 3 Web with full dispersion',
    metrics: [
      ['渲染模式', '单画布合批'],
      ['拖拽延迟', '< 4ms'],
      ['零依赖 Web', 'ESM 按需'],
    ],
    metricsEn: [
      ['Pipeline', 'Shared GPU'],
      ['Drag Latency', '< 4ms'],
      ['Bundle', 'Tree-shakeable'],
    ],
  },
  ios: {
    fps: 120,
    accent: '#7c3aed',
    engine: 'App renderjs 视口层',
    engineEn: 'App renderjs Viewport',
    desc: '透镜与手势全程驻留 renderjs 视图线程，绕开逻辑层通信瓶颈',
    descEn: 'Lens physics runs directly in the renderjs view thread with zero bridge lag',
    metrics: [
      ['物理引擎', '弹簧阻尼'],
      ['手势同步', '零桥接'],
      ['支持特性', '跨页飞行'],
    ],
    metricsEn: [
      ['Physics', 'Spring'],
      ['Gesture', 'Zero-bridge'],
      ['Transition', 'Flight'],
    ],
  },
  android: {
    fps: 90,
    accent: '#059669',
    engine: 'renderjs + 返回键接管',
    engineEn: 'renderjs + Back Guard',
    desc: '自动接管实体返回键并兼容多品牌机型 GPU，低端机平滑降级',
    descEn: 'Integrated hardware back-button dismissal with smooth GPU fallback',
    metrics: [
      ['返回键', '自动接管'],
      ['降级策略', 'CSS 玻璃态'],
      ['高刷适配', '自适应 dt'],
    ],
    metricsEn: [
      ['Back Key', 'Managed'],
      ['Fallback', 'CSS Glass'],
      ['Refresh', 'Adaptive dt'],
    ],
  },
  wx: {
    fps: 60,
    accent: '#07c160',
    engine: '原生 wxcomponents',
    engineEn: 'Native wxcomponents',
    desc: '内置独立微信小程序自定义组件，结合离屏背景采样实现流畅透镜滑动',
    descEn: 'Self-contained WeChat native component with offscreen backdrop sampling',
    metrics: [
      ['组件形态', '原生包内置'],
      ['背景采样', 'useGlassBackdrop'],
      ['样式隔离', 'shared'],
    ],
    metricsEn: [
      ['Component', 'Built-in'],
      ['Backdrop', 'Sampled'],
      ['Isolation', 'Shared'],
    ],
  },
}

const options = computed(() =>
  isEn.value
    ? [
        { value: 'web', label: 'H5 / Web' },
        { value: 'ios', label: 'iOS App' },
        { value: 'android', label: 'Android' },
        { value: 'wx', label: 'WeChat MP' },
      ]
    : [
        { value: 'web', label: 'H5 / Web' },
        { value: 'ios', label: 'iOS App' },
        { value: 'android', label: 'Android' },
        { value: 'wx', label: '微信小程序' },
      ],
)

const activeSpec = computed(() => specs[(current.value as PlatformKey) || 'web'] ?? specs.web)
const activeMetrics = computed(() =>
  (isEn.value ? activeSpec.value.metricsEn : activeSpec.value.metrics).map(([k, v]) => ({ k, v })),
)

const displayFps = ref(activeSpec.value.fps)
let rafId = 0

watch(
  () => activeSpec.value.fps,
  (target) => {
    if (typeof requestAnimationFrame === 'undefined') {
      displayFps.value = target
      return
    }
    cancelAnimationFrame(rafId)
    const start = displayFps.value
    const t0 = performance.now()
    const duration = 320
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / duration)
      const ease = 1 - Math.pow(1 - p, 3)
      displayFps.value = start + (target - start) * ease
      if (p < 1) rafId = requestAnimationFrame(step)
    }
    rafId = requestAnimationFrame(step)
  },
)

onBeforeUnmount(() => {
  if (typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(rafId)
})

const snippet = computed(
  () => `<GlassTabs
  v-model="platform"
  :options="options"
  label="运行平台"
  size="${size.value}"
  layout="${layout.value}"${forceDark.value ? '\n  dark' : ''}
/>`,
)
</script>

<style scoped>
.tabs-hero {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  padding: 6px 0;
}

.tabs-hero__readout {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
}

.tabs-hero__fps-line {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.tabs-hero__fps {
  font-size: 52px;
  line-height: 1;
  font-weight: 650;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}

.tabs-hero__unit {
  font-size: 18px;
  font-weight: 500;
  opacity: 0.52;
  margin-right: 4px;
}

.tabs-hero__pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: color-mix(in srgb, var(--accent) 13%, transparent);
  color: var(--accent);
  transform: translateY(-6px);
}

.tabs-hero__dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: var(--accent);
}

.tabs-hero__desc {
  margin: 0 !important;
  max-width: 440px;
  font-size: 13.5px;
  line-height: 1.55 !important;
  opacity: 0.72;
}

.tabs-hero__metrics {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 2px;
}

.tabs-hero__chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(120, 120, 128, 0.09);
  font-size: 12px;
  line-height: 1.3;
}

.tabs-hero__chip-k {
  opacity: 0.6;
}

.tabs-hero__chip-v {
  font-weight: 600;
}

.tabs-hero__bar {
  display: flex;
  justify-content: center;
  max-width: 100%;
}

.tabs-hero__bar--equal {
  width: 100%;
  max-width: 460px;
}
</style>
