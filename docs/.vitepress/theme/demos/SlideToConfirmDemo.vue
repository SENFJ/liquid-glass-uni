<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-col">
      <GlassSlideToConfirm
        label="右滑以确认支付 ¥99.00"
        pending-label="正在验证…"
        success-label="支付成功"
        :size="size"
        :fill="fill"
        :shimmer="shimmer"
        :color="color"
        :action="confirmWork"
        :reset-after="2000"
        @confirm="toast.success('确认动作已执行')"
      />
    </div>
    <p class="lg-demo-note">未达阈值（90%）松手自动按阻尼弹回</p>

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
        <label>主题色</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="fill" type="checkbox" /> 轨道填充</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="shimmer" type="checkbox" /> 文字流光</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassSlideToConfirm, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const size = ref<'sm' | 'md' | 'lg' | 'xl'>('md')
const fill = ref(true)
const shimmer = ref(true)
const color = ref('#3291ff')

const confirmWork = () => new Promise((resolve) => setTimeout(resolve, 900))
const snippet = computed(
  () => `<GlassSlideToConfirm
  label="右滑以确认支付 ¥99.00"
  size="${size.value}"
  color="${color.value}"
  :fill="${fill.value}"
  :shimmer="${shimmer.value}"
  :action="submit"
  :reset-after="2000"
/>`,
)
</script>
