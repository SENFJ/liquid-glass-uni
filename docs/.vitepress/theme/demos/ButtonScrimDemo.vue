<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="420"
    filename="glass-button-scrim.vue"
    :code="snippet"
  >
    <div class="scrim-card">
      <div class="scrim-discs" aria-hidden="true">
        <span class="scrim-disc scrim-disc--cyan" />
        <span class="scrim-disc scrim-disc--purple" />
        <span class="scrim-disc scrim-disc--pink" />
        <span class="scrim-disc scrim-disc--blue" />
      </div>
      <div class="scrim-veil" aria-hidden="true" />

      <p class="scrim-eyebrow">{{ isEn ? 'TROMSØ · WINTER SEASON' : '特罗姆瑟 · 极光季' }}</p>
      <h3 class="scrim-heading">
        {{ isEn ? 'Chase the northern lights' : '追逐北极光' }}
      </h3>
      <div class="scrim-actions">
        <GlassButton
          size="lg"
          :tint="0.35"
          :label="isEn ? 'Plan the trip' : '规划行程'"
          @click="toast.success(isEn ? 'Trip planner opened' : '已打开极光行程规划')"
        >
          <template #end>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </template>
        </GlassButton>
        <GlassButton
          size="lg"
          :tint="0.15"
          :label="isEn ? 'Watch the film' : '观看影片'"
          @click="toast.show(isEn ? 'Playing preview film' : '正在播放极光预告片')"
        >
          <template #start>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
            </svg>
          </template>
        </GlassButton>
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { GlassButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const snippet = `<div class="hero-scrim">
  <!-- 彩色色盘 + 半透明暗色遮罩 -->
  <GlassButton size="lg" :tint="0.35" label="规划行程">
    <template #end><ArrowRightIcon /></template>
  </GlassButton>
  <GlassButton size="lg" :tint="0.15" label="观看影片">
    <template #start><PlayIcon /></template>
  </GlassButton>
</div>`
</script>

<style scoped>
.scrim-card {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 620px;
  height: 360px;
  padding: 32px;
  box-sizing: border-box;
  border-radius: 26px;
  overflow: hidden;
  background: #0b1030;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
}

.scrim-discs {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
}

.scrim-disc {
  position: absolute;
  border-radius: 999px;
}

.scrim-disc--cyan {
  top: -96px;
  left: -64px;
  width: 320px;
  height: 320px;
  background: #22d3ee;
}

.scrim-disc--purple {
  top: -128px;
  right: 16px;
  width: 288px;
  height: 288px;
  background: #a855f7;
}

.scrim-disc--pink {
  right: -80px;
  bottom: -112px;
  width: 384px;
  height: 384px;
  background: #ec4899;
}

.scrim-disc--blue {
  bottom: -160px;
  left: 96px;
  width: 320px;
  height: 320px;
  background: #1d4ed8;
}

.scrim-veil {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: rgba(0, 0, 0, 0.35);
  pointer-events: none;
}

.scrim-eyebrow {
  margin: 0 !important;
  font-size: 12px;
  line-height: 1.4 !important;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: rgba(255, 255, 255, 0.72);
}

.scrim-heading {
  margin: 8px 0 0 !important;
  max-width: 360px;
  font-size: 36px;
  line-height: 1.08 !important;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: #ffffff;
  border: 0 !important;
  padding: 0 !important;
}

.scrim-actions {
  margin-top: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
