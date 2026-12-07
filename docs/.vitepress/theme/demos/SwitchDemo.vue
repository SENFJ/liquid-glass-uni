<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="330"
    filename="glass-switch-control-center.vue"
    :code="snippet"
  >
    <div class="sw-panel">
      <!-- 顶部光学实时指示条：随主开关状态平滑亮起/熄灭 -->
      <div class="sw-banner" :class="{ 'sw-banner--active': on }">
        <span class="sw-banner__orb" :style="on ? { background: color } : undefined" />
        <div class="sw-banner__copy">
          <strong>
            {{
              on
                ? isEn
                  ? 'WebGL2 Optical Lens Active'
                  : 'WebGL2 光学透镜运行中'
                : isEn
                  ? 'CSS Fallback Standby'
                  : '已切换为节能待机模式'
            }}
          </strong>
          <span>
            {{
              isEn
                ? 'Click or drag the glass thumb horizontally across the track.'
                : '支持轻点切换，也可按住玻璃滑钮左右拖拽拨动。'
            }}
          </span>
        </div>
        <span class="sw-banner__state">{{ on ? 'ON' : 'OFF' }}</span>
      </div>

      <!-- 主可调参开关 -->
      <div class="sw-list">
        <div class="sw-row sw-row--hero">
          <GlassSwitch
            v-model="on"
            :label="isEn ? 'Optical refraction' : '光学折射开关'"
            :description="isEn ? 'Real-time glass edge bending & dispersion' : '开启边缘实时折射与色散高光'"
            :size="size"
            :color="color"
            :label-side="labelSide"
            :disabled="disabled"
          />
        </div>

        <div class="sw-divider" />

        <!-- 辅助场景设置项，呈现系统设置面板排布质感 -->
        <div class="sw-row">
          <GlassSwitch
            v-model="autoDark"
            :label="isEn ? 'Adaptive dark scrim' : '深色画布自适应'"
            :description="
              isEn ? 'Auto-invert text luminance over dark backdrops' : '自动感知暗色背景切换高对比文本'
            "
            size="md"
            color="#0d9488"
            :label-side="labelSide"
          />
        </div>

        <div class="sw-divider" />

        <div class="sw-row">
          <GlassSwitch
            v-model="haptics"
            :label="isEn ? 'Spring velocity stretch' : '速度形变弹性反馈'"
            :description="isEn ? 'Idle-zero GPU cost when settled' : '静止自动休眠，零后台功耗'"
            size="md"
            color="#7c3aed"
            :label-side="labelSide"
          />
        </div>
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Label side' : '文字位置' }}</label>
        <select v-model="labelSide">
          <option value="right">right</option>
          <option value="left">left</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Color' : '主题色' }}</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="disabled" type="checkbox" /> {{ isEn ? 'Disabled' : '禁用' }}</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassSwitch } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const on = ref(true)
const autoDark = ref(true)
const haptics = ref(false)
const size = ref<'sm' | 'md' | 'lg'>('lg')
const labelSide = ref<'left' | 'right'>('right')
const color = ref('#3478f6')
const disabled = ref(false)

const snippet = computed(
  () => `<GlassSwitch
  v-model="on"
  label="${isEn.value ? 'Optical refraction' : '光学折射开关'}"
  description="${isEn.value ? 'Real-time glass edge bending & dispersion' : '开启边缘实时折射与色散高光'}"
  size="${size.value}"
  label-side="${labelSide.value}"
  color="${color.value}"${disabled.value ? '\n  disabled' : ''}
/>`,
)
</script>

<style scoped>
.sw-panel {
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sw-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.72);
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease;
}

.sw-banner--active {
  border-color: rgba(52, 120, 246, 0.24);
  box-shadow: 0 10px 26px -16px rgba(52, 120, 246, 0.35);
}

.sw-banner__orb {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #94a3b8;
  flex-shrink: 0;
  transition:
    background 0.25s ease,
    box-shadow 0.25s ease;
}

.sw-banner--active .sw-banner__orb {
  box-shadow: 0 0 0 4px rgba(52, 120, 246, 0.18);
}

.sw-banner__copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sw-banner__copy strong {
  font-size: 13px;
  color: #0f172a;
}

.sw-banner__copy span {
  font-size: 11.5px;
  color: #64748b;
}

.sw-banner__state {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.07);
  color: #475569;
}

.sw-banner--active .sw-banner__state {
  background: rgba(52, 120, 246, 0.14);
  color: #2563eb;
}

.sw-list {
  padding: 6px 16px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
}

.sw-row {
  padding: 12px 2px;
}

.sw-divider {
  height: 1px;
  background: rgba(15, 23, 42, 0.07);
}

:global(.lg-theme-dark .sw-banner),
:global(.dark .sw-banner),
:global(.lg-theme-dark .sw-list),
:global(.dark .sw-list) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .sw-banner__copy strong),
:global(.dark .sw-banner__copy strong) {
  color: #f8fafc;
}

:global(.lg-theme-dark .sw-banner__copy span),
:global(.dark .sw-banner__copy span) {
  color: rgba(248, 250, 252, 0.64);
}

:global(.lg-theme-dark .sw-divider),
:global(.dark .sw-divider) {
  background: rgba(255, 255, 255, 0.08);
}
</style>
