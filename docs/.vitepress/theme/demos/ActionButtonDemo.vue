<template>
  <DemoStage default-wallpaper="aurora" show-tempo :code="snippet">
    <div class="lg-demo-row">
      <GlassActionButton
        label="发布更新"
        :material="material"
        :size="size"
        :tint="tint"
        :action="okAction"
        :reset-after="1800"
        @success="toast.success('发布成功！')"
      />
      <GlassActionButton
        label="模拟失败重试"
        :action="failOnce"
        @error="toast.error('请求失败，点击按钮即可重试')"
        @success="toast.success('重试成功！')"
      />
    </div>
    <p class="lg-demo-note">点击按钮观察液态水滴箭头融回主体，支持顶栏切换标准/疾速节奏</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>材质</label>
        <select v-model="material">
          <option value="clear">clear</option>
          <option value="tinted">tinted</option>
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
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassActionButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const material = ref<'clear' | 'tinted'>('clear')
const size = ref<'sm' | 'md' | 'lg'>('md')
const tint = ref(0.6)
const attempts = ref(0)

const okAction = () => new Promise((resolve) => setTimeout(resolve, 950))
const failOnce = () =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      attempts.value++
      if (attempts.value % 2 === 1) reject(new Error('network'))
      else resolve(true)
    }, 800)
  })

const snippet = computed(
  () => `<GlassActionButton
  label="发布更新"
  material="${material.value}"
  size="${size.value}"
  :tint="${tint.value}"
  :action="deploy"
  :reset-after="1800"
/>`,
)
</script>
