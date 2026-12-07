<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="310"
    show-tempo
    filename="glass-select-neck.vue"
    :code="snippet"
  >
    <div class="sel-studio">
      <!-- 动态响应选中端的运行环境卡片 -->
      <div class="sel-spec-card">
        <div class="sel-spec-card__row">
          <span class="sel-spec-card__label">{{ isEn ? 'Active runtime' : '当前渲染目标' }}</span>
          <code class="sel-spec-card__code">{{ activeSpec.entry }}</code>
        </div>
        <strong class="sel-spec-card__engine">{{ isEn ? activeSpec.engineEn : activeSpec.engine }}</strong>
        <span class="sel-spec-card__fallback">{{ isEn ? activeSpec.fallbackEn : activeSpec.fallback }}</span>
      </div>

      <div class="sel-control">
        <GlassSelect
          v-model="platform"
          :label="isEn ? 'Target platform' : '选择目标运行端'"
          :options="options"
          :disabled="disabled"
        />
      </div>

      <p class="sel-note">
        {{
          isEn
            ? 'Open the dropdown to observe the glass list swelling directly out of the trigger button across a stretching liquid neck.'
            : '点击展开下拉列表，观察选项面板从按钮本体直接鼓出并经由液态颈部拉伸断开的物理动效；顶栏可对比标准/疾速节奏。'
        }}
      </p>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label><input v-model="disabled" type="checkbox" /> {{ isEn ? 'Disabled' : '禁用' }}</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassSelect } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

type TargetKey = 'uni' | 'vue' | 'wx' | 'app'
const platform = ref<string>('uni')
const disabled = ref(false)

const options = computed(() =>
  isEn.value
    ? [
        { value: 'uni', label: 'uni-app H5 (Vue 3 + Vite)' },
        { value: 'vue', label: 'Pure Vue 3 Web (ESM)' },
        { value: 'wx', label: 'WeChat Mini Program' },
        { value: 'app', label: 'iOS / Android App (renderjs)' },
      ]
    : [
        { value: 'uni', label: 'uni-app H5 (Vue 3 + TS)' },
        { value: 'vue', label: '纯 Vue 3 + Vite Web' },
        { value: 'wx', label: '微信小程序原生引擎' },
        { value: 'app', label: 'iOS / Android App (renderjs)' },
      ],
)

const specs: Record<
  TargetKey,
  { entry: string; engine: string; engineEn: string; fallback: string; fallbackEn: string }
> = {
  uni: {
    entry: 'liquid-glass-uni',
    engine: '共享 WebGL2 上下文 + DOM 实时采样',
    engineEn: 'Shared WebGL2 Context + DOM Snapshot',
    fallback: '无 WebGL2 或 prefers-reduced-motion 自动平滑降级至 CSS 玻璃态',
    fallbackEn: 'Auto-degrades to clean CSS glass when WebGL2 is unavailable',
  },
  vue: {
    entry: 'liquid-glass-uni/web',
    engine: '零 uni-app 依赖 Tree-Shakeable ESM',
    engineEn: 'Zero uni-app Dependency Tree-Shakeable ESM',
    fallback: '内置 LiquidGlassResolver 与 Volar 全局组件类型提示',
    fallbackEn: 'Ships with LiquidGlassResolver & Volar GlobalComponents types',
  },
  wx: {
    entry: 'liquid-glass-uni + wxcomponents',
    engine: '离屏 WebGL2 → Canvas2D → WXSS 三级降级',
    engineEn: 'Offscreen WebGL2 → Canvas2D → WXSS',
    fallback: '配合 useGlassBackdrop() 与 .lg-paint 完成背景色采样',
    fallbackEn: 'Pairs with useGlassBackdrop() & .lg-paint backdrop sampling',
  },
  app: {
    entry: 'liquid-glass-uni (APP-PLUS)',
    engine: 'renderjs 视图层原生帧率 WebGL2',
    engineEn: 'renderjs View-Layer Native-FPS WebGL2',
    fallback: '配合 useGlassAndroidBack() 接管系统返回键浮层栈',
    fallbackEn: 'Pairs with useGlassAndroidBack() for hardware back stack',
  },
}

const activeSpec = computed(() => specs[(platform.value as TargetKey) || 'uni'] ?? specs.uni)

const snippet = computed(
  () => `<GlassSelect
  v-model="platform"
  label="${isEn.value ? 'Target platform' : '选择目标运行端'}"
  :options="options"${disabled.value ? '\n  disabled' : ''}
/>`,
)
</script>

<style scoped>
.sel-studio {
  width: 100%;
  max-width: 460px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sel-spec-card {
  padding: 14px 16px;
  border-radius: 18px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sel-spec-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sel-spec-card__label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.sel-spec-card__code {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 6px;
  background: rgba(37, 99, 235, 0.1);
  color: #2563eb;
}

.sel-spec-card__engine {
  font-size: 13.5px;
  color: #0f172a;
  margin-top: 2px;
}

.sel-spec-card__fallback {
  font-size: 11.5px;
  color: #64748b;
}

.sel-control {
  width: 100%;
}

.sel-note {
  margin: 0;
  text-align: center;
  font-size: 11.5px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark) .sel-spec-card,
:global(.dark) .sel-spec-card {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark) .sel-spec-card__engine,
:global(.dark) .sel-spec-card__engine {
  color: #f8fafc;
}

:global(.lg-theme-dark) .sel-spec-card__label,
:global(.dark) .sel-spec-card__label,
:global(.lg-theme-dark) .sel-spec-card__fallback,
:global(.dark) .sel-spec-card__fallback,
:global(.lg-theme-dark) .sel-note,
:global(.dark) .sel-note {
  color: rgba(248, 250, 252, 0.64);
}
</style>
