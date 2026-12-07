<template>
  <DemoStage default-wallpaper="ocean" :code="snippet">
    <div class="lg-demo-row">
      <GlassActionButton
        label="触发全屏光学水波转场"
        :action="quickWork"
        :sweep="{ change: flipWave, from }"
        :reset-after="1200"
      />
    </div>
    <p class="lg-demo-note">已触发水波转场 {{ waveCount }} 次（支持 View Transition API 的浏览器呈现真实折射水波）</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>扩散起点 from</label>
        <select v-model="from">
          <option value="bottom">bottom</option>
          <option value="top">top</option>
          <option value="center">center</option>
        </select>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassActionButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const from = ref<'bottom' | 'top' | 'center'>('bottom')
const waveCount = ref(0)

const quickWork = () => new Promise((resolve) => setTimeout(resolve, 450))
function flipWave() {
  waveCount.value++
  toast.success(`第 ${waveCount.value} 次全屏光学转场完成`)
}

const snippet = computed(
  () => `<GlassActionButton
  label="触发全屏光学水波转场"
  :action="asyncWork"
  :sweep="{ change: applySceneChange, from: '${from.value}' }"
/>`,
)
</script>
