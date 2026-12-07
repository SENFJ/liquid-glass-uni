<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-col">
      <GlassRangeSlider
        v-model="value"
        label="光学折射滑块"
        :size="size"
        :color="color"
        :show-value="showValue"
        :refraction="refraction"
        :min="0"
        :max="100"
      />
    </div>
    <p class="lg-demo-note">按住滑块拖动可体验速度形变拉伸与光学放大效果</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>尺寸</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
          <option value="xl">xl</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>折射率</label>
        <input v-model.number="refraction" type="range" min="0.5" max="2" step="0.1" />
        <span class="lg-ctrl-val">{{ refraction.toFixed(1) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>主题色</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="showValue" type="checkbox" /> 显示数值</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassRangeSlider } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const value = ref(64)
const size = ref<'sm' | 'md' | 'lg' | 'xl'>('lg')
const color = ref('#3478f6')
const showValue = ref(true)
const refraction = ref(1.0)

const snippet = computed(
  () => `<GlassRangeSlider
  v-model="value"
  label="光学折射滑块"
  size="${size.value}"
  color="${color.value}"
  :refraction="${refraction.value}"
  :show-value="${showValue.value}"
/>`,
)
</script>
