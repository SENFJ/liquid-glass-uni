<template>
  <DemoStage default-wallpaper="ocean">
    <div class="lg-demo-row">
      <GlassButton label="透明玻璃" @click="count++" />
      <GlassButton label="着色玻璃" material="tinted" color="#2563eb" @click="count++" />
      <GlassButton label="自定义色彩" material="tinted" color="#7c3aed" @click="count++" />
    </div>
    <div class="lg-demo-row">
      <GlassButton label="Small" size="sm" @click="count++" />
      <GlassButton label="Medium" size="md" @click="count++" />
      <GlassButton label="Large" size="lg" @click="count++" />
      <GlassButton label="已禁用" disabled />
    </div>
    <p class="lg-demo-note">点击次数：{{ count }}（按住按钮并轻拖光标可感受光学边缘牵引）</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const count = ref(0)
</script>
