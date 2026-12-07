<template>
  <DemoStage default-wallpaper="aurora" :min-height="280" show-tempo :code="snippet">
    <div class="lg-demo-col">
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
        <label>形态</label>
        <select v-model="variant">
          <option value="pills">pills (胶囊)</option>
          <option value="tiles">tiles (卡片)</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="multiple" type="checkbox" /> 允许多项同时展开</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="bounce" type="checkbox" /> 弹性回弹</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassAccordion } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const variant = ref<'pills' | 'tiles'>('pills')
const multiple = ref(false)
const bounce = ref(true)
const open = ref<string | string[] | null>('webgl')

const items = [
  {
    value: 'webgl',
    label: 'WebGL2 共享渲染引擎如何工作？',
    content: '页面内所有玻璃表面共享单个离屏 WebGL2 上下文并绘制到各自的 2D Canvas，避免触达浏览器上下文数量上限。',
  },
  {
    value: 'uni',
    label: '在 uni-app 多端分别采用什么渲染方案？',
    content: 'H5 使用 WebGL2，iOS/Android App 通过 renderjs 运行 WebGL2，微信小程序采用离屏 WebGL2（自动降级 Canvas2D / WXSS）。',
  },
  {
    value: 'vue',
    label: '可以在非 uni-app 的纯 Vue 3 项目中使用吗？',
    content: '可以！直接从 liquid-glass-uni/web 导入组件与样式即可，完全零 uni-app 依赖并支持按需 Tree-Shaking。',
  },
]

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
