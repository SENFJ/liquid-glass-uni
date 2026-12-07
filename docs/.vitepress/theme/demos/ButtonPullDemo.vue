<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="310"
    filename="glass-button-pull.vue"
    :code="snippet"
  >
    <div class="arena-stage">
      <!-- 原创二维坐标点阵靶场：直观参照上下左右任意角度的凝胶牵引与 < 6px 液滴桥接 -->
      <div class="arena-dots" aria-hidden="true" />
      <span class="arena-ring arena-ring--inner" aria-hidden="true" />
      <span class="arena-ring arena-ring--outer" aria-hidden="true" />

      <div class="arena-cluster">
        <div class="arena-row">
          <GlassButton
            size="lg"
            :tint="0.18"
            round
            :aria-label="isEn ? 'Previous' : '上一项'"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </GlassButton>

          <GlassButton
            size="lg"
            :tint="0.18"
            :label="isEn ? 'Drag toward neighbours' : '按住向四周拖拽'"
          />

          <GlassButton
            size="lg"
            material="tinted"
            color="#2563eb"
            round
            :aria-label="isEn ? 'Next' : '下一项'"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </GlassButton>
        </div>

        <div class="arena-compare">
          <GlassButton
            size="md"
            :pull="false"
            :label="isEn ? 'Locked reference (pull=false)' : '锁定对照按钮 (pull=false)'"
          />
        </div>
      </div>
    </div>

    <p class="lg-demo-note">
      {{
        isEn
          ? 'Drag any top button in 360° against the dot grid to feel elastic pull, or pull two buttons within 6 px to watch them fuse.'
          : '在点阵靶场上向任意角度拖动上排按钮可感受凝胶拉伸；将相邻按钮拉近至 6px 以内会自动产生液滴融合。'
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

const snippet = `<!-- 开启弹性牵引与相邻液滴融合（默认 pull=true） -->
<GlassButton size="lg" :tint="0.18" round aria-label="上一项"><ChevronLeft /></GlassButton>
<GlassButton size="lg" :tint="0.18" label="按住向四周拖拽" />
<GlassButton size="lg" material="tinted" color="#2563eb" round aria-label="下一项"><ChevronRight /></GlassButton>

<!-- 关闭拖拽牵引，保持原位 -->
<GlassButton size="md" :pull="false" label="锁定对照按钮 (pull=false)" />`
</script>

<style scoped>
.arena-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 256px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.arena-dots {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background-image: radial-gradient(rgba(15, 23, 42, 0.2) 1.25px, transparent 1.25px);
  background-size: 20px 20px;
  background-position: center;
  mask-image: radial-gradient(ellipse 68% 72% at center, #000 35%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse 68% 72% at center, #000 35%, transparent 80%);
}

.arena-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  transform: translate(-50%, -50%);
  border-radius: 999px;
  border: 1px dashed rgba(37, 99, 235, 0.2);
  pointer-events: none;
}

.arena-ring--inner {
  width: 240px;
  height: 120px;
}

.arena-ring--outer {
  width: 380px;
  height: 196px;
}

.arena-cluster {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.arena-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.arena-compare {
  display: flex;
  justify-content: center;
}

:global(.lg-theme-dark) .arena-dots,
:global(.dark) .arena-dots {
  background-image: radial-gradient(rgba(255, 255, 255, 0.24) 1.25px, transparent 1.25px);
}

:global(.lg-theme-dark) .arena-ring,
:global(.dark) .arena-ring {
  border-color: rgba(96, 165, 250, 0.28);
}
</style>
