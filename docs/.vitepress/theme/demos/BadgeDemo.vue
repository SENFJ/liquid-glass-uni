<template>
  <DemoStage default-wallpaper="studio" :min-height="330" filename="glass-badge-flow.vue" :code="snippet">
    <div class="badge-showcase">
      <!-- 上半区：光学透镜主角徽章（配合预设词条与背后斜纹折射参考线） -->
      <div class="badge-hero">
        <div class="badge-hero__stripes" aria-hidden="true" />
        <GlassBadge :label="label" :color="color" :speed="speed" :tint="tint" />
        <div class="badge-word-bar">
          <button
            v-for="word in words"
            :key="word"
            type="button"
            class="badge-word-chip"
            :class="{ 'badge-word-chip--active': label === word }"
            @click="label = word"
          >
            {{ word }}
          </button>
        </div>
      </div>

      <!-- 下半区：明暗双色真实标题栏应用墙 -->
      <div class="badge-wall">
        <div class="badge-row badge-row--light">
          <div class="badge-row__copy">
            <strong>{{ isEn ? 'WebGL2 Shader Pipeline' : 'WebGL2 光学着色管线' }}</strong>
            <span>{{ isEn ? 'Shared context · zero idle cost' : '单上下文共享 · 静止零功耗' }}</span>
          </div>
          <GlassBadge label="LIVE" color="#2563eb" :speed="speed" :tint="tint" />
        </div>

        <div class="badge-row badge-row--dark">
          <div class="badge-row__copy">
            <strong>{{ isEn ? 'WeChat Offscreen Engine' : '微信小程序离屏引擎' }}</strong>
            <span>{{ isEn ? 'Offscreen WebGL2 → Canvas2D' : '离屏 WebGL2 → Canvas2D 自动降级' }}</span>
          </div>
          <GlassBadge label="BETA" color="#7c3aed" dot-color="#e9d5ff" :speed="speed" :tint="tint" />
        </div>

        <div class="badge-row badge-row--light">
          <div class="badge-row__copy">
            <strong>{{ isEn ? 'Auto-Import Resolver' : 'Volar 全局类型与按需解析' }}</strong>
            <span>{{ isEn ? '77 Glass* components ready' : '77 个 Glass* 组件零配置补全' }}</span>
          </div>
          <GlassBadge label="NEW" color="#0d9488" dot-color="#a7f3d0" :speed="speed" :tint="tint" />
        </div>
      </div>
    </div>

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
        <label>{{ isEn ? 'Color' : '主题色' }}</label>
        <input v-model="color" type="color" />
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassBadge } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const words = ['LIVE', 'NEW', 'BETA', 'PRO', '60FPS'] as const
const label = ref<string>('LIVE')
const speed = ref(0.45)
const tint = ref(0.82)
const color = ref('#2563eb')

const snippet = computed(
  () => `<GlassBadge
  label="${label.value}"
  color="${color.value}"
  :speed="${speed.value}"
  :tint="${tint.value}"
/>`,
)
</script>

<style scoped>
.badge-showcase {
  width: 100%;
  max-width: 580px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.badge-hero {
  position: relative;
  isolation: isolate;
  padding: 26px 20px 18px;
  border-radius: 20px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.72);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  overflow: hidden;
}

.badge-hero__stripes {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: repeating-linear-gradient(
    -45deg,
    rgba(37, 99, 235, 0.06) 0px,
    rgba(37, 99, 235, 0.06) 1px,
    transparent 1px,
    transparent 14px
  );
}

.badge-word-bar {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
}

.badge-word-chip {
  border: 0;
  padding: 3px 10px;
  border-radius: 999px;
  background: transparent;
  color: #475569;
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
}

.badge-word-chip--active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}

.badge-wall {
  display: grid;
  gap: 10px;
}

.badge-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 16px;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.badge-row--light {
  background: rgba(255, 255, 255, 0.78);
  color: #0f172a;
}

.badge-row--dark {
  background: linear-gradient(135deg, #111827 0%, #1e1b4b 100%);
  border-color: rgba(255, 255, 255, 0.12);
  color: #f8fafc;
}

.badge-row__copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.badge-row__copy strong {
  font-size: 13px;
  font-weight: 600;
}

.badge-row__copy span {
  font-size: 11.5px;
  opacity: 0.68;
}

:global(.lg-theme-dark) .badge-hero,
:global(.dark) .badge-hero,
:global(.lg-theme-dark) .badge-row--light,
:global(.dark) .badge-row--light {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  color: #f8fafc;
}

:global(.lg-theme-dark) .badge-word-bar,
:global(.dark) .badge-word-bar {
  background: rgba(255, 255, 255, 0.08);
}

:global(.lg-theme-dark) .badge-word-chip,
:global(.dark) .badge-word-chip {
  color: rgba(248, 250, 252, 0.68);
}

:global(.lg-theme-dark) .badge-word-chip--active,
:global(.dark) .badge-word-chip--active {
  background: #27272f;
  color: #ffffff;
}
</style>
