<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <template #default="{ dark }">
      <div class="lg-demo-col" style="align-items: center;">
        <GlassTabs
          v-model="current"
          :options="options"
          label="主导航"
          :layout="layout"
          :size="size"
          :dark="dark"
        />
        <p class="lg-demo-note">当前选中：{{ current }}（按住高亮透镜可直接左右拖拽切换）</p>
      </div>
    </template>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>布局</label>
        <select v-model="layout">
          <option value="auto">auto</option>
          <option value="equal">equal</option>
          <option value="scroll">scroll</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>尺寸</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
        </select>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassTabs } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const current = ref<string | null>('overview')
const layout = ref<'auto' | 'equal' | 'scroll'>('auto')
const size = ref<'sm' | 'md' | 'lg'>('md')

const options = [
  { value: 'overview', label: '总览' },
  { value: 'optics', label: '光学折射' },
  { value: 'physics', label: '弹簧物理' },
  { value: 'multi', label: '多端适配' },
]

const snippet = computed(
  () => `<GlassTabs
  v-model="current"
  :options="options"
  label="主导航"
  layout="${layout.value}"
  size="${size.value}"
/>`,
)
</script>
