<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-row">
      <GlassButtonGroup
        v-model="mode"
        :items="items"
        label="视图切换"
        :orientation="orientation"
        :icon-only="iconOnly"
        :selectable="selectable"
      />
    </div>
    <p class="lg-demo-note">当前选中：{{ mode }}</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>方向</label>
        <select v-model="orientation">
          <option value="horizontal">horizontal</option>
          <option value="vertical">vertical</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="iconOnly" type="checkbox" /> 仅图标</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="selectable" type="checkbox" /> 保持选中态</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassButtonGroup } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const mode = ref('sun')
const orientation = ref<'horizontal' | 'vertical'>('horizontal')
const iconOnly = ref(false)
const selectable = ref(true)

const items = [
  { value: 'sun', label: '浅色', icon: 'sun' as const },
  { value: 'moon', label: '深色', icon: 'moon' as const },
  { value: 'bell', label: '提醒', icon: 'bell' as const },
  { value: 'settings', label: '配置', icon: 'settings' as const },
]

const snippet = computed(
  () => `<GlassButtonGroup
  v-model="mode"
  :items="items"
  label="视图切换"
  orientation="${orientation.value}"
  :icon-only="${iconOnly.value}"
  :selectable="${selectable.value}"
/>`,
)
</script>
