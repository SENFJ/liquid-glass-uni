<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="360"
    show-tempo
    filename="glass-accordion-cards.vue"
    :code="snippet"
  >
    <div class="acc-studio">
      <div class="acc-head">
        <span class="acc-eyebrow">
          {{
            variant === 'pills'
              ? isEn
                ? 'PILLS → CARDS MORPH'
                : '胶囊生长为玻璃卡片'
              : isEn
                ? 'STACKED GLASS TILES'
                : '堆叠玻璃瓦片形态'
          }}
        </span>
        <span class="acc-count">
          {{ isEn ? '3 chapters' : '3 项技术问答' }}
        </span>
      </div>

      <GlassAccordion
        v-model="open"
        :items="items"
        :variant="variant"
        :multiple="multiple"
        :bounce="bounce"
      />
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Variant' : '形态' }}</label>
        <div class="lg-segmented" role="group">
          <button
            v-for="v in ([
              { id: 'pills', zh: '胶囊', en: 'pills' },
              { id: 'tiles', zh: '卡片', en: 'tiles' },
            ] as const)"
            :key="v.id"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': variant === v.id }"
            @click="variant = v.id"
          >
            {{ isEn ? v.en : v.zh }}
          </button>
        </div>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="multiple" type="checkbox" />
          {{ isEn ? 'Multiple' : '多项展开' }}
        </label>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="bounce" type="checkbox" />
          {{ isEn ? 'Bounce' : '弹性回弹' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassAccordion } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const variant = ref<'pills' | 'tiles'>('pills')
const multiple = ref(false)
const bounce = ref(true)
const open = ref<string | string[] | null>('webgl')

const items = computed(() =>
  isEn.value
    ? [
        {
          value: 'webgl',
          label: 'How does the shared WebGL2 renderer stay lightweight?',
          content:
            'Every glass surface on the page shares a single offscreen WebGL2 context and blits onto its local 2D canvas, halting completely at rest so idle GPU cost is zero.',
        },
        {
          value: 'uni',
          label: 'How are uni-app targets rendered across platforms?',
          content:
            'H5 runs shared WebGL2, iOS & Android Apps execute WebGL2 in renderjs at native frame rate, and WeChat Mini Program degrades smoothly from offscreen WebGL2 to Canvas2D and WXSS.',
        },
        {
          value: 'vue',
          label: 'Can it be used in standard Vue 3 Web projects without uni-app?',
          content:
            'Yes — import from liquid-glass-uni/web for tree-shakeable ESM with zero uni-app runtime dependency, plus LiquidGlassResolver & Volar global types.',
        },
      ]
    : [
        {
          value: 'webgl',
          label: 'WebGL2 共享渲染引擎如何保持零后台功耗？',
          content:
            '页面内所有玻璃表面共享单个离屏 WebGL2 上下文并绘制到各自的 2D Canvas，弹簧静止或滚出视口时渲染循环完全休眠，绝不触碰浏览器上下文数量上限。',
        },
        {
          value: 'uni',
          label: '在 uni-app 多端分别采用什么渲染方案？',
          content:
            'H5 使用共享 WebGL2，iOS / Android App 通过 renderjs 运行原生帧率 WebGL2，微信小程序采用离屏 WebGL2（自动平滑降级至 Canvas2D / WXSS）。',
        },
        {
          value: 'vue',
          label: '可以在非 uni-app 的纯 Vue 3 项目中使用吗？',
          content:
            '完全可以！直接从 liquid-glass-uni/web 导入，零 uni-app 依赖并支持按需 Tree-Shaking，还内置了 LiquidGlassResolver 自动导入与 Volar 全局类型提示。',
        },
      ],
)

const snippet = computed(
  () => `<GlassAccordion
  v-model="open"
  :items="items"
  variant="${variant.value}"
  :multiple="${multiple.value}"
  :bounce="${bounce.value}"
/>`,
)
</script>

<style scoped>
.acc-studio {
  width: 100%;
  max-width: 520px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.acc-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
}

.acc-eyebrow {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.04em;
}

.acc-count {
  font-size: 11.5px;
  color: #64748b;
}

:global(.lg-theme-dark .acc-eyebrow),
:global(.dark .acc-eyebrow),
:global(.lg-theme-dark .acc-count),
:global(.dark .acc-count) {
  color: rgba(248, 250, 252, 0.6);
}
</style>
