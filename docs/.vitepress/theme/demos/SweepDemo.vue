<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="360"
    filename="glass-sweep-transition.vue"
    :code="snippet"
  >
    <!-- 三套高对比真实海报场景：触发水波转场时整块场景随光学折射波纹切换 -->
    <div class="swp-poster" :class="'swp-poster--' + activeScene.key">
      <div class="swp-poster__mesh" aria-hidden="true" />
      <div class="swp-poster__head">
        <span class="swp-poster__chip">
          {{ isEn ? activeScene.badgeEn : activeScene.badge }}
        </span>
        <span class="swp-poster__count">
          {{ isEn ? `Sweeps: ${waveCount}` : `已转场 ${waveCount} 次` }}
        </span>
      </div>

      <div class="swp-poster__body">
        <h3 class="swp-poster__title">{{ isEn ? activeScene.titleEn : activeScene.title }}</h3>
        <p class="swp-poster__sub">{{ isEn ? activeScene.subEn : activeScene.sub }}</p>
      </div>

      <div class="swp-poster__actions">
        <GlassActionButton
          :label="isEn ? 'Trigger optical sweep' : '触发全屏光学水波转场'"
          :pending-label="isEn ? 'Gathering…' : '蓄能中…'"
          :success-label="isEn ? 'Swept' : '转场完成'"
          :action="quickWork"
          :sweep="{ change: flipWave, from }"
          :reset-after="1100"
        />
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Origin' : '扩散起点' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="f in (['bottom', 'top', 'left', 'right', 'center'] as const)"
            :key="f"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': from === f }"
            @click="from = f"
          >
            {{ f }}
          </button>
        </div>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassActionButton, toast, type SweepFrom } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const scenes = [
  {
    key: 'aurora',
    badge: 'SCENE 01 · 极昼清蓝',
    badgeEn: 'SCENE 01 · ARCTIC DAY',
    title: '晴空棱镜折射',
    titleEn: 'Arctic Prism Daylight',
    sub: '点击按钮触发 View Transition 光学水波，观察折射带横扫屏幕切换至下一幕场景。',
    subEn: 'Press the action button to send a WebGL2 refracting wave across the page into the next scene.',
  },
  {
    key: 'dusk',
    badge: 'SCENE 02 · 暗夜霓虹',
    badgeEn: 'SCENE 02 · MIDNIGHT NEON',
    title: '暮色深空流光',
    titleEn: 'Midnight Neon Horizon',
    sub: '支持从 top / bottom / left / right / center 五个方向发起真实折射波阵面。',
    subEn: 'Launch the refracting wavefront from top, bottom, left, right, or center.',
  },
  {
    key: 'emerald',
    badge: 'SCENE 03 · 翡翠潮汐',
    badgeEn: 'SCENE 03 · EMERALD TIDE',
    title: '深海光学涌浪',
    titleEn: 'Emerald Optical Swell',
    sub: '不支持 View Transition API 的旧浏览器会自动退化为平滑无报错状态切换。',
    subEn: 'Browsers without View Transition API fall back gracefully with zero errors.',
  },
] as const

const from = ref<SweepFrom>('bottom')
const waveCount = ref(0)
const sceneIndex = ref(0)
const activeScene = computed(() => scenes[sceneIndex.value])

const quickWork = () => new Promise((resolve) => setTimeout(resolve, 420))
function flipWave() {
  waveCount.value++
  sceneIndex.value = (sceneIndex.value + 1) % scenes.length
  toast.success(
    isEn.value ? `Optical sweep #${waveCount.value} complete` : `第 ${waveCount.value} 次全屏光学转场完成`,
  )
}

const snippet = computed(
  () => `<GlassActionButton
  label="${isEn.value ? 'Trigger optical sweep' : '触发全屏光学水波转场'}"
  :action="asyncWork"
  :sweep="{ change: switchScene, from: '${from.value}' }"
/>`,
)
</script>

<style scoped>
.swp-poster {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 580px;
  min-height: 280px;
  padding: 24px 26px;
  border-radius: 26px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  color: #ffffff;
  transition: background 0.35s ease;
}

.swp-poster--aurora {
  background: linear-gradient(135deg, #1d4ed8 0%, #3b82f6 48%, #06b6d4 100%);
}

.swp-poster--dusk {
  background: linear-gradient(135deg, #0f172a 0%, #4c1d95 52%, #db2777 100%);
}

.swp-poster--emerald {
  background: linear-gradient(135deg, #064e3b 0%, #0d9488 52%, #34d399 100%);
}

.swp-poster__mesh {
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(circle at 82% 20%, rgba(255, 255, 255, 0.28), transparent 44%),
    radial-gradient(circle at 18% 82%, rgba(255, 255, 255, 0.16), transparent 48%);
  pointer-events: none;
}

.swp-poster__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.swp-poster__chip {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(8px);
}

.swp-poster__count {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  opacity: 0.85;
  font-variant-numeric: tabular-nums;
}

.swp-poster__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.swp-poster__title {
  margin: 0 !important;
  border: 0 !important;
  padding: 0 !important;
  font-size: 26px !important;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #ffffff;
}

.swp-poster__sub {
  margin: 0;
  max-width: 440px;
  font-size: 13px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.86);
}

.swp-poster__actions {
  display: flex;
  align-items: center;
}
</style>
