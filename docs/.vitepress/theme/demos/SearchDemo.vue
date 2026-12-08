<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="380"
    filename="glass-search-spotlight.vue"
    :code="snippet"
  >
    <div class="sr-stage">
      <div class="sr-head">
        <div class="sr-brand">
          <span class="sr-kbd">⌘ K</span>
          <span class="sr-title">
            {{ isEn ? 'Layered Command Spotlight' : '多层级水滴命令检索' }}
          </span>
        </div>
        <span v-if="lastPicked" class="sr-picked">
          {{ isEn ? `Opened: ${lastPicked}` : `已打开：${lastPicked}` }}
        </span>
      </div>

      <div class="sr-box">
        <GlassSearch
          v-model="query"
          :label="isEn ? 'Search components, guides, actions' : '搜索组件、多端指南或快捷命令'"
          :placeholder="isEn ? 'Search components, guides, actions…' : '搜索组件、多端指南或快捷命令…'"
          :layers="layers"
          :layers-after="layersAfter"
          :tempo="tempo"
          :tint="tint"
          :blur="blur"
          :shadow="shadow"
          @select="onSelect"
        />
      </div>

      <p class="sr-note">
        {{
          isEn
            ? `Hover or focus for ${layersAfter}ms to bud droplets; type "gl" to see inline ghost completion (Tab/→) and layer filter chips.`
            : `悬停或聚焦停留 ${layersAfter}ms 观察右侧分类水滴析出；输入 "gl" 体验内联幽灵补全（Tab / →）与结果层级 Chips。`
        }}
      </p>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Tempo' : '节奏' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="t in (['default', 'quick'] as const)"
            :key="t"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': tempo === t }"
            @click="tempo = t"
          >
            {{ t }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Bud delay' : '水滴弹出延迟' }}</label>
        <input v-model.number="layersAfter" type="range" min="0" max="2000" step="200" />
        <span class="lg-ctrl-val">{{ layersAfter }}ms</span>
      </div>
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0.2" max="0.95" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>blur</label>
        <input v-model.number="blur" type="range" min="0" max="14" step="1" />
        <span class="lg-ctrl-val">{{ blur }}px</span>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="shadow" type="checkbox" />
          {{ isEn ? 'Shadow' : '底部阴影' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassSearch, toast, type GlassSearchItem, type GlassSearchLayer } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const query = ref('')
const tempo = ref<'default' | 'quick'>('default')
const layersAfter = ref(400)
const tint = ref(0.74)
const blur = ref(3.5)
const shadow = ref(true)
const lastPicked = ref('')

const layers = computed<GlassSearchLayer[]>(() =>
  isEn.value
    ? [
        {
          value: 'comp',
          label: 'Components',
          icon: 'sparkle',
          items: [
            { value: 'btn', label: 'GlassButton', description: 'Refracting clear & tinted button' },
            { value: 'tabs', label: 'GlassTabs', description: 'Traveling glass lens switcher' },
            { value: 'dialog', label: 'GlassDialog', description: 'Frosted focus-trapped modal' },
          ],
        },
        {
          value: 'docs',
          label: 'Guides',
          icon: 'settings',
          items: [
            { value: 'wx', label: 'WeChat Mini Program', description: 'useGlassBackdrop & .lg-paint' },
            { value: 'resolver', label: 'LiquidGlassResolver', description: 'Auto-import + Volar types' },
          ],
        },
        {
          value: 'actions',
          label: 'Actions',
          icon: 'bell',
          items: [
            { value: 'toast', label: 'Trigger test toast', description: 'Fire stacked glass notification' },
            { value: 'dark', label: 'Toggle dark theme', description: 'Switch optical contrast mode' },
          ],
        },
      ]
    : [
        {
          value: 'comp',
          label: '组件',
          icon: 'sparkle',
          items: [
            { value: 'btn', label: 'GlassButton', description: '透明与着色液态玻璃按钮' },
            { value: 'tabs', label: 'GlassTabs', description: '可拖拽折射透镜分段导航' },
            { value: 'dialog', label: 'GlassDialog', description: '磨砂玻璃模态对话框' },
          ],
        },
        {
          value: 'docs',
          label: '指南',
          icon: 'settings',
          items: [
            { value: 'wx', label: '微信小程序适配', description: 'useGlassBackdrop 与 .lg-paint 采样' },
            {
              value: 'resolver',
              label: '按需自动导入',
              description: 'LiquidGlassResolver 与 Volar 全局类型',
            },
          ],
        },
        {
          value: 'actions',
          label: '命令',
          icon: 'bell',
          items: [
            { value: 'toast', label: '发送测试通知', description: '在右上角弹出堆叠玻璃通知' },
            { value: 'skill', label: '安装 Agent Skill', description: '一键接入 AI 辅助编码指南' },
          ],
        },
      ],
)

function onSelect(item: GlassSearchItem) {
  lastPicked.value = item.label
  toast.show(isEn.value ? `Opened: ${item.label}` : `已打开：${item.label}`)
}

const snippet = computed(
  () => `<GlassSearch
  v-model="query"
  label="${isEn.value ? 'Search components, guides, actions' : '搜索组件、多端指南或快捷命令'}"
  :layers="layers"
  :layers-after="${layersAfter.value}"
  :tint="${tint.value}"
  :blur="${blur.value}"${shadow.value ? '' : '\n  :shadow="false"'}
/>`,
)
</script>

<style scoped>
.sr-stage {
  width: 100%;
  max-width: 500px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sr-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.sr-brand {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.sr-kbd {
  padding: 2px 7px;
  border-radius: 6px;
  border: 1px solid rgba(15, 23, 42, 0.14);
  background: rgba(255, 255, 255, 0.86);
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  color: #334155;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
}

.sr-title {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
}

.sr-picked {
  font-size: 11.5px;
  font-weight: 500;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.12);
  color: #2563eb;
}

.sr-box {
  width: 100%;
}

.sr-note {
  margin: 0;
  text-align: center;
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark .sr-kbd),
:global(.dark .sr-kbd) {
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(255, 255, 255, 0.16);
  color: #e2e8f0;
}

:global(.lg-theme-dark .sr-title),
:global(.dark .sr-title) {
  color: #f8fafc;
}

:global(.lg-theme-dark .sr-note),
:global(.dark .sr-note) {
  color: rgba(248, 250, 252, 0.64);
}
</style>
