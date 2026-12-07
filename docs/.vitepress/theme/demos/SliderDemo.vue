<template>
  <DemoStage default-wallpaper="studio" :min-height="350" filename="glass-slider-optics.vue" :code="snippet">
    <div class="sl-studio">
      <!-- 实时联动音频/光学调光监视器：随滑块实时变化高度、辉光与色散强度 -->
      <div class="sl-monitor">
        <div class="sl-monitor__head">
          <span class="sl-monitor__tag">
            {{ isEn ? 'SPATIAL MIXER · LIVE' : '光学声场调节 · 实时响应' }}
          </span>
          <strong class="sl-monitor__readout">{{ value }}%</strong>
        </div>

        <div class="sl-bars" aria-hidden="true">
          <span
            v-for="(weight, i) in barWeights"
            :key="i"
            class="sl-bar"
            :style="{
              height: `${Math.max(14, Math.round(value * weight))}%`,
              background: color,
              opacity: 0.28 + (value / 100) * 0.72,
            }"
          />
        </div>
      </div>

      <!-- 主可调参光学折射滑块 -->
      <div class="sl-tracks">
        <GlassRangeSlider
          v-model="value"
          :label="isEn ? 'Master gain (refraction)' : '主声场增益（光学折射）'"
          :size="size"
          :color="color"
          :show-value="showValue"
          :refraction="refraction"
          :min="0"
          :max="100"
        />

        <GlassRangeSlider
          v-model="ambient"
          :label="isEn ? 'Ambient warmth' : '环境光色温'"
          size="md"
          color="#f59e0b"
          :show-value="showValue"
          :refraction="refraction"
          :min="0"
          :max="100"
        />
      </div>

      <p class="sl-note">
        {{
          isEn
            ? 'Drag quickly to see velocity-driven pill elongation and live optical magnification across the track.'
            : '快速拖动透明玻璃滑钮，可清晰观察速度拉伸形变与轨道刻度穿过透镜时的光学放大效果。'
        }}
      </p>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in (['sm', 'md', 'lg', 'xl'] as const)"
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
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Refraction' : '折射率' }}</label>
        <input v-model.number="refraction" type="range" min="0.5" max="2" step="0.1" />
        <span class="lg-ctrl-val">{{ refraction.toFixed(1) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Color' : '色调' }}</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="showValue" type="checkbox" />
          {{ isEn ? 'Show value' : '显示数值' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassRangeSlider } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const value = ref(68)
const ambient = ref(42)
const size = ref<'sm' | 'md' | 'lg' | 'xl'>('lg')
const color = ref('#3478f6')
const showValue = ref(true)
const refraction = ref(1.0)

const barWeights = [0.38, 0.56, 0.78, 0.96, 0.84, 1.0, 0.92, 0.74, 0.88, 0.62, 0.48, 0.34]

const snippet = computed(
  () => `<GlassRangeSlider
  v-model="value"
  label="${isEn.value ? 'Master gain' : '主声场增益'}"
  size="${size.value}"
  color="${color.value}"
  :refraction="${refraction.value}"
  :show-value="${showValue.value}"
  :min="0"
  :max="100"
/>`,
)
</script>

<style scoped>
.sl-studio {
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sl-monitor {
  padding: 16px 18px 14px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sl-monitor__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.sl-monitor__tag {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.04em;
}

.sl-monitor__readout {
  font-family: var(--vp-font-family-mono);
  font-size: 20px;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
}

.sl-bars {
  height: 52px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  padding: 0 4px;
}

.sl-bar {
  flex: 0 0 10px;
  border-radius: 999px;
  transition:
    height 0.16s ease,
    opacity 0.16s ease,
    background 0.2s ease;
}

.sl-tracks {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sl-note {
  margin: 0;
  text-align: center;
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark .sl-monitor),
:global(.dark .sl-monitor) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .sl-monitor__readout),
:global(.dark .sl-monitor__readout) {
  color: #f8fafc;
}

:global(.lg-theme-dark .sl-monitor__tag),
:global(.dark .sl-monitor__tag),
:global(.lg-theme-dark .sl-note),
:global(.dark .sl-note) {
  color: rgba(248, 250, 252, 0.64);
}
</style>
