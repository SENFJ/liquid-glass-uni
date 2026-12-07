<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="330"
    filename="glass-checkbox-checklist.vue"
    :code="snippet"
  >
    <div class="cb-card">
      <div class="cb-head">
        <div>
          <strong class="cb-title">
            {{ isEn ? 'Release Readiness Checklist' : '多端发版核验清单' }}
          </strong>
          <p class="cb-sub">
            {{
              isEn
                ? 'Press to feel subtle glass inflation & spring checkmark drawing.'
                : '按压复选框可体验液态膨胀与弹性对勾回弹动画。'
            }}
          </p>
        </div>
        <span class="cb-progress-pill" :class="{ 'cb-progress-pill--done': doneCount === 3 }">
          {{ doneCount }} / 3
        </span>
      </div>

      <div class="cb-bar" aria-hidden="true">
        <div class="cb-bar__fill" :style="{ width: `${(doneCount / 3) * 100}%`, background: color }" />
      </div>

      <div class="cb-items">
        <GlassCheckbox
          v-model="checked"
          :label="isEn ? 'Enable shared WebGL2 refraction' : '启用共享 WebGL2 光学折射管线'"
          :description="
            isEn ? 'Applies customizable shape, size & accent color' : '实时联动下方形状、尺寸与主题色参数'
          "
          :shape="shape"
          :size="size"
          :color="color"
          :disabled="disabled"
        />

        <GlassCheckbox
          v-model="wxReady"
          :label="isEn ? 'Bundle WeChat wxcomponents' : '同步微信小程序原生 wxcomponents'"
          :description="
            isEn ? 'Auto-copied via npx liquid-glass-uni init' : '通过 CLI 一键同步并支持三层降级'
          "
          :shape="shape"
          :size="size"
          :color="color"
        />

        <GlassCheckbox
          v-model="volarReady"
          :label="isEn ? 'Enable Volar global types' : '开启 Volar 全局组件类型补全'"
          :description="
            isEn ? 'Add liquid-glass-uni/global to tsconfig.json' : '覆盖全部 77 个 Glass* 组件 Props 提示'
          "
          :shape="shape"
          :size="size"
          :color="color"
        />
      </div>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Shape' : '形状' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="sh in (['rounded', 'circle'] as const)"
            :key="sh"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': shape === sh }"
            @click="shape = sh"
          >
            {{ sh }}
          </button>
        </div>
      </div>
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
        <label>{{ isEn ? 'Color' : '色调' }}</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="disabled" type="checkbox" />
          {{ isEn ? 'Disabled' : '禁用首项' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassCheckbox } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const checked = ref(true)
const wxReady = ref(true)
const volarReady = ref(false)
const shape = ref<'rounded' | 'circle'>('rounded')
const size = ref<'sm' | 'md' | 'lg'>('md')
const color = ref('#3478f6')
const disabled = ref(false)

const doneCount = computed(() => [checked.value, wxReady.value, volarReady.value].filter(Boolean).length)

const snippet = computed(
  () => `<GlassCheckbox
  v-model="checked"
  label="${isEn.value ? 'Enable shared WebGL2 refraction' : '启用共享 WebGL2 光学折射管线'}"
  shape="${shape.value}"
  size="${size.value}"
  color="${color.value}"${disabled.value ? '\n  disabled' : ''}
/>`,
)
</script>

<style scoped>
.cb-card {
  width: 100%;
  max-width: 480px;
  padding: 20px 22px;
  border-radius: 22px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cb-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.cb-title {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
}

.cb-sub {
  margin: 3px 0 0;
  font-size: 11.5px;
  color: #64748b;
}

.cb-progress-pill {
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.07);
  color: #475569;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.cb-progress-pill--done {
  background: rgba(16, 185, 129, 0.15);
  color: #059669;
}

.cb-bar {
  height: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.cb-bar__fill {
  height: 100%;
  border-radius: 999px;
  transition:
    width 0.28s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.2s ease;
}

.cb-items {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding-top: 4px;
}

:global(.lg-theme-dark .cb-card),
:global(.dark .cb-card) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .cb-title),
:global(.dark .cb-title) {
  color: #f8fafc;
}

:global(.lg-theme-dark .cb-sub),
:global(.dark .cb-sub) {
  color: rgba(248, 250, 252, 0.64);
}

:global(.lg-theme-dark .cb-bar),
:global(.dark .cb-bar),
:global(.lg-theme-dark .cb-progress-pill:not(.cb-progress-pill--done)),
:global(.dark .cb-progress-pill:not(.cb-progress-pill--done)) {
  background: rgba(255, 255, 255, 0.1);
  color: rgba(248, 250, 252, 0.78);
}
</style>
