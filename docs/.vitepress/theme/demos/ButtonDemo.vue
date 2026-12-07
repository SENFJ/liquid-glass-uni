<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    show-tempo
    :min-height="316"
    filename="glass-button-optics.vue"
    :code="snippet"
  >
    <div class="crystal-stage">
      <!-- 清透水光折射场：柔和冰川天光 + 细微棱镜色带与微距光栅，避免厚重工业线条 -->
      <div class="crystal-glow" aria-hidden="true" />
      <div class="crystal-prism" aria-hidden="true">
        <span class="crystal-prism__beam crystal-prism__beam--sky" />
        <span class="crystal-prism__beam crystal-prism__beam--aqua" />
      </div>
      <div class="crystal-lines" aria-hidden="true" />

      <GlassButton
        :label="playing ? (isEn ? 'Pause' : '暂停') : isEn ? 'Play' : '播放'"
        :material="material"
        :size="size"
        :tint="tint"
        :color="material === 'tinted' ? color : undefined"
        :radius="square ? 16 : undefined"
        :pull="pull"
        @click="playing = !playing"
      >
        <template #start>
          <svg
            v-if="!playing"
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
          </svg>
          <svg
            v-else
            width="17"
            height="17"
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
        <label>{{ isEn ? 'Material' : '材质' }}</label>
        <div class="lg-segmented" role="group" :aria-label="isEn ? 'Material' : '材质'">
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': material === 'clear' }"
            @click="material = 'clear'"
          >
            clear
          </button>
          <button
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': material === 'tinted' }"
            @click="material = 'tinted'"
          >
            tinted
          </button>
        </div>
      </div>

      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <div class="lg-segmented" role="group" :aria-label="isEn ? 'Size' : '尺寸'">
          <button
            v-for="s in sizes"
            :key="s"
            type="button"
            class="lg-segmented__btn"
            :class="{ 'lg-segmented__btn--active': size === s }"
            @click="size = s"
          >
            {{ s }}
          </button>
        </div>
      </div>

      <div v-if="material === 'clear'" class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0" max="1" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>

      <div v-else class="lg-ctrl-item">
        <label>{{ isEn ? 'Color' : '色调' }}</label>
        <input v-model="color" type="color" />
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="square" type="checkbox" />
          {{ isEn ? 'Rounded rect' : '方角' }}
        </label>
      </div>

      <div class="lg-ctrl-item">
        <label>
          <input v-model="pull" type="checkbox" />
          {{ isEn ? 'Elastic pull' : '弹性牵引' }}
        </label>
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

const sizes = ['sm', 'md', 'lg', 'xl'] as const
const playing = ref(false)
const material = ref<'clear' | 'tinted'>('clear')
const size = ref<'sm' | 'md' | 'lg' | 'xl'>('xl')
const tint = ref(0.35)
const color = ref('#0071e3')
const square = ref(false)
const pull = ref(true)

const snippet = computed(
  () => `<GlassButton
  :label="playing ? '暂停' : '播放'"
  material="${material.value}"
  size="${size.value}"${material.value === 'clear' ? `\n  :tint="${tint.value}"` : `\n  color="${color.value}"`}${square.value ? '\n  :radius="16"' : ''}${!pull.value ? '\n  :pull="false"' : ''}
  @click="playing = !playing"
>
  <template #start>
    <PauseIcon v-if="playing" />
    <PlayIcon v-else />
  </template>
</GlassButton>`,
)
</script>

<style scoped>
.crystal-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 296px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.crystal-glow {
  position: absolute;
  inset: 0;
  z-index: -3;
  pointer-events: none;
  background:
    radial-gradient(ellipse 56% 68% at 32% 40%, rgba(125, 211, 252, 0.28), transparent 72%),
    radial-gradient(ellipse 52% 64% at 68% 60%, rgba(167, 243, 208, 0.24), transparent 70%);
}

.crystal-prism {
  position: absolute;
  inset: 0;
  z-index: -2;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  pointer-events: none;
}

.crystal-prism__beam {
  width: 340px;
  max-width: 72%;
  border-radius: 999px;
}

.crystal-prism__beam--sky {
  height: 18px;
  background: linear-gradient(
    90deg,
    rgba(56, 189, 248, 0) 0%,
    rgba(56, 189, 248, 0.34) 24%,
    rgba(59, 130, 246, 0.3) 54%,
    rgba(99, 102, 241, 0.2) 78%,
    rgba(99, 102, 241, 0) 100%
  );
}

.crystal-prism__beam--aqua {
  width: 260px;
  height: 10px;
  background: linear-gradient(
    90deg,
    rgba(45, 212, 191, 0) 0%,
    rgba(45, 212, 191, 0.34) 30%,
    rgba(56, 189, 248, 0.28) 70%,
    rgba(56, 189, 248, 0) 100%
  );
}

.crystal-lines {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    90deg,
    rgba(15, 23, 42, 0.055) 0px,
    rgba(15, 23, 42, 0.055) 1px,
    transparent 1px,
    transparent 28px
  );
  mask-image: radial-gradient(ellipse 68% 72% at center, #000 32%, transparent 82%);
  -webkit-mask-image: radial-gradient(ellipse 68% 72% at center, #000 32%, transparent 82%);
}

:global(.lg-theme-dark .crystal-glow),
:global(.dark .crystal-glow) {
  background:
    radial-gradient(ellipse 56% 68% at 32% 40%, rgba(56, 189, 248, 0.2), transparent 72%),
    radial-gradient(ellipse 52% 64% at 68% 60%, rgba(45, 212, 191, 0.16), transparent 70%);
}

:global(.lg-theme-dark .crystal-prism__beam--sky),
:global(.dark .crystal-prism__beam--sky) {
  background: linear-gradient(
    90deg,
    rgba(56, 189, 248, 0) 0%,
    rgba(56, 189, 248, 0.42) 24%,
    rgba(96, 165, 250, 0.36) 54%,
    rgba(129, 140, 248, 0.24) 78%,
    rgba(129, 140, 248, 0) 100%
  );
}

:global(.lg-theme-dark .crystal-prism__beam--aqua),
:global(.dark .crystal-prism__beam--aqua) {
  background: linear-gradient(
    90deg,
    rgba(45, 212, 191, 0) 0%,
    rgba(45, 212, 191, 0.36) 30%,
    rgba(56, 189, 248, 0.3) 70%,
    rgba(56, 189, 248, 0) 100%
  );
}

:global(.lg-theme-dark .crystal-lines),
:global(.dark .crystal-lines) {
  background-image: repeating-linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.08) 0px,
    rgba(255, 255, 255, 0.08) 1px,
    transparent 1px,
    transparent 28px
  );
}
</style>
