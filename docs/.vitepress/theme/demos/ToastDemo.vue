<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lg-demo-row">
      <GlassButton label="普通通知" @click="toast.show('配置已自动保存到本地')" />
      <GlassButton label="成功通知" material="tinted" color="#0d9488" @click="toast.success('多端编译全部通过')" />
      <GlassButton label="错误通知" material="tinted" color="#dc2626" @click="toast.error('网络连接超时，请重试')" />
      <GlassButton label="Promise 状态流" @click="runPromise" />
      <GlassButton label="清空全部" size="sm" @click="toast.dismiss()" />
    </div>
    <p class="lg-demo-note">悬浮在右上角通知卡片上会自动暂停倒计时并展开堆叠</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { GlassButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

function runPromise() {
  void toast.promise(new Promise((resolve) => setTimeout(resolve, 1100)), {
    pending: '正在构建多端产物…',
    success: 'H5 / 小程序 / Web 全部完成',
    error: '构建失败',
  })
}

const snippet = `import { toast } from 'liquid-glass-uni/web'

toast.show('配置已自动保存到本地')
toast.success('多端编译全部通过')
toast.promise(fetchTask(), {
  pending: '正在构建…',
  success: '全部完成',
  error: '失败',
})`
</script>
