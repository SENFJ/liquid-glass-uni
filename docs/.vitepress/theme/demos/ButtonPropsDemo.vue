<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="390"
    filename="glass-button-matrix.vue"
    :code="snippet"
  >
    <template #default="{ dark }">
      <div class="spec-grid">
        <!-- 1. 材质与语义色调（克制统一的冰川色板） -->
        <div class="spec-row">
          <span class="spec-label">{{ isEn ? 'Material' : '材质语义' }}</span>
          <div class="spec-cell">
            <GlassButton size="md" :tint="0.35" :label="isEn ? 'Clear' : '纯透玻璃'" />
            <GlassButton size="md" material="tinted" color="#0071e3" :label="isEn ? 'Primary' : '品牌主色'" />
            <GlassButton
              size="md"
              material="tinted"
              :color="dark ? '#eef2f7' : '#ffffff'"
              :label="isEn ? 'Porcelain' : '瓷白描边'"
            />
            <GlassButton size="md" material="tinted" color="#e11d48" :label="isEn ? 'Danger' : '警示红'" />
          </div>
        </div>

        <!-- 2. 清透冰川光带上的 tint 0 -> 1 阶梯对比 -->
        <div class="spec-row">
          <span class="spec-label">{{ isEn ? 'Tint 0–1' : '透光阶梯' }}</span>
          <div class="spec-cell spec-cell--tint">
            <div class="spec-glacier-band" aria-hidden="true" />
            <div class="spec-tint-row">
              <GlassButton
                v-for="step in tintSteps"
                :key="step"
                size="md"
                :tint="step"
                :label="String(step)"
                class="spec-tint-btn"
              />
            </div>
          </div>
        </div>

        <!-- 3. 四档标准高度（清透玻璃统一呈现） -->
        <div class="spec-row">
          <span class="spec-label">{{ isEn ? 'Sizes' : '四档尺寸' }}</span>
          <div class="spec-cell spec-cell--sizes">
            <div class="spec-size-glow" aria-hidden="true" />
            <GlassButton size="sm" :tint="0.35" label="sm · 32" />
            <GlassButton size="md" :tint="0.35" label="md · 40" />
            <GlassButton size="lg" :tint="0.35" label="lg · 48" />
            <GlassButton size="xl" :tint="0.35" label="xl · 64" />
          </div>
        </div>

        <!-- 4. 图文与可交互圆形按钮 -->
        <div class="spec-row spec-row--last">
          <span class="spec-label">{{ isEn ? 'Icons' : '图标与圆形' }}</span>
          <div class="spec-cell">
            <GlassButton
              size="md"
              :tint="0.35"
              :label="isEn ? 'Scan QR' : '扫码核销'"
              @click="toast.show(isEn ? 'Scanner ready' : '已呼起扫码器')"
            >
              <template #start>
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M4 7V5a1 1 0 0 1 1-1h2M20 7V5a1 1 0 0 0-1-1h-2M4 17v2a1 1 0 0 0 1 1h2M20 17v2a1 1 0 0 1-1 1h-2M4 12h16" />
                </svg>
              </template>
            </GlassButton>

            <GlassButton
              size="md"
              material="tinted"
              color="#0071e3"
              :label="isEn ? 'Deploy' : '立即发布'"
              @click="toast.success(isEn ? 'Deployment started' : '已开始发布流程')"
            >
              <template #end>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.1"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </template>
            </GlassButton>

            <GlassButton
              size="md"
              :material="liked ? 'tinted' : 'clear'"
              :color="liked ? '#f43f5e' : undefined"
              :tint="0.35"
              round
              :aria-label="isEn ? 'Like' : '点赞'"
              :pressed="liked"
              @click="liked = !liked"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                :fill="liked ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
              </svg>
            </GlassButton>

            <GlassButton
              size="md"
              :material="bookmarked ? 'tinted' : 'clear'"
              :color="bookmarked ? '#0071e3' : undefined"
              :tint="0.35"
              round
              :aria-label="isEn ? 'Bookmark' : '收藏'"
              :pressed="bookmarked"
              @click="toggleBookmark"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                :fill="bookmarked ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </GlassButton>
          </div>
        </div>
      </div>
    </template>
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
const bookmarked = ref(false)
const tintSteps = [0, 0.25, 0.5, 0.75, 1]

function toggleBookmark() {
  bookmarked.value = !bookmarked.value
  toast.show(
    bookmarked.value
      ? isEn.value
        ? 'Saved to collection'
        : '已加入收藏夹'
      : isEn.value
        ? 'Removed from collection'
        : '已取消收藏',
  )
}

const snippet = `<!-- 语义材质与纯白自动描边 -->
<GlassButton size="md" :tint="0.35" label="纯透玻璃" />
<GlassButton size="md" material="tinted" color="#0071e3" label="品牌主色" />
<GlassButton size="md" material="tinted" color="#ffffff" label="瓷白描边" />
<GlassButton size="md" material="tinted" color="#e11d48" label="警示红" />

<!-- 透光度 0 -> 1 阶梯 -->
<GlassButton v-for="t in [0, 0.25, 0.5, 0.75, 1]" :key="t" size="md" :tint="t" :label="String(t)" />

<!-- 四档高度与圆形图标按钮 -->
<GlassButton size="sm" :tint="0.35" label="sm · 32" />
<GlassButton size="xl" :tint="0.35" label="xl · 64" />
<GlassButton size="md" :material="liked ? 'tinted' : 'clear'" color="#f43f5e" round aria-label="点赞" @click="liked = !liked">
  <HeartIcon />
</GlassButton>`
</script>

<style scoped>
.spec-grid {
  width: 100%;
  max-width: 584px;
  display: flex;
  flex-direction: column;
}

.spec-row {
  display: grid;
  grid-template-columns: 74px minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid rgba(15, 23, 42, 0.055);
}

.spec-row:first-child {
  padding-top: 6px;
}

.spec-row--last {
  padding-bottom: 6px;
  border-bottom: 0;
}

.spec-label {
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.01em;
  color: var(--vp-c-text-3);
  white-space: nowrap;
}

.spec-cell {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.spec-cell--tint {
  display: block;
  padding: 6px 0;
}

.spec-glacier-band {
  position: absolute;
  left: 4px;
  right: 4px;
  top: 50%;
  height: 22px;
  transform: translateY(-50%);
  border-radius: 999px;
  z-index: -1;
  pointer-events: none;
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.42) 0px,
      rgba(255, 255, 255, 0.42) 1px,
      transparent 1px,
      transparent 18px
    ),
    linear-gradient(90deg, #bae6fd 0%, #60a5fa 38%, #818cf8 68%, #5eead4 100%);
}

.spec-tint-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.spec-tint-btn {
  width: 68px;
  padding: 0 !important;
}

.spec-cell--sizes {
  padding: 4px 0;
}

.spec-size-glow {
  position: absolute;
  left: 0;
  width: 410px;
  max-width: 92%;
  top: 50%;
  height: 18px;
  transform: translateY(-50%);
  border-radius: 999px;
  z-index: -1;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    rgba(125, 211, 252, 0.06) 0%,
    rgba(125, 211, 252, 0.24) 18%,
    rgba(96, 165, 250, 0.2) 60%,
    rgba(167, 243, 208, 0) 100%
  );
}

:global(.lg-theme-dark .spec-row),
:global(.dark .spec-row) {
  border-bottom-color: rgba(255, 255, 255, 0.065);
}

:global(.lg-theme-dark .spec-glacier-band),
:global(.dark .spec-glacier-band) {
  background:
    repeating-linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.18) 0px,
      rgba(255, 255, 255, 0.18) 1px,
      transparent 1px,
      transparent 18px
    ),
    linear-gradient(90deg, #0284c7 0%, #3b82f6 40%, #6366f1 70%, #14b8a6 100%);
}

:global(.lg-theme-dark .spec-size-glow),
:global(.dark .spec-size-glow) {
  background: linear-gradient(
    90deg,
    rgba(56, 189, 248, 0.04) 0%,
    rgba(56, 189, 248, 0.18) 18%,
    rgba(96, 165, 250, 0.15) 60%,
    rgba(45, 212, 191, 0) 100%
  );
}

@media (max-width: 560px) {
  .spec-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
</style>
