<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="280"
    filename="glass-button-corners.vue"
    :code="snippet"
  >
    <div class="draft-stage">
      <!-- 45° 建筑制图斜纹底图：斜线穿过直边与可调圆角时产生清晰的光学折移 -->
      <div class="draft-stripes" aria-hidden="true" />

      <GlassButton
        size="xl"
        :tint="0.25"
        :radius="radius"
        :label="isEn ? 'Create App' : '创建应用'"
      >
        <template #start>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <path d="M17.5 14v7M14 17.5h7" />
          </svg>
        </template>
      </GlassButton>

      <GlassButton
        size="xl"
        material="tinted"
        color="#18181b"
        :radius="radius"
        :label="isEn ? 'Import' : '导入模板'"
      />

      <GlassButton
        size="xl"
        material="tinted"
        color="#ffffff"
        :radius="radius"
        :label="isEn ? 'Export' : '导出'"
      />
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>圆角预设</label>
        <button
          v-for="preset in presets"
          :key="preset.value"
          type="button"
          class="lg-pill-btn"
          :class="{ 'lg-pill-btn--active': radius === preset.value }"
          @click="radius = preset.value"
        >
          {{ preset.label }}
        </button>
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

const radius = ref(14)
const presets = [
  { label: '8px 微方角', value: 8 },
  { label: '14px 现代方角', value: 14 },
  { label: '22px 柔方角', value: 22 },
  { label: '999px 全胶囊', value: 999 },
]

const snippet = computed(
  () => `<GlassButton size="xl" :tint="0.25" :radius="${radius.value}" label="创建应用" />
<GlassButton size="xl" material="tinted" color="#18181b" :radius="${radius.value}" label="导入模板" />
<GlassButton size="xl" material="tinted" color="#ffffff" :radius="${radius.value}" label="导出" />`,
)
</script>

<style scoped>
.draft-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 264px;
  padding: 0 20px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 14px;
  overflow: hidden;
}

.draft-stripes {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(15, 23, 42, 0.085) 0px,
    rgba(15, 23, 42, 0.085) 1px,
    transparent 1px,
    transparent 14px
  );
  mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%);
  -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 12%, #000 88%, transparent 100%);
}

:global(.lg-theme-dark .draft-stripes),
:global(.dark .draft-stripes) {
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(255, 255, 255, 0.12) 0px,
    rgba(255, 255, 255, 0.12) 1px,
    transparent 1px,
    transparent 14px
  );
}
</style>
