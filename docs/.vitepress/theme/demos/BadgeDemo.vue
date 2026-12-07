<template>
  <DemoStage default-wallpaper="ocean" :code="snippet">
    <div class="lg-demo-row">
      <GlassBadge label="LIVE" :color="color" :speed="speed" :tint="tint" />
      <GlassBadge label="BETA" color="#7c3aed" :speed="speed" :tint="tint" />
      <GlassBadge label="NEW" color="#0d9488" dot-color="#a7f3d0" :speed="speed" :tint="tint" />
    </div>
    <p class="lg-demo-note">拖动速度与着色滑块实时调节柱面流动效果</p>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>speed</label>
        <input v-model.number="speed" type="range" min="0.1" max="1.2" step="0.05" />
        <span class="lg-ctrl-val">{{ speed.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0.2" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>主题色</label>
        <input v-model="color" type="color" />
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassBadge } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const speed = ref(0.45)
const tint = ref(0.82)
const color = ref('#2563eb')

const snippet = computed(
  () => `<GlassBadge label="LIVE" color="${color.value}" :speed="${speed.value}" :tint="${tint.value}" />`,
)
</script>
