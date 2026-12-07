<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="268"
    filename="glass-button-corners.vue"
    :code="snippet"
  >
    <template #default="{ dark }">
      <div class="corner-stage">
        <!-- 轻盈冰川斜纹与柔光带：清晰展示直边与自定义圆角处的光学折移 -->
        <div class="corner-glow" aria-hidden="true" />
        <div class="corner-lines" aria-hidden="true" />

        <GlassButton
          size="lg"
          :tint="0.24"
          :radius="radius"
          :label="isEn ? 'Create App' : '创建应用'"
        >
          <template #start>
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <path d="M17.5 14v7M14 17.5h7" />
            </svg>
          </template>
        </GlassButton>

        <GlassButton
          size="lg"
          material="tinted"
          color="#0071e3"
          :radius="radius"
          :label="isEn ? 'Import' : '导入模板'"
        />

        <GlassButton
          size="lg"
          material="tinted"
          :color="dark ? '#283548' : '#ffffff'"
          :radius="radius"
          :label="isEn ? 'Export' : '导出'"
        />
      </div>
    </template>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Corner radius' : '圆角预设' }}</label>
        <div class="lg-segmented" role="group" :aria-label="isEn ? 'Corner radius' : '圆角预设'">
          <button
            v-for="preset in presets"
            :key="preset.value"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': radius === preset.value }"
            @click="radius = preset.value"
          >
            {{ isEn ? preset.en : preset.zh }}
          </button>
        </div>
        <span class="lg-ctrl-val">{{ radius === 999 ? 'pill' : radius + 'px' }}</span>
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
  { zh: '微方角', en: 'Subtle', value: 8 },
  { zh: '现代方角', en: 'Modern', value: 14 },
  { zh: '柔方角', en: 'Soft', value: 22 },
  { zh: '全胶囊', en: 'Pill', value: 999 },
]

const snippet = computed(
  () => `<GlassButton size="lg" :tint="0.24" :radius="${radius.value}" label="创建应用" />
<GlassButton size="lg" material="tinted" color="#0071e3" :radius="${radius.value}" label="导入模板" />
<GlassButton size="lg" material="tinted" color="#ffffff" :radius="${radius.value}" label="导出" />`,
)
</script>

<style scoped>
.corner-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 248px;
  padding: 0 24px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 14px;
  overflow: hidden;
}

.corner-glow {
  position: absolute;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background: radial-gradient(
    ellipse 64% 66% at 50% 50%,
    rgba(186, 230, 253, 0.28) 0%,
    rgba(224, 242, 254, 0.1) 54%,
    transparent 82%
  );
}

.corner-lines {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(2, 132, 199, 0.085) 0px,
    rgba(2, 132, 199, 0.085) 1px,
    transparent 1px,
    transparent 18px
  );
  mask-image: radial-gradient(ellipse 74% 76% at center, #000 38%, transparent 86%);
  -webkit-mask-image: radial-gradient(ellipse 74% 76% at center, #000 38%, transparent 86%);
}

:global(.lg-theme-dark .corner-glow),
:global(.dark .corner-glow) {
  background: radial-gradient(
    ellipse 64% 66% at 50% 50%,
    rgba(56, 189, 248, 0.16) 0%,
    rgba(56, 189, 248, 0.04) 56%,
    transparent 82%
  );
}

:global(.lg-theme-dark .corner-lines),
:global(.dark .corner-lines) {
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(148, 197, 255, 0.12) 0px,
    rgba(148, 197, 255, 0.12) 1px,
    transparent 1px,
    transparent 18px
  );
}
</style>
