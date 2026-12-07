<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="320"
    filename="glass-tabs-studio.vue"
    :code="snippet"
  >
    <template #default="{ dark }">
      <div class="tabs-studio">
        <!-- 光影模式取景器预览卡片 -->
        <div class="studio-viewfinder" :style="{ background: activeScene.bg }">
          <span class="studio-orb studio-orb--a" :style="{ background: activeScene.orbA }" aria-hidden="true" />
          <span class="studio-orb studio-orb--b" :style="{ background: activeScene.orbB }" aria-hidden="true" />
          <span class="studio-corner studio-corner--tl" aria-hidden="true" />
          <span class="studio-corner studio-corner--tr" aria-hidden="true" />
          <span class="studio-corner studio-corner--bl" aria-hidden="true" />
          <span class="studio-corner studio-corner--br" aria-hidden="true" />

          <div class="studio-hud">
            <span class="studio-tag">{{ isEn ? activeScene.tagEn : activeScene.tag }}</span>
            <span class="studio-meta">{{ activeScene.meta }}</span>
          </div>
          <p class="studio-caption">
            {{ isEn ? activeScene.titleEn : activeScene.title }}
            <span v-if="lutIndex > 0" class="studio-lut">· LUT #{{ lutIndex }}</span>
          </p>
        </div>

        <!-- 带 SVG Mask 图标与右侧独立 action 按钮的 GlassTabs -->
        <GlassTabs
          v-model="mode"
          :options="modeOptions"
          :action="lutAction"
          :label="isEn ? 'Lighting Mode' : '光影模式'"
          size="lg"
          :dark="dark"
          @action="cycleLut"
        />
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassTabs, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

function svgMask(path: string) {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`,
  )}`
}

const ICONS = {
  portrait: svgMask('<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
  night: svgMask('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
  macro: svgMask('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  cinema: svgMask('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14"/>'),
  spark: svgMask('<path d="M12 3v18M3 12h18"/>'),
}

type ModeKey = 'portrait' | 'night' | 'macro' | 'cinema'
const mode = ref<string | null>('portrait')
const lutIndex = ref(0)

const scenes: Record<
  ModeKey,
  { bg: string; orbA: string; orbB: string; tag: string; tagEn: string; meta: string; title: string; titleEn: string }
> = {
  portrait: {
    bg: 'linear-gradient(135deg, #2b1820 0%, #5c2434 55%, #b45340 100%)',
    orbA: 'rgba(251, 191, 36, 0.55)',
    orbB: 'rgba(244, 114, 182, 0.45)',
    tag: '暖金柔光',
    tagEn: 'WARM BOKEH',
    meta: 'f/1.4 · 1/125s · ISO 100',
    title: '人像浅景深镜头',
    titleEn: 'Portrait Shallow Depth',
  },
  night: {
    bg: 'linear-gradient(135deg, #090d24 0%, #172554 52%, #0f4c5c 100%)',
    orbA: 'rgba(56, 189, 248, 0.52)',
    orbB: 'rgba(139, 92, 246, 0.48)',
    tag: '暗光长曝',
    tagEn: 'NIGHT VISION',
    meta: 'f/1.8 · 1/15s · ISO 1600',
    title: '城市夜景极光',
    titleEn: 'Low-Light Aurora',
  },
  macro: {
    bg: 'linear-gradient(135deg, #0b241d 0%, #065f46 54%, #10b981 100%)',
    orbA: 'rgba(163, 230, 53, 0.48)',
    orbB: 'rgba(45, 212, 191, 0.46)',
    tag: '超近微距',
    tagEn: 'MACRO OPTICS',
    meta: 'f/2.8 · 1/250s · 1:1',
    title: '露珠焦外折射',
    titleEn: 'Dewdrop Macro',
  },
  cinema: {
    bg: 'linear-gradient(135deg, #0f172a 0%, #155e75 50%, #c2410c 100%)',
    orbA: 'rgba(251, 146, 60, 0.55)',
    orbB: 'rgba(34, 211, 238, 0.48)',
    tag: '电影宽银幕',
    tagEn: 'ANAMORPHIC',
    meta: '24fps · 2.39:1 · T2.0',
    title: '青橙变形光晕',
    titleEn: 'Teal & Amber Flare',
  },
}

const activeScene = computed(() => scenes[(mode.value as ModeKey) || 'portrait'] ?? scenes.portrait)

const modeOptions = computed(() => [
  { value: 'portrait', label: isEn.value ? 'Portrait' : '人像', icon: ICONS.portrait },
  { value: 'night', label: isEn.value ? 'Night' : '夜景', icon: ICONS.night },
  { value: 'macro', label: isEn.value ? 'Macro' : '微距', icon: ICONS.macro },
  { value: 'cinema', label: isEn.value ? 'Cinema' : '电影', icon: ICONS.cinema },
])

const lutAction = computed(() => ({
  value: 'lut',
  label: isEn.value ? 'LUT' : '调色',
  icon: ICONS.spark,
}))

function cycleLut() {
  lutIndex.value = (lutIndex.value + 1) % 4
  toast.show(
    lutIndex.value === 0
      ? isEn.value
        ? 'Reset to default colour profile'
        : '已恢复默认色彩配置'
      : isEn.value
        ? `Applied Cinema LUT #${lutIndex.value}`
        : `已应用电影调色 LUT #${lutIndex.value}`,
  )
}

const snippet = `<GlassTabs
  v-model="mode"
  :options="[
    { value: 'portrait', label: '人像', icon: portraitSvg },
    { value: 'night', label: '夜景', icon: nightSvg },
    { value: 'macro', label: '微距', icon: macroSvg },
    { value: 'cinema', label: '电影', icon: cinemaSvg },
  ]"
  :action="{ value: 'lut', label: '调色', icon: plusSvg }"
  size="lg"
  label="光影模式"
  @action="onApplyLut"
/>`
</script>

<style scoped>
.tabs-studio {
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
}

.studio-viewfinder {
  position: relative;
  width: 100%;
  max-width: 440px;
  height: 152px;
  padding: 18px 20px;
  box-sizing: border-box;
  border-radius: 22px;
  overflow: hidden;
  color: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: background 0.45s ease;
}

.studio-orb {
  position: absolute;
  border-radius: 999px;
  filter: blur(26px);
  pointer-events: none;
  transition: background 0.45s ease;
}

.studio-orb--a {
  width: 150px;
  height: 150px;
  top: -36px;
  right: 18px;
}

.studio-orb--b {
  width: 130px;
  height: 130px;
  bottom: -44px;
  left: 24px;
}

.studio-corner {
  position: absolute;
  width: 12px;
  height: 12px;
  border-color: rgba(255, 255, 255, 0.42);
  border-style: solid;
  pointer-events: none;
}

.studio-corner--tl {
  top: 12px;
  left: 12px;
  border-width: 1.5px 0 0 1.5px;
  border-radius: 3px 0 0 0;
}

.studio-corner--tr {
  top: 12px;
  right: 12px;
  border-width: 1.5px 1.5px 0 0;
  border-radius: 0 3px 0 0;
}

.studio-corner--bl {
  bottom: 12px;
  left: 12px;
  border-width: 0 0 1.5px 1.5px;
  border-radius: 0 0 0 3px;
}

.studio-corner--br {
  bottom: 12px;
  right: 12px;
  border-width: 0 1.5px 1.5px 0;
  border-radius: 0 0 3px 0;
}

.studio-hud {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.studio-tag {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.studio-meta {
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  opacity: 0.82;
}

.studio-caption {
  position: relative;
  z-index: 1;
  margin: 0 !important;
  font-size: 20px;
  line-height: 1.25 !important;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.studio-lut {
  font-size: 13px;
  font-weight: 500;
  opacity: 0.8;
}
</style>
