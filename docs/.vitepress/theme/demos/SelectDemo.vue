<template>
  <DemoStage default-wallpaper="aurora" show-tempo :code="snippet">
    <div class="lg-demo-col">
      <GlassSelect v-model="platform" label="选择目标运行端" :options="options" :disabled="disabled" />
    </div>
    <p class="lg-demo-note">当前值：{{ platform }}（顶栏可切换标准/疾速展开节奏）</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label><input v-model="disabled" type="checkbox" /> 禁用</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassSelect } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const platform = ref('uni')
const disabled = ref(false)

const options = [
  { value: 'uni', label: 'uni-app (Vue 3 + TS)' },
  { value: 'vue', label: '纯 Vue 3 + Vite' },
  { value: 'wx', label: '微信小程序原生引擎' },
  { value: 'app', label: 'iOS / Android App (renderjs)' },
]

const snippet = computed(
  () => `<GlassSelect
  v-model="platform"
  label="选择目标运行端"
  :options="options"
  :disabled="${disabled.value}"
/>`,
)
</script>
