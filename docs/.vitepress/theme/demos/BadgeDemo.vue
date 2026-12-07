<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="296"
    filename="glass-badge-flow.vue"
    :code="snippet"
  >
    <div class="badge-clean">
      <!-- 极简卡片角标主角展示（参考上游单焦点留白布局） -->
      <div class="badge-card">
        <div class="badge-card__corner">
          <GlassBadge :label="label" :color="color" :speed="speed" :tint="tint" />
        </div>
        <h3 class="badge-card__title">
          {{ isEn ? 'Release v0.1' : 'Liquid Glass v0.1' }}
        </h3>
        <p class="badge-card__desc">
          {{
            isEn
              ? 'Sliders, switches, dialogs, and tabs — drawn in one shared WebGL2 lens.'
              : '滑块、开关、弹窗与分段导航，全部由单上下文 WebGL2 光学透镜驱动。'
          }}
        </p>
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Word' : '词条' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="word in words"
            :key="word"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': label === word }"
            @click="label = word"
          >
            {{ word }}
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>speed</label>
        <input v-model.number="speed" type="range" min="0.15" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ speed.toFixed(2) }}</span>
      </div>

      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0.25" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>

      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Color' : '色调' }}</label>
        <input v-model="color" type="color" />
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassBadge } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const words = ['New', 'Beta', 'Live', 'Pro'] as const
const label = ref<string>('New')
const speed = ref(0.4)
const tint = ref(0.82)
const color = ref('#0071e3')

const snippet = computed(
  () => `<GlassBadge
  label="${label.value}"
  color="${color.value}"
  :speed="${speed.value}"
  :tint="${tint.value}"
/>`,
)
</script>

<style scoped>
.badge-clean {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px 0;
}

.badge-card {
  position: relative;
  width: 100%;
  max-width: 340px;
  padding: 26px 26px 24px;
  border-radius: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.72);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.badge-card__corner {
  position: absolute;
  top: -11px;
  right: 20px;
}

.badge-card__title {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 20px !important;
  font-weight: 660 !important;
  letter-spacing: -0.02em;
  line-height: 1.2 !important;
  color: var(--vp-c-text-1);
}

.badge-card__desc {
  margin: 0 !important;
  font-size: 13.5px;
  line-height: 1.6 !important;
  color: var(--vp-c-text-2);
}

:global(.lg-theme-dark .badge-card),
:global(.dark .badge-card) {
  background: rgba(255, 255, 255, 0.055);
  border-color: rgba(255, 255, 255, 0.1);
}
</style>
