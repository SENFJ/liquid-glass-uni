<template>
  <DemoStage default-wallpaper="aurora">
    <template #default="{ dark }">
      <div class="lg-demo-col" style="align-items: center;">
        <GlassTabs v-model="current" :options="options" label="主导航" :dark="dark" />
        <GlassTabs
          v-model="equalTab"
          :options="equalOptions"
          label="等宽导航"
          layout="equal"
          size="lg"
          :dark="dark"
        />
        <p class="lg-demo-note">当前选中：{{ current }} / {{ equalTab }}（可直接在标签栏上按住左右拖拽透镜）</p>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassTabs } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const current = ref<string | null>('overview')
const equalTab = ref<string | null>('h5')

const options = [
  { value: 'overview', label: '总览' },
  { value: 'optics', label: '光学折射' },
  { value: 'physics', label: '弹簧物理' },
  { value: 'multi', label: '多端适配' },
]

const equalOptions = [
  { value: 'h5', label: 'H5' },
  { value: 'wx', label: '微信小程序' },
  { value: 'app', label: 'iOS / Android' },
]
</script>
