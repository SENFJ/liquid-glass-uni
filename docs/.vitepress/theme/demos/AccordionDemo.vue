<template>
  <DemoStage default-wallpaper="aurora" :min-height="280" show-tempo>
    <div class="lg-demo-col">
      <div class="lg-demo-row" style="justify-content: flex-start;">
        <button
          type="button"
          class="lg-pill-btn"
          :class="{ 'lg-pill-btn--active': variant === 'pills' }"
          @click="variant = 'pills'"
        >
          Pills 胶囊模式
        </button>
        <button
          type="button"
          class="lg-pill-btn"
          :class="{ 'lg-pill-btn--active': variant === 'tiles' }"
          @click="variant = 'tiles'"
        >
          Tiles 卡片模式
        </button>
      </div>
      <GlassAccordion v-model="open" :items="items" :variant="variant" />
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassAccordion } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const variant = ref<'pills' | 'tiles'>('pills')
const open = ref<string | string[] | null>('webgl')

const items = [
  {
    value: 'webgl',
    label: 'WebGL2 共享渲染引擎如何工作？',
    content: '页面内所有玻璃表面共享单个离屏 WebGL2 上下文并绘制到各自的 2D Canvas，避免触达浏览器的 WebGL 上下文数量上限。',
  },
  {
    value: 'uni',
    label: '在 uni-app 多端分别采用什么渲染方案？',
    content: 'H5 使用 WebGL2，iOS/Android App 通过 renderjs 在视图层运行 WebGL2，微信小程序采用离屏 WebGL2（自动降级 Canvas2D / WXSS）。',
  },
  {
    value: 'vue',
    label: '可以在非 uni-app 的纯 Vue 3 项目中使用吗？',
    content: '可以！直接从 liquid-glass-uni/web 导入组件与样式即可，完全零 uni-app 运行时依赖。',
  },
]
</script>
