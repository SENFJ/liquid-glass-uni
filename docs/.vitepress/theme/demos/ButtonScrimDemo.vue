<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="400"
    filename="glass-button-poster.vue"
    :code="snippet"
  >
    <div class="ridge-poster">
      <!-- 原创暮色山脊云海视觉背景：顶部暮蓝夜空 + 暖橙霞光带 + 层叠远山剪影 -->
      <div class="ridge-glow" aria-hidden="true" />
      <div class="ridge-sun" aria-hidden="true" />
      <div class="ridge-hill ridge-hill--far" aria-hidden="true" />
      <div class="ridge-hill ridge-hill--near" aria-hidden="true" />

      <div class="ridge-top">
        <span class="ridge-pill">
          {{ isEn ? 'ALT 2,680M · CLOUD SEA' : '海拔 2,680m · 云海日落' }}
        </span>
      </div>

      <div class="ridge-bottom">
        <h3 class="ridge-title">
          {{ isEn ? 'Dusk over the ridge' : '暮色山脊' }}
        </h3>
        <p class="ridge-sub">
          {{
            isEn
              ? 'Clear glass reads the dark terrain underneath, switches labels to crisp white, and bends the warm horizon glow along its rim.'
              : '透明玻璃自动感知深色山峦背景，将文案与图标反色为亮白，并在边缘折射出霞光暖晕。'
          }}
        </p>

        <div class="ridge-actions">
          <GlassButton
            size="lg"
            :tint="0.28"
            :label="isEn ? 'Start route' : '开始导航'"
            @click="toast.success(isEn ? 'Route guidance started' : '已开启山脊离线导航')"
          >
            <template #end>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </template>
          </GlassButton>

          <GlassButton
            size="lg"
            :tint="0.12"
            :label="saved ? (isEn ? 'Saved' : '已收藏') : isEn ? 'Save trail' : '收藏路线'"
            @click="saved = !saved"
          >
            <template #start>
              <svg width="16" height="16" viewBox="0 0 24 24" :fill="saved ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />
              </svg>
            </template>
          </GlassButton>

          <GlassButton
            size="lg"
            :tint="0.16"
            round
            :aria-label="isEn ? 'Share route' : '分享路线'"
            @click="toast.show(isEn ? 'Share link copied' : '已复制路线分享口令')"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
            </svg>
          </GlassButton>
        </div>
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const saved = ref(false)

const snippet = `<div class="ridge-poster">
  <GlassButton size="lg" :tint="0.28" label="开始导航">
    <template #end><ArrowRightIcon /></template>
  </GlassButton>
  <GlassButton size="lg" :tint="0.12" :label="saved ? '已收藏' : '收藏路线'" @click="saved = !saved" />
  <GlassButton size="lg" :tint="0.16" round aria-label="分享路线"><ShareIcon /></GlassButton>
</div>`
</script>

<style scoped>
.ridge-poster {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 620px;
  height: 352px;
  padding: 26px 30px 30px;
  box-sizing: border-box;
  border-radius: 26px;
  overflow: hidden;
  background-color: #0b132b;
  background-image: linear-gradient(180deg, #0b132b 0%, #1c2541 44%, #3a2d4c 72%, #111827 100%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #ffffff;
}

.ridge-glow {
  position: absolute;
  inset: 0;
  z-index: -3;
  background:
    radial-gradient(ellipse 85% 42% at 68% 62%, rgba(251, 146, 60, 0.72), transparent 72%),
    radial-gradient(ellipse 65% 36% at 24% 48%, rgba(56, 189, 248, 0.34), transparent 70%);
  pointer-events: none;
}

.ridge-sun {
  position: absolute;
  top: 44%;
  right: 16%;
  z-index: -2;
  width: 148px;
  height: 148px;
  border-radius: 999px;
  background: radial-gradient(circle, #fde68a 0%, #fb923c 55%, rgba(251, 146, 60, 0) 76%);
  pointer-events: none;
}

.ridge-hill {
  position: absolute;
  left: -10%;
  right: -10%;
  z-index: -1;
  border-radius: 50% 50% 0 0;
  pointer-events: none;
}

.ridge-hill--far {
  bottom: -48px;
  height: 190px;
  background: linear-gradient(180deg, rgba(49, 46, 129, 0.78) 0%, rgba(15, 23, 42, 0.92) 100%);
  transform: translateX(-12%) rotate(-3deg);
}

.ridge-hill--near {
  bottom: -68px;
  height: 180px;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.88) 0%, #090d16 100%);
  transform: translateX(14%) rotate(4deg);
}

.ridge-top {
  display: flex;
}

.ridge-pill {
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.16);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.9);
}

.ridge-bottom {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ridge-title {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 34px;
  line-height: 1.1 !important;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: #ffffff;
}

.ridge-sub {
  margin: 0 !important;
  max-width: 440px;
  font-size: 13px;
  line-height: 1.55 !important;
  color: rgba(255, 255, 255, 0.78);
}

.ridge-actions {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
</style>
