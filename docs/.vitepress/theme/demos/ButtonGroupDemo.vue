<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="330"
    filename="glass-button-group-share.vue"
    :code="snippet"
  >
    <div class="bg-studio">
      <!-- 实时响应按钮组的画布预览板 -->
      <div class="bg-canvas-card" :class="{ 'bg-canvas-card--night': mode === 'moon' }">
        <div class="bg-canvas-card__grid" aria-hidden="true" />
        <div class="bg-canvas-card__info">
          <span class="bg-canvas-card__tag">{{ activeLabel }}</span>
          <strong>{{ zoom }}%</strong>
        </div>
        <p class="bg-canvas-card__sub">
          {{
            isEn
              ? 'Adjacent controls share a single glass lens, border, and cursor spotlight.'
              : '相邻按钮共享同一块液态玻璃镜面、边缘描边与指针漫反射高光。'
          }}
        </p>
      </div>

      <!-- 嵌套玻璃按钮组：外层负责分组间距，内层各自共享独立液态玻璃透镜与悬停展开 -->
      <div class="bg-bars">
        <GlassButtonGroup :label="isEn ? 'Workspace Toolbar' : '工作区工具栏'" :orientation="orientation">
          <GlassButtonGroup :size="size" :material="material" :orientation="orientation">
            <GlassButtonGroupItem
              icon="arrow-right"
              :reveal="isEn ? 'Next' : '下一步'"
              @click="zoom = Math.min(200, zoom + 25)"
            />
          </GlassButtonGroup>

          <GlassButtonGroup
            v-model="mode"
            :items="items"
            :label="isEn ? 'Workspace Mode' : '工作区模式'"
            :size="size"
            :material="material"
            :orientation="orientation"
            :icon-only="iconOnly"
            :selectable="selectable"
          />
        </GlassButtonGroup>

        <!-- 组合插槽模式：Separator + Text + 缩放步进 -->
        <GlassButtonGroup
          :label="isEn ? 'Canvas Zoom' : '画布缩放'"
          :size="size"
          :material="material"
          :selectable="false"
        >
          <GlassButtonGroupItem
            :label="isEn ? 'Zoom out' : '缩小'"
            icon="minus"
            icon-only
            @click="zoom = Math.max(50, zoom - 25)"
          />
          <GlassButtonGroupSeparator />
          <GlassButtonGroupText :text="`${zoom}%`" />
          <GlassButtonGroupSeparator />
          <GlassButtonGroupItem
            :label="isEn ? 'Zoom in' : '放大'"
            icon="plus"
            icon-only
            @click="zoom = Math.min(200, zoom + 25)"
          />
        </GlassButtonGroup>
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="s in (['sm', 'md', 'lg'] as const)"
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
        <label>{{ isEn ? 'Material' : '材质' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="m in (['tinted', 'clear'] as const)"
            :key="m"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': material === m }"
            @click="material = m"
          >
            {{ m }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Orientation' : '方向' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="o in (['horizontal', 'vertical'] as const)"
            :key="o"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': orientation === o }"
            @click="orientation = o"
          >
            {{ o === 'horizontal' ? (isEn ? 'row' : '横向') : isEn ? 'col' : '纵向' }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="iconOnly" type="checkbox" />
          {{ isEn ? 'Icon only' : '仅图标' }}
        </label>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="selectable" type="checkbox" />
          {{ isEn ? 'Selectable' : '保持选中' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  GlassButtonGroupText,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const mode = ref('sun')
const zoom = ref(100)
const size = ref<'sm' | 'md' | 'lg'>('md')
const material = ref<'tinted' | 'clear'>('tinted')
const orientation = ref<'horizontal' | 'vertical'>('horizontal')
const iconOnly = ref(false)
const selectable = ref(true)

const items = computed(() =>
  isEn.value
    ? [
        { value: 'sun', label: 'Daylight', icon: 'sun' as const },
        { value: 'moon', label: 'Night', icon: 'moon' as const },
        { value: 'bell', label: 'Alerts', icon: 'bell' as const },
        { value: 'settings', label: 'Inspect', icon: 'settings' as const },
      ]
    : [
        { value: 'sun', label: '日光', icon: 'sun' as const },
        { value: 'moon', label: '暗夜', icon: 'moon' as const },
        { value: 'bell', label: '提醒', icon: 'bell' as const },
        { value: 'settings', label: '检查器', icon: 'settings' as const },
      ],
)

const activeLabel = computed(() => {
  const found = items.value.find((i) => i.value === mode.value)
  return found ? found.label : mode.value
})

const snippet = computed(
  () => `<GlassButtonGroup label="${isEn.value ? 'Workspace Toolbar' : '工作区工具栏'}" orientation="${orientation.value}">
  <GlassButtonGroup size="${size.value}" material="${material.value}">
    <GlassButtonGroupItem icon="arrow-right" reveal="${isEn.value ? 'Next' : '下一步'}" />
  </GlassButtonGroup>
  <GlassButtonGroup
    v-model="mode"
    :items="items"
    size="${size.value}"
    material="${material.value}"
    :icon-only="${iconOnly.value}"
    :selectable="${selectable.value}"
  />
</GlassButtonGroup>`,
)
</script>

<style scoped>
.bg-studio {
  width: 100%;
  max-width: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.bg-canvas-card {
  position: relative;
  isolation: isolate;
  width: 100%;
  padding: 20px 22px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.8);
  color: #0f172a;
  overflow: hidden;
  transition:
    background 0.28s ease,
    color 0.28s ease,
    border-color 0.28s ease;
}

.bg-canvas-card--night {
  background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%);
  border-color: rgba(255, 255, 255, 0.14);
  color: #f8fafc;
}

.bg-canvas-card__grid {
  position: absolute;
  inset: 0;
  z-index: -1;
  background-image: radial-gradient(currentColor 1px, transparent 1px);
  background-size: 16px 16px;
  opacity: 0.08;
}

.bg-canvas-card__info {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.bg-canvas-card__tag {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 10px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
}

.bg-canvas-card--night .bg-canvas-card__tag {
  background: rgba(96, 165, 250, 0.18);
  color: #93c5fd;
}

.bg-canvas-card__info strong {
  font-family: var(--vp-font-family-mono);
  font-size: 24px;
  font-variant-numeric: tabular-nums;
}

.bg-canvas-card__sub {
  margin: 8px 0 0;
  font-size: 12px;
  opacity: 0.72;
}

.bg-bars {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  width: 100%;
}

:global(.lg-theme-dark .bg-canvas-card:not(.bg-canvas-card--night)),
:global(.dark .bg-canvas-card:not(.bg-canvas-card--night)) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
}
</style>
