<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="292"
    filename="glass-badge-scenes.vue"
    :code="snippet"
  >
    <div class="bs-grid">
      <!-- 1. 应用图标角标 -->
      <div class="bs-row">
        <span class="bs-label">{{ isEn ? 'App Dock' : '图标角标' }}</span>
        <div class="bs-cell bs-dock">
          <div class="bs-app">
            <span class="bs-app__tile bs-app__tile--sky">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
            <span class="bs-app__badge"><GlassBadge label="Live" color="#0071e3" /></span>
          </div>
          <div class="bs-app">
            <span class="bs-app__tile bs-app__tile--slate">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="m2 17 10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </span>
            <span class="bs-app__badge"><GlassBadge label="New" color="#e11d48" /></span>
          </div>
        </div>
      </div>

      <!-- 2. 行内文案混排 -->
      <div class="bs-row">
        <span class="bs-label">{{ isEn ? 'Inline' : '行内混排' }}</span>
        <div class="bs-cell">
          <p class="bs-inline">
            {{ isEn ? 'Offscreen WebGL2 rendering' : '微信小程序离屏折射' }}
            <GlassBadge label="Beta" color="#0284c7" />
            {{ isEn ? 'ships with automatic fallback.' : '支持 Canvas2D 无感降级。' }}
          </p>
        </div>
      </div>

      <!-- 3. 透光阶梯 -->
      <div class="bs-row bs-row--last">
        <span class="bs-label">{{ isEn ? 'Tint 0.3–1' : '透光阶梯' }}</span>
        <div class="bs-cell bs-tint-cell">
          <div class="bs-ribbon" aria-hidden="true" />
          <div class="bs-tint-list">
            <GlassBadge v-for="t in [0.35, 0.6, 0.85, 1]" :key="t" :label="String(t)" color="#0071e3" :tint="t" />
          </div>
        </div>
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { GlassBadge } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const snippet = `<!-- 图标角标 / 行内混排 / 透光阶梯 -->
<GlassBadge label="Live" color="#0071e3" />
<GlassBadge label="New" color="#e11d48" />
<GlassBadge label="Beta" color="#0284c7" :tint="0.6" />`
</script>

<style scoped>
.bs-grid {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
}

.bs-row {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid rgba(15, 23, 42, 0.055);
}

.bs-row--last {
  border-bottom: 0;
}

.bs-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-3);
}

.bs-cell {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px;
}

.bs-app {
  position: relative;
  display: inline-flex;
}

.bs-app__tile {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.bs-app__tile--sky {
  background: linear-gradient(145deg, #38bdf8 0%, #0071e3 100%);
}

.bs-app__tile--slate {
  background: linear-gradient(145deg, #334155 0%, #0f172a 100%);
}

.bs-app__badge {
  position: absolute;
  top: -8px;
  right: -24px;
}

.bs-inline {
  margin: 0 !important;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  color: var(--vp-c-text-1);
}

.bs-tint-cell {
  position: relative;
  isolation: isolate;
  display: block;
  padding: 6px 0;
}

.bs-ribbon {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 16px;
  transform: translateY(-50%);
  border-radius: 999px;
  z-index: -1;
  background: linear-gradient(90deg, #bae6fd 0%, #60a5fa 55%, #93c5fd 100%);
}

.bs-tint-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

:global(.lg-theme-dark .bs-row),
:global(.dark .bs-row) {
  border-bottom-color: rgba(255, 255, 255, 0.07);
}
</style>
