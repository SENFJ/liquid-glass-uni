<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="420"
    filename="glass-button-matrix.vue"
    :code="snippet"
  >
    <div class="matrix-wrap">
      <!-- 1. 材质与语义色调 -->
      <div class="matrix-row">
        <span class="matrix-label">{{ isEn ? 'Material' : '材质语义' }}</span>
        <div class="matrix-group">
          <GlassButton size="lg" :label="isEn ? 'Clear' : '纯透玻璃'" />
          <GlassButton size="lg" material="tinted" color="#2563eb" :label="isEn ? 'Primary' : '品牌主色'" />
          <GlassButton size="lg" material="tinted" color="#ffffff" :label="isEn ? 'Porcelain' : '瓷白描边'" />
          <GlassButton size="lg" material="tinted" color="#e11d48" :label="isEn ? 'Danger' : '警示红'" />
        </div>
      </div>

      <!-- 2. 连续光谱彩带上的 tint 0 -> 1 阶梯对比 -->
      <div class="matrix-row">
        <span class="matrix-label">{{ isEn ? 'Tint 0–1' : '透光阶梯' }}</span>
        <div class="matrix-spectrum-box">
          <div class="matrix-spectrum-band" aria-hidden="true" />
          <div class="matrix-group matrix-group--spectrum">
            <GlassButton
              v-for="step in tintSteps"
              :key="step"
              size="lg"
              :tint="step"
              :label="String(step)"
              class="matrix-tint-btn"
            />
          </div>
        </div>
      </div>

      <!-- 3. 四档高度尺寸 -->
      <div class="matrix-row">
        <span class="matrix-label">{{ isEn ? 'Sizes' : '四档尺寸' }}</span>
        <div class="matrix-group">
          <GlassButton size="sm" material="tinted" color="#0d9488" label="sm · 32" />
          <GlassButton size="md" material="tinted" color="#0d9488" label="md · 40" />
          <GlassButton size="lg" material="tinted" color="#0d9488" label="lg · 48" />
          <GlassButton size="xl" material="tinted" color="#0d9488" label="xl · 64" />
        </div>
      </div>

      <!-- 4. 图标与可交互圆形按钮 -->
      <div class="matrix-row">
        <span class="matrix-label">{{ isEn ? 'Icons' : '图标与圆形' }}</span>
        <div class="matrix-group">
          <GlassButton size="lg" :label="isEn ? 'Scan QR' : '扫码核销'" @click="toast.show('已呼起扫码器')">
            <template #start>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2M4 12h16" />
              </svg>
            </template>
          </GlassButton>
          <GlassButton
            size="lg"
            material="tinted"
            color="#4f46e5"
            :label="isEn ? 'Deploy' : '立即发布'"
            @click="toast.success('已开始发布流程')"
          >
            <template #end>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </template>
          </GlassButton>
          <GlassButton
            size="lg"
            :material="liked ? 'tinted' : 'clear'"
            :color="liked ? '#f43f5e' : undefined"
            round
            :aria-label="isEn ? 'Like' : '点赞'"
            :pressed="liked"
            @click="liked = !liked"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" :fill="liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
            </svg>
          </GlassButton>
          <GlassButton
            size="lg"
            material="tinted"
            color="#0284c7"
            round
            :aria-label="isEn ? 'Bookmark' : '收藏'"
            @click="toast.show('已加入收藏夹')"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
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
const liked = ref(true)
const tintSteps = [0, 0.25, 0.5, 0.75, 1]

const snippet = `<!-- 语义材质与纯白自动描边 -->
<GlassButton size="lg" label="纯透玻璃" />
<GlassButton size="lg" material="tinted" color="#2563eb" label="品牌主色" />
<GlassButton size="lg" material="tinted" color="#ffffff" label="瓷白描边" />

<!-- 透光度 0 -> 1 阶梯 -->
<GlassButton v-for="t in [0, 0.25, 0.5, 0.75, 1]" :key="t" size="lg" :tint="t" :label="String(t)" />

<!-- 圆形可切换图标按钮 -->
<GlassButton size="lg" :material="liked ? 'tinted' : 'clear'" color="#f43f5e" round aria-label="点赞" @click="liked = !liked">
  <HeartIcon />
</GlassButton>`
</script>

<style scoped>
.matrix-wrap {
  width: 100%;
  max-width: 600px;
  display: flex;
  flex-direction: column;
  gap: 28px;
  padding: 8px 0;
}

.matrix-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
}

.matrix-label {
  width: 68px;
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.matrix-group {
  position: relative;
  isolation: isolate;
  flex: 1;
  min-width: 240px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.matrix-spectrum-box {
  position: relative;
  isolation: isolate;
  flex: 1;
  min-width: 240px;
  padding: 12px 10px;
  border-radius: 18px;
  overflow: hidden;
}

.matrix-spectrum-band {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 28px;
  transform: translateY(-50%);
  border-radius: 999px;
  z-index: -1;
  pointer-events: none;
  background:
    repeating-linear-gradient(
      -55deg,
      rgba(255, 255, 255, 0.22) 0 10px,
      transparent 10px 20px
    ),
    linear-gradient(90deg, #06b6d4 0%, #3b82f6 28%, #8b5cf6 56%, #ec4899 80%, #f97316 100%);
}

.matrix-group--spectrum {
  justify-content: space-between;
}

.matrix-tint-btn {
  width: 74px;
  padding: 0 !important;
}
</style>
