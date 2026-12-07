<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="280"
    filename="glass-button-pull.vue"
    :code="snippet"
  >
    <div class="pull-stage">
      <!-- 61 道精密标尺刻度线，直观参照按住拖拽时的凝胶拉伸与相邻液滴融合 -->
      <div class="pull-ruler" aria-hidden="true">
        <span
          v-for="tick in ticks"
          :key="tick.id"
          class="pull-tick"
          :style="{ height: tick.height + 'px', opacity: tick.opacity }"
        />
      </div>

      <GlassButton
        size="lg"
        :tint="0.2"
        round
        :aria-label="isEn ? 'Add' : '添加'"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </GlassButton>

      <GlassButton
        size="lg"
        :tint="0.2"
        :label="isEn ? 'Hold and drag' : '按住并拖动'"
      />

      <GlassButton
        size="lg"
        material="tinted"
        color="#171717"
        round
        :aria-label="isEn ? 'Record' : '语音'"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <rect x="9" y="2" width="6" height="12" rx="3" />
          <path d="M5 10a7 7 0 0 0 14 0M12 19v3" />
        </svg>
      </GlassButton>
    </div>
    <p class="lg-demo-note">
      {{
        isEn
          ? 'Hold any button and drag it toward its neighbour — under 6 px they melt into one liquid body.'
          : '按住任意圆形或胶囊按钮向相邻按钮方向拖动：间距小于 6px 时，两块玻璃会自动融合成一体。'
      }}
    </p>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { GlassButton } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const TICKS = 61
const ticks = Array.from({ length: TICKS }, (_, i) => ({
  id: i,
  height: i % 10 === 0 ? 112 : i % 5 === 0 ? 80 : 40,
  opacity: Math.min(1, (1 - Math.abs(i - (TICKS - 1) / 2) / ((TICKS - 1) / 2)) / 0.4),
}))

const snippet = `<GlassButton size="lg" :tint="0.2" round aria-label="添加"><PlusIcon /></GlassButton>
<GlassButton size="lg" :tint="0.2" label="按住并拖动" />
<GlassButton size="lg" material="tinted" color="#171717" round aria-label="语音"><MicIcon /></GlassButton>`
</script>

<style scoped>
.pull-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 244px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  overflow: hidden;
}

.pull-ruler {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 7px;
  pointer-events: none;
}

.pull-tick {
  width: 1px;
  background: rgba(0, 0, 0, 0.16);
}

:global(.lg-theme-dark) .pull-tick,
:global(.dark) .pull-tick {
  background: rgba(255, 255, 255, 0.2);
}
</style>
