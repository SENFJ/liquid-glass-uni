<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    show-tempo
    :min-height="300"
    filename="glass-button-clear.vue"
    :code="snippet"
  >
    <div class="btn-clear-stage">
      <!-- 13×7 径向渐隐精密参考网格，清楚呈现透明玻璃边缘对直线的实时折射弯曲 -->
      <div class="btn-clear-grid" aria-hidden="true">
        <span
          v-for="cell in gridCells"
          :key="cell.id"
          class="btn-clear-cell"
          :style="{ opacity: cell.opacity }"
        >
          <span class="btn-clear-line-h" />
          <span class="btn-clear-line-v" />
        </span>
      </div>

      <GlassButton
        :label="playing ? (isEn ? 'Playing' : '播放中') : isEn ? 'Play' : '播放'"
        :material="material"
        :size="size"
        :tint="tint"
        :color="material === 'tinted' ? color : undefined"
        :radius="square ? 16 : undefined"
        :pull="pull"
        @click="togglePlay"
      >
        <template #start>
          <svg
            v-if="!playing"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
          </svg>
          <svg
            v-else
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <rect x="6" y="5" width="4" height="14" rx="1.2" />
            <rect x="14" y="5" width="4" height="14" rx="1.2" />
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

const COLS = 13
const ROWS = 7

function cellFade(col: number, row: number) {
  const distance = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - distance) / 0.45))
}

const gridCells = Array.from({ length: COLS * ROWS }, (_, i) => ({
  id: i,
  opacity: cellFade(i % COLS, Math.floor(i / COLS)),
}))

const playing = ref(false)
const material = ref<'clear' | 'tinted'>('clear')
const size = ref<'sm' | 'md' | 'lg' | 'xl'>('xl')
const tint = ref(0)
const color = ref('#2563eb')
const square = ref(false)
const pull = ref(true)

function togglePlay() {
  playing.value = !playing.value
}

const snippet = computed(
  () => `<GlassButton
  :label="playing ? '播放中' : '播放'"
  material="${material.value}"
  size="${size.value}"
  :tint="${tint.value}"${material.value === 'tinted' ? `\n  color="${color.value}"` : ''}${square.value ? '\n  :radius="16"' : ''}${!pull.value ? '\n  :pull="false"' : ''}
  @click="playing = !playing"
>
  <template #start><PlayIcon /></template>
</GlassButton>`,
)
</script>

<style scoped>
.btn-clear-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 288px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.btn-clear-grid {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: -1;
  transform: translate(-50%, -50%);
  display: grid;
  grid-template-columns: repeat(13, 40px);
  pointer-events: none;
}

.btn-clear-cell {
  position: relative;
  width: 40px;
  height: 40px;
}

.btn-clear-line-h {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  height: 1px;
  background: rgba(0, 0, 0, 0.11);
}

.btn-clear-line-v {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 1px;
  background: rgba(0, 0, 0, 0.11);
}

:global(.lg-theme-dark) .btn-clear-line-h,
:global(.lg-theme-dark) .btn-clear-line-v,
:global(.dark) .btn-clear-line-h,
:global(.dark) .btn-clear-line-v {
  background: rgba(255, 255, 255, 0.14);
}
</style>
