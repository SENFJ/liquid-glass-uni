<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    show-tempo
    :min-height="310"
    filename="glass-button-optics.vue"
    :code="snippet"
  >
    <div class="optics-stage">
      <!-- 原创光学同心波纹 + 十字光轴参考场：曲线穿过胶囊玻璃边缘产生双重折射 -->
      <div class="optics-field" aria-hidden="true">
        <span class="optics-ring optics-ring--1" />
        <span class="optics-ring optics-ring--2" />
        <span class="optics-ring optics-ring--3" />
        <span class="optics-ring optics-ring--4" />
        <span class="optics-axis optics-axis--h" />
        <span class="optics-axis optics-axis--v" />
        <span class="optics-axis optics-axis--d1" />
        <span class="optics-axis optics-axis--d2" />
        <span class="optics-deg optics-deg--top">0°</span>
        <span class="optics-deg optics-deg--right">90°</span>
      </div>

      <GlassButton
        :label="running ? (isEn ? 'Engine Live' : '引擎运行中') : isEn ? 'Launch Glass' : '启动液态玻璃'"
        :material="material"
        :size="size"
        :tint="tint"
        :color="material === 'tinted' ? color : undefined"
        :radius="square ? 16 : undefined"
        :pull="pull"
        @click="running = !running"
      >
        <template #start>
          <svg
            v-if="!running"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.1"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <svg
            v-else
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 12.5l2.4 2.4 4.8-5.2" />
          </svg>
        </template>
      </GlassButton>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>材质</label>
        <select v-model="material">
          <option value="clear">clear</option>
          <option value="tinted">tinted</option>
        </select>
      </div>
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
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>主题色</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="square" type="checkbox" /> 方形圆角</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="pull" type="checkbox" /> 拖拽牵引 pull</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassButton } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const running = ref(false)
const material = ref<'clear' | 'tinted'>('clear')
const size = ref<'sm' | 'md' | 'lg' | 'xl'>('xl')
const tint = ref(0)
const color = ref('#2563eb')
const square = ref(false)
const pull = ref(true)

const snippet = computed(
  () => `<GlassButton
  :label="running ? '引擎运行中' : '启动液态玻璃'"
  material="${material.value}"
  size="${size.value}"
  :tint="${tint.value}"${material.value === 'tinted' ? `\n  color="${color.value}"` : ''}${square.value ? '\n  :radius="16"' : ''}${!pull.value ? '\n  :pull="false"' : ''}
  @click="running = !running"
>
  <template #start><BoltIcon /></template>
</GlassButton>`,
)
</script>

<style scoped>
.optics-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 292px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.optics-field {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  mask-image: radial-gradient(circle at center, #000 32%, transparent 74%);
  -webkit-mask-image: radial-gradient(circle at center, #000 32%, transparent 74%);
}

.optics-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.13);
}

.optics-ring--1 {
  width: 112px;
  height: 112px;
  border-color: rgba(37, 99, 235, 0.24);
}

.optics-ring--2 {
  width: 196px;
  height: 196px;
}

.optics-ring--3 {
  width: 288px;
  height: 288px;
  border-style: dashed;
}

.optics-ring--4 {
  width: 392px;
  height: 392px;
}

.optics-axis {
  position: absolute;
  top: 50%;
  left: 50%;
  background: rgba(15, 23, 42, 0.09);
}

.optics-axis--h {
  width: 440px;
  height: 1px;
  transform: translate(-50%, -50%);
}

.optics-axis--v {
  width: 1px;
  height: 260px;
  transform: translate(-50%, -50%);
}

.optics-axis--d1 {
  width: 360px;
  height: 1px;
  transform: translate(-50%, -50%) rotate(30deg);
}

.optics-axis--d2 {
  width: 360px;
  height: 1px;
  transform: translate(-50%, -50%) rotate(-30deg);
}

.optics-deg {
  position: absolute;
  font-family: var(--vp-font-family-mono);
  font-size: 10px;
  color: rgba(15, 23, 42, 0.36);
}

.optics-deg--top {
  top: 22px;
  left: calc(50% + 6px);
}

.optics-deg--right {
  top: calc(50% - 16px);
  left: calc(50% + 162px);
}

:global(.lg-theme-dark) .optics-ring,
:global(.dark) .optics-ring {
  border-color: rgba(255, 255, 255, 0.16);
}

:global(.lg-theme-dark) .optics-axis,
:global(.dark) .optics-axis {
  background: rgba(255, 255, 255, 0.11);
}

:global(.lg-theme-dark) .optics-deg,
:global(.dark) .optics-deg {
  color: rgba(255, 255, 255, 0.4);
}
</style>
