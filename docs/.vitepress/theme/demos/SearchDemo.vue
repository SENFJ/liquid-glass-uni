<template>
  <DemoStage default-wallpaper="aurora" :min-height="220" :code="snippet">
    <div class="lg-demo-col">
      <GlassSearch
        v-model="query"
        label="全局命令搜索"
        :layers="layers"
        :layers-after="layersAfter"
        :tint="tint"
        :blur="blur"
        @select="(item) => toast.show(`打开：${item.label}`)"
      />
    </div>
    <p class="lg-demo-note">聚焦搜索框并等待 {{ layersAfter }}ms，观察右侧分层水滴链式长出</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>水滴弹出延迟</label>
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
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassSearch, toast, type GlassSearchLayer } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const query = ref('')
const layersAfter = ref(600)
const tint = ref(0.74)
const blur = ref(4)

const layers: GlassSearchLayer[] = [
  {
    value: 'comp',
    label: '组件',
    icon: 'sparkle',
    items: [
      { value: 'btn', label: 'GlassButton', description: '光学玻璃按钮' },
      { value: 'tabs', label: 'GlassTabs', description: '透镜追踪标签栏' },
      { value: 'dialog', label: 'GlassDialog', description: '毛玻璃对话框' },
    ],
  },
  {
    value: 'docs',
    label: '指南',
    icon: 'settings',
    items: [
      { value: 'wx', label: '微信小程序适配', description: 'useGlassBackdrop 与 .lg-paint' },
      { value: 'skill', label: 'Agent Skill', description: 'AI 一键接入指南' },
    ],
  },
]

const snippet = computed(
  () => `<GlassSearch
  v-model="query"
  label="全局命令搜索"
  :layers="layers"
  :layers-after="${layersAfter.value}"
  :tint="${tint.value}"
  :blur="${blur.value}"
/>`,
)
</script>
