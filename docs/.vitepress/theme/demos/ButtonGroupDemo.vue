<template>
  <DemoStage default-wallpaper="aurora">
    <div class="lg-demo-row">
      <GlassButtonGroup v-model="mode" :items="items" label="视图切换" />
      <GlassButtonGroup v-model="iconMode" :items="items" label="仅图标" icon-only />
    </div>
    <p class="lg-demo-note">当前选中：{{ mode }}（支持键盘方向键切换焦点与选项）</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassButtonGroup } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const mode = ref('sun')
const iconMode = ref('bell')
const items = [
  { value: 'sun', label: '浅色', icon: 'sun' as const },
  { value: 'moon', label: '深色', icon: 'moon' as const },
  { value: 'bell', label: '提醒', icon: 'bell' as const },
  { value: 'settings', label: '配置', icon: 'settings' as const },
]
</script>
