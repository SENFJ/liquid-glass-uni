<template>
  <DemoStage default-wallpaper="aurora">
    <div class="lg-demo-col">
      <GlassSlideToConfirm
        label="右滑以确认支付 ¥99.00"
        pending-label="正在验证…"
        success-label="支付成功"
        :action="confirmWork"
        :reset-after="2000"
        @confirm="toast.success('确认动作已执行')"
      />
      <GlassSlideToConfirm
        label="极简无填充轨道"
        color="#7c3aed"
        :fill="false"
        size="lg"
        :action="confirmWork"
        :reset-after="2000"
      />
    </div>
    <p class="lg-demo-note">中途松手滑块会按弹簧阻尼弹回；拖过阈值（默认 90%）自动进入异步确认态</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { GlassSlideToConfirm, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const confirmWork = () => new Promise((resolve) => setTimeout(resolve, 900))
</script>
