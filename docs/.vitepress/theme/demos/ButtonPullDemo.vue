<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="292"
    filename="glass-button-pull.vue"
    :code="snippet"
  >
    <div class="pull-stage">
      <!-- 干净通透的微距点阵参考场（无切割按钮的干扰虚线框） -->
      <div class="pull-glow" aria-hidden="true" />
      <div class="pull-dots" aria-hidden="true" />

      <div class="pull-layout">
        <div class="pull-group">
          <span class="pull-caption">
            {{ isEn ? 'Elastic pull · drag within 6 px to fuse' : '弹性牵引 · 按住拖动靠近可液滴融合' }}
          </span>
          <div class="pull-row">
            <GlassButton
              size="lg"
              :tint="0.26"
              round
              :aria-label="isEn ? 'Previous' : '上一项'"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </GlassButton>

            <GlassButton
              size="lg"
              :tint="0.28"
              :label="isEn ? 'Drag toward neighbours' : '按住向四周拖拽'"
            />

            <GlassButton
              size="lg"
              material="tinted"
              color="#0071e3"
              round
              :aria-label="isEn ? 'Next' : '下一项'"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </GlassButton>
          </div>
        </div>

        <span class="pull-divider" aria-hidden="true" />

        <div class="pull-group">
          <span class="pull-caption">
            {{ isEn ? 'Locked reference · pull="false"' : '静态对照 · pull="false"' }}
          </span>
          <GlassButton
            size="md"
            :tint="0.45"
            :pull="false"
            :label="isEn ? 'Locked reference (pull=false)' : '锁定对照按钮 (pull=false)'"
          />
        </div>
      </div>
    </div>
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
<GlassButton size="lg" :tint="0.26" round aria-label="上一项"><ChevronLeft /></GlassButton>
<GlassButton size="lg" :tint="0.28" label="按住向四周拖拽" />
<GlassButton size="lg" material="tinted" color="#0071e3" round aria-label="下一项"><ChevronRight /></GlassButton>

<!-- 关闭拖拽牵引，保持原位 -->
<GlassButton size="md" :tint="0.45" :pull="false" label="锁定对照按钮 (pull=false)" />`
</script>

<style scoped>
.pull-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 274px;
  padding: 20px 24px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.pull-glow {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background: radial-gradient(
    ellipse 54% 58% at 50% 38%,
    rgba(186, 230, 253, 0.28) 0%,
    rgba(224, 242, 254, 0.08) 58%,
    transparent 82%
  );
}

.pull-dots {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px);
  background-size: 22px 22px;
  background-position: center;
  mask-image: radial-gradient(ellipse 70% 74% at center, #000 36%, transparent 84%);
  -webkit-mask-image: radial-gradient(ellipse 70% 74% at center, #000 36%, transparent 84%);
}

.pull-layout {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

.pull-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 11px;
}

.pull-caption {
  font-size: 11.5px;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--vp-c-text-3);
}

.pull-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.pull-divider {
  width: 56px;
  height: 1px;
  background: rgba(15, 23, 42, 0.08);
}

:global(.lg-theme-dark .pull-glow),
:global(.dark .pull-glow) {
  background: radial-gradient(
    ellipse 54% 58% at 50% 38%,
    rgba(56, 189, 248, 0.16) 0%,
    rgba(56, 189, 248, 0.04) 58%,
    transparent 82%
  );
}

:global(.lg-theme-dark .pull-dots),
:global(.dark .pull-dots) {
  background-image: radial-gradient(rgba(255, 255, 255, 0.16) 1px, transparent 1px);
}

:global(.lg-theme-dark .pull-divider),
:global(.dark .pull-divider) {
  background: rgba(255, 255, 255, 0.1);
}
</style>
