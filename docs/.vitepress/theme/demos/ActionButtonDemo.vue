<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    show-tempo
    :min-height="288"
    filename="glass-action-button-merge.vue"
    :code="snippet"
  >
    <div class="ab-stage">
      <div class="ab-glow" aria-hidden="true" />
      <div class="ab-grid" aria-hidden="true" />

      <div class="ab-center">
        <div class="ab-row">
          <GlassActionButton
            ref="primaryRef"
            :label="isEn ? 'Deploy to production' : '发布至生产环境'"
            :pending-label="isEn ? 'Deploying…' : '正在发布…'"
            :success-label="isEn ? 'Deployed' : '已上线'"
            :material="material"
            :size="size"
            :tint="tint"
            :style="material === 'tinted' ? { '--glass-color': '#0071e3' } : undefined"
            :action="okAction"
            :reset-after="2000"
            @success="toast.success(isEn ? 'Production build live' : '新版本已发布上线')"
          />

          <GlassActionButton
            ref="retryRef"
            :label="isEn ? 'Retry demo' : '重试演示'"
            :pending-label="isEn ? 'Connecting…' : '连接中…'"
            :success-label="isEn ? 'Recovered' : '已恢复'"
            :error-label="isEn ? 'Retry' : '点我重试'"
            material="clear"
            :size="size"
            :tint="0.35"
            :action="failOnce"
            :reset-after="2000"
            @error="toast.error(isEn ? 'Timed out — press again to retry' : '首次超时，再次点击即可重试')"
            @success="toast.success(isEn ? 'Recovered cleanly' : '重试成功，已恢复')"
          />
        </div>

        <button type="button" class="ab-reset" @click="resetAll">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.1"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span>{{ isEn ? 'Start over' : '重新演示' }}</span>
        </button>
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Material' : '材质' }}</label>
        <div class="lg-segmented" role="group">
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': material === 'tinted' }"
            @click="material = 'tinted'"
          >
            tinted
          </button>
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': material === 'clear' }"
            @click="material = 'clear'"
          >
            clear
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in sizes"
            :key="s"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': size === s }"
            @click="size = s"
          >
            {{ s }}
          </button>
        </div>
      </div>

      <div v-if="material === 'clear'" class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0.1" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassActionButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const sizes = ['sm', 'md', 'lg'] as const
const material = ref<'clear' | 'tinted'>('tinted')
const size = ref<(typeof sizes)[number]>('lg')
const tint = ref(0.45)

const primaryRef = ref<{ reset: () => void } | null>(null)
const retryRef = ref<{ reset: () => void } | null>(null)

let failAttempt = 0

const okAction = () => new Promise((resolve) => setTimeout(resolve, 900))

function failOnce() {
  failAttempt += 1
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (failAttempt % 2 === 1) reject(new Error('timeout'))
      else resolve(true)
    }, 650)
  })
}

function resetAll() {
  primaryRef.value?.reset()
  retryRef.value?.reset()
}

const snippet = computed(
  () => `<GlassActionButton
  label="${isEn.value ? 'Deploy to production' : '发布至生产环境'}"
  material="${material.value}"
  size="${size.value}"${material.value === 'clear' ? `\n  :tint="${tint.value}"` : ''}
  :action="deploy"
  :reset-after="2000"
/>`,
)
</script>

<style scoped>
.ab-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 268px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.ab-glow {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background: radial-gradient(
    ellipse 56% 58% at 50% 48%,
    rgba(186, 230, 253, 0.26) 0%,
    transparent 76%
  );
}

.ab-grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(rgba(15, 23, 42, 0.13) 1px, transparent 1px);
  background-size: 22px 22px;
  background-position: center;
  mask-image: radial-gradient(ellipse 68% 72% at center, #000 32%, transparent 82%);
  -webkit-mask-image: radial-gradient(ellipse 68% 72% at center, #000 32%, transparent 82%);
}

.ab-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
}

.ab-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.ab-reset {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 0;
  background: transparent;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  color: var(--vp-c-text-3);
  cursor: pointer;
  transition: color 0.15s ease, background 0.15s ease;
}

.ab-reset:hover {
  color: var(--vp-c-text-1);
  background: var(--lg-stage-tray);
}

:global(.lg-theme-dark .ab-glow),
:global(.dark .ab-glow) {
  background: radial-gradient(
    ellipse 56% 58% at 50% 48%,
    rgba(56, 189, 248, 0.16) 0%,
    transparent 76%
  );
}

:global(.lg-theme-dark .ab-grid),
:global(.dark .ab-grid) {
  background-image: radial-gradient(rgba(255, 255, 255, 0.15) 1px, transparent 1px);
}
</style>
