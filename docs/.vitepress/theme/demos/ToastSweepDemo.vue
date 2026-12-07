<template>
  <DemoStage default-wallpaper="aurora" :min-height="220">
    <div class="lg-demo-row">
      <GlassButton label="普通通知" @click="toast.show('配置已自动保存到本地')" />
      <GlassButton label="成功通知" material="tinted" color="#0d9488" @click="toast.success('多端编译全部通过')" />
      <GlassButton label="错误通知" material="tinted" color="#dc2626" @click="toast.error('网络连接超时，请重试')" />
      <GlassButton label="Promise 状态流" @click="runPromise" />
    </div>
    <div class="lg-demo-row">
      <GlassActionButton
        label="触发全屏光学水波转场（Sweep）"
        :action="quickWork"
        :sweep="{ change: flipPalette, from: 'bottom' }"
        :reset-after="1200"
      />
    </div>
    <p class="lg-demo-note">水波转场次数：{{ waveCount }}（支持 View Transition API 的浏览器呈现真实折射水波）</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassActionButton, GlassButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const waveCount = ref(0)
const quickWork = () => new Promise((resolve) => setTimeout(resolve, 450))
function flipPalette() {
  waveCount.value++
  toast.success(`第 ${waveCount.value} 次全屏光学转场完成`)
}
function runPromise() {
  void toast.promise(new Promise((resolve) => setTimeout(resolve, 1100)), {
    pending: '正在上传构建产物…',
    success: '上传成功，文档已就绪',
    error: '上传失败',
  })
}
</script>
