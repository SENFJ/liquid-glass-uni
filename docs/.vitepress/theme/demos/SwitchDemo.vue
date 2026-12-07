<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-row">
      <GlassSwitch
        v-model="on"
        label="光学折射开关"
        description="支持点击与横向拖拽拨动"
        :size="size"
        :color="color"
        :label-side="labelSide"
        :disabled="disabled"
      />
    </div>
    <p class="lg-demo-note">当前状态：{{ on ? '开启' : '关闭' }}</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>尺寸</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>文字位置</label>
        <select v-model="labelSide">
          <option value="right">right</option>
          <option value="left">left</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>主题色</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="disabled" type="checkbox" /> 禁用</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassSwitch } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const on = ref(true)
const size = ref<'sm' | 'md' | 'lg'>('md')
const labelSide = ref<'left' | 'right'>('right')
const color = ref('#3478f6')
const disabled = ref(false)

const snippet = computed(
  () => `<GlassSwitch
  v-model="on"
  label="光学折射开关"
  description="支持点击与横向拖拽拨动"
  size="${size.value}"
  label-side="${labelSide.value}"
  color="${color.value}"
  :disabled="${disabled.value}"
/>`,
)
</script>
