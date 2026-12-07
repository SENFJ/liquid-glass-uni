<template>
  <DemoStage default-wallpaper="ocean" :min-height="260" :code="snippet">
    <div class="card-demo-wrap">
      <div class="card-demo-stripes" aria-hidden="true">
        <span>REFRACTION · LIQUID GLASS · WEBGL2 · SPRING PHYSICS</span>
        <span>H5 · iOS · ANDROID · WECHAT MINIPROGRAM · VUE 3</span>
      </div>
      <GlassCard :tint="tint" :blur="blur" :radius="radius" :live="live" class="card-demo-surface">
        <div class="card-demo-body">
          <strong>实时折射玻璃卡片</strong>
          <p>
            拖动下方 <code>tint</code>、<code>blur</code> 与 <code>radius</code> 滑块，直观感受光学边缘折射变化。
          </p>
        </div>
      </GlassCard>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0.1" max="0.95" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>blur</label>
        <input v-model.number="blur" type="range" min="0" max="20" step="1" />
        <span class="lg-ctrl-val">{{ blur }}px</span>
      </div>
      <div class="lg-ctrl-item">
        <label>radius</label>
        <input v-model.number="radius" type="range" min="8" max="40" step="2" />
        <span class="lg-ctrl-val">{{ radius }}px</span>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="live" type="checkbox" /> live 实时采样</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { GlassCard } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const tint = ref(0.7)
const blur = ref(4)
const radius = ref(28)
const live = ref(true)

const snippet = computed(
  () => `<GlassCard :tint="${tint.value}" :blur="${blur.value}" :radius="${radius.value}" :live="${live.value}">
  <div style="padding: 22px">实时折射玻璃卡片</div>
</GlassCard>`,
)
</script>

<style scoped>
.card-demo-wrap {
  position: relative;
  width: 100%;
  max-width: 460px;
  padding: 28px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 18px;
}
.card-demo-stripes {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-around;
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: rgba(255, 255, 255, 0.72);
  white-space: nowrap;
  pointer-events: none;
  animation: lg-card-drift 10s linear infinite alternate;
}
@keyframes lg-card-drift {
  from {
    transform: translateX(-20%);
  }
  to {
    transform: translateX(12%);
  }
}
.card-demo-surface {
  width: 100%;
  max-width: 360px;
}
.card-demo-body {
  padding: 22px;
}
.card-demo-body strong {
  display: block;
  font-size: 16px;
  margin-bottom: 8px;
}
.card-demo-body p {
  margin: 0;
  font-size: 13px;
  line-height: 1.65;
  opacity: 0.86;
}
</style>
