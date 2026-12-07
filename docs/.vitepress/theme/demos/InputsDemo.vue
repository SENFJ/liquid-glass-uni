<template>
  <DemoStage default-wallpaper="aurora" :min-height="300" show-tempo>
    <div class="lg-demo-col">
      <GlassInput
        v-model="email"
        label="GlassInput（带校验与抖动反馈）"
        placeholder="输入邮箱，例如 dev@liquidglass.dev"
        :check="(v) => (v && !v.includes('@') ? '邮箱格式不正确（需包含 @）' : undefined)"
        @confirm="(v) => toast.success(`已确认：${v}`)"
      />
      <GlassSelect
        v-model="framework"
        label="GlassSelect（液态变形下拉选择）"
        :options="frameworks"
      />
      <GlassSearch
        v-model="query"
        label="GlassSearch"
        :layers="layers"
        :layers-after="600"
        @select="(item) => toast.show(`打开：${item.label}`)"
      />
    </div>
    <p class="lg-demo-note">点击搜索框并停留 0.6s，观察右侧分层筛选水滴链式弹出</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassInput, GlassSearch, GlassSelect, toast, type GlassSearchLayer } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const email = ref('')
const framework = ref('uni')
const query = ref('')

const frameworks = [
  { value: 'uni', label: 'uni-app (Vue 3 + TS)' },
  { value: 'vue', label: '纯 Vue 3 + Vite' },
  { value: 'wx', label: '微信小程序原生引擎' },
  { value: 'app', label: 'iOS / Android App' },
]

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
    label: '文档',
    icon: 'settings',
    items: [
      { value: 'wx', label: '微信小程序适配', description: 'useGlassBackdrop 与 .lg-paint' },
      { value: 'skill', label: 'Agent Skill', description: 'AI 一键接入指南' },
    ],
  },
]
</script>
