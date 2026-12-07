<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="392"
    filename="glass-button-poster.vue"
    :code="snippet"
  >
    <div class="ridge-poster">
      <!-- 清透暮蓝云海背景：冷调薄雾天光 + 平滑层叠远山剪影 + 底部山谷柔光，使深色透明玻璃边缘折射出柔和天际光晕 -->
      <div class="ridge-atmosphere" aria-hidden="true" />
      <svg
        class="ridge-silhouette"
        viewBox="0 0 640 340"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 198 C 96 154, 178 166, 272 192 C 378 220, 488 156, 640 184 L 640 340 L 0 340 Z"
          fill="rgba(22, 43, 72, 0.56)"
        />
        <path
          d="M0 232 C 132 198, 242 238, 372 214 C 478 194, 562 210, 640 226 L 640 340 L 0 340 Z"
          fill="rgba(14, 29, 52, 0.72)"
        />
        <path
          d="M0 264 C 156 244, 296 276, 444 252 C 530 238, 594 248, 640 258 L 640 340 L 0 340 Z"
          fill="rgba(10, 20, 38, 0.84)"
        />
      </svg>
      <div class="ridge-valley-mist" aria-hidden="true" />

      <div class="ridge-top">
        <span class="ridge-pill">
          <span class="ridge-pill__dot" aria-hidden="true" />
          {{ isEn ? 'ALT 2,680M · ALPINE DUSK' : '海拔 2,680m · 云海暮色' }}
        </span>
        <span class="ridge-coord">31.2°N · 121.4°E</span>
      </div>

      <div class="ridge-bottom">
        <h3 class="ridge-title">
          {{ isEn ? 'Dusk over the ridge' : '暮色山脊' }}
        </h3>
        <p class="ridge-sub">
          {{
            isEn
              ? 'Clear glass adapts to the twilight backdrop, switching labels to crisp white while catching soft rim light.'
              : '透明玻璃自动感知深色云海，切为纯白高对比文案，并在边缘折射柔和天光。'
          }}
        </p>

        <div class="ridge-actions">
          <GlassButton
            size="lg"
            :tint="0.24"
            :label="isEn ? 'Start route' : '开始导航'"
            @click="toast.success(isEn ? 'Route guidance started' : '已开启山脊离线导航')"
          >
            <template #end>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.1"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </template>
          </GlassButton>

          <GlassButton
            size="lg"
            :tint="0.14"
            :label="saved ? (isEn ? 'Saved' : '已收藏') : isEn ? 'Save trail' : '收藏路线'"
            @click="saved = !saved"
          >
            <template #start>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                :fill="saved ? 'currentColor' : 'none'"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" />
              </svg>
            </template>
          </GlassButton>

          <GlassButton
            size="lg"
            :tint="0.16"
            round
            :aria-label="isEn ? 'Share route' : '分享路线'"
            @click="toast.show(isEn ? 'Share link copied' : '已复制路线分享口令')"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4" />
            </svg>
          </GlassButton>
        </div>
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassButton, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const saved = ref(false)

const snippet = `<div class="ridge-poster">
  <GlassButton size="lg" :tint="0.24" label="开始导航">
    <template #end><ArrowRightIcon /></template>
  </GlassButton>
  <GlassButton size="lg" :tint="0.14" :label="saved ? '已收藏' : '收藏路线'" @click="saved = !saved" />
  <GlassButton size="lg" :tint="0.16" round aria-label="分享路线"><ShareIcon /></GlassButton>
</div>`
</script>

<style scoped>
.ridge-poster {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 604px;
  height: 336px;
  padding: 24px 28px 28px;
  box-sizing: border-box;
  border-radius: 24px;
  overflow: hidden;
  background-color: #0e1c30;
  background-image: linear-gradient(
    180deg,
    #0c1a2e 0%,
    #163050 38%,
    #284d72 68%,
    #14243b 100%
  );
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #ffffff;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.14),
    0 18px 40px -24px rgba(10, 22, 42, 0.55);
}

.ridge-atmosphere {
  position: absolute;
  inset: 0;
  z-index: -3;
  pointer-events: none;
  background:
    radial-gradient(ellipse 72% 42% at 72% 48%, rgba(186, 230, 253, 0.34), transparent 72%),
    radial-gradient(ellipse 50% 34% at 76% 52%, rgba(253, 213, 184, 0.24), transparent 68%),
    radial-gradient(ellipse 68% 46% at 20% 30%, rgba(56, 189, 248, 0.22), transparent 74%);
}

.ridge-silhouette {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  z-index: -2;
  pointer-events: none;
}

.ridge-valley-mist {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(ellipse 78% 36% at 36% 86%, rgba(125, 211, 252, 0.22), transparent 70%),
    radial-gradient(ellipse 56% 30% at 78% 82%, rgba(165, 243, 252, 0.16), transparent 68%);
}

.ridge-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ridge-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  border: 1px solid rgba(255, 255, 255, 0.14);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.09em;
  color: rgba(241, 245, 249, 0.9);
}

.ridge-pill__dot {
  width: 5px;
  height: 5px;
  border-radius: 999px;
  background: #7dd3fc;
}

.ridge-coord {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: rgba(226, 232, 240, 0.62);
}

.ridge-bottom {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ridge-title {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  font-size: 30px;
  line-height: 1.15 !important;
  font-weight: 640;
  letter-spacing: -0.02em;
  color: #ffffff;
}

.ridge-sub {
  margin: 0 !important;
  max-width: 480px;
  font-size: 13px;
  line-height: 1.55 !important;
  color: rgba(226, 232, 240, 0.8);
}

.ridge-actions {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
</style>
