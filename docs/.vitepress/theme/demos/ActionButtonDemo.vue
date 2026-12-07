<template>
  <DemoStage default-wallpaper="aurora" show-tempo>
    <div class="lg-demo-row">
      <GlassActionButton
        label="发布更新"
        :action="okAction"
        :reset-after="1800"
        @success="toast.success('发布成功！')"
      />
      <GlassActionButton
        label="着色模式"
        material="tinted"
        :action="okAction"
        :reset-after="1800"
      />
      <GlassActionButton
        label="模拟失败重试"
        :action="failOnce"
        @error="toast.error('请求失败，点击按钮即可重试')"
        @success="toast.success('重试成功！')"
      />
    </div>
    <p class="lg-demo-note">点击按钮观察右侧液态水滴箭头平滑融回主体并在完成后回弹</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassActionButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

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
</script>
