<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="360"
    filename="glass-button-group-vertical.vue"
    :code="snippet"
  >
    <div class="bg-map">
      <svg
        class="bg-map__svg"
        viewBox="0 0 576 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        :style="{ transform: `scale(${mapScale})` }"
      >
        <!-- Soft water bay -->
        <path
          class="bg-map__water"
          d="M352 0 H576 V154 C520 148 486 128 448 118 C402 106 372 78 352 0 Z"
        />
        <path
          class="bg-map__shore"
          d="M352 0 C372 78 402 106 448 118 C486 128 520 148 576 154"
          fill="none"
          stroke-width="2"
        />

        <!-- Quiet sage park contour -->
        <path
          class="bg-map__park"
          d="M282 184 C320 176 392 178 430 198 C456 212 464 256 452 320 H262 C256 268 258 202 282 184 Z"
        />
        <circle class="bg-map__park-ring" cx="358" cy="248" r="34" fill="none" stroke-width="1.2" />

        <!-- Subtle architectural footprints -->
        <rect class="bg-map__block" x="32" y="34" width="118" height="72" rx="14" />
        <rect class="bg-map__block" x="166" y="42" width="84" height="64" rx="12" />
        <rect class="bg-map__block" x="268" y="28" width="66" height="78" rx="12" />
        <rect class="bg-map__block" x="36" y="186" width="96" height="92" rx="14" />
        <rect class="bg-map__block" x="150" y="192" width="88" height="82" rx="14" />
        <rect class="bg-map__block" x="488" y="192" width="64" height="88" rx="12" />

        <!-- Secondary streets -->
        <g class="bg-map__street-minor" fill="none" stroke-width="6" stroke-linecap="round">
          <path d="M158 0 V320" />
          <path d="M254 0 V320" />
          <path d="M0 288 H576" />
          <path d="M0 116 H364" />
        </g>

        <!-- Primary avenues -->
        <g class="bg-map__street-major" fill="none" stroke-width="14" stroke-linecap="round">
          <path d="M-12 154 C140 148 310 156 588 168" />
          <path d="M466 -12 C464 110 472 215 478 332" />
        </g>

        <!-- Subtle route line & location dot -->
        <path
          class="bg-map__route"
          d="M158 232 V154 C248 152 346 156 468 162"
          fill="none"
          stroke-width="3"
          stroke-linecap="round"
          stroke-dasharray="5 6"
        />
        <circle class="bg-map__pin-halo" cx="254" cy="154" r="14" />
        <circle class="bg-map__pin" cx="254" cy="154" r="5.5" />
      </svg>

      <div class="bg-map__hud">
        <span class="bg-map__zoom">Zoom {{ zoom }}</span>
        <span class="bg-map__coords">37.334° N, 122.009° W</span>
      </div>

      <GlassButtonGroup
        :label="isEn ? 'Map' : '地图缩放'"
        orientation="vertical"
        size="lg"
      >
        <GlassButtonGroupItem
          icon="plus"
          :label="isEn ? 'Zoom in' : '放大'"
          icon-only
          :disabled="zoom === 5"
          @click="zoom = Math.min(5, zoom + 1)"
        />
        <GlassButtonGroupItem
          icon="minus"
          :label="isEn ? 'Zoom out' : '缩小'"
          icon-only
          :disabled="zoom === 1"
          @click="zoom = Math.max(1, zoom - 1)"
        />
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem
          icon="locate"
          :label="isEn ? 'My location' : '定位当前位置'"
          icon-only
          @click="resetLocation"
        />
      </GlassButtonGroup>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
  toast,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))
const zoom = ref(3)
const mapScale = computed(() => 0.88 + zoom.value * 0.08)

function resetLocation() {
  zoom.value = 3
  toast.show(isEn.value ? 'Centered on your location (Zoom 3)' : '已回到当前位置（Zoom 3）')
}

const snippet = computed(
  () => `<GlassButtonGroup label="${isEn.value ? 'Map' : '地图缩放'}" orientation="vertical" size="lg">
  <GlassButtonGroupItem
    icon="plus"
    label="${isEn.value ? 'Zoom in' : '放大'}"
    icon-only
    :disabled="zoom === 5"
    @click="zoom++"
  />
  <GlassButtonGroupItem
    icon="minus"
    label="${isEn.value ? 'Zoom out' : '缩小'}"
    icon-only
    :disabled="zoom === 1"
    @click="zoom--"
  />
  <GlassButtonGroupSeparator />
  <GlassButtonGroupItem
    icon="locate"
    label="${isEn.value ? 'My location' : '定位当前位置'}"
    icon-only
    @click="resetLocation"
  />
</GlassButtonGroup>`,
)
</script>

<style scoped>
.bg-map {
  position: relative;
  isolation: isolate;
  width: 100%;
  max-width: 576px;
  height: 320px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 28px;
  border-radius: 24px;
  border: 1px solid rgba(15, 23, 42, 0.07);
  overflow: hidden;
  background: #f3f5f8;
}

.bg-map__svg {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  transform-origin: center;
  transition: transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.bg-map__water {
  fill: #d8ecfa;
}

.bg-map__shore {
  stroke: #edf6fd;
}

.bg-map__park {
  fill: #dff0e5;
}

.bg-map__park-ring {
  stroke: rgba(22, 101, 52, 0.1);
}

.bg-map__block {
  fill: #e7ebf0;
  stroke: rgba(15, 23, 42, 0.04);
  stroke-width: 1;
}

.bg-map__street-minor {
  stroke: #f9fafc;
}

.bg-map__street-major {
  stroke: #ffffff;
}

.bg-map__route {
  stroke: rgba(0, 113, 227, 0.42);
}

.bg-map__pin-halo {
  fill: rgba(0, 113, 227, 0.16);
}

.bg-map__pin {
  fill: #0071e3;
  stroke: #ffffff;
  stroke-width: 2;
}

.bg-map__hud {
  position: absolute;
  top: 18px;
  left: 18px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid rgba(15, 23, 42, 0.06);
  background: rgba(255, 255, 255, 0.78);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.bg-map__zoom {
  font-size: 12px;
  font-weight: 600;
  color: #1d1d1f;
  font-variant-numeric: tabular-nums;
}

.bg-map__coords {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  color: #64748b;
}

:global(.dark .bg-map),
:global(.lg-theme-dark .bg-map) {
  background: #171b24;
  border-color: rgba(255, 255, 255, 0.09);
}

:global(.dark .bg-map__water),
:global(.lg-theme-dark .bg-map__water) {
  fill: #132840;
}

:global(.dark .bg-map__shore),
:global(.lg-theme-dark .bg-map__shore) {
  stroke: rgba(125, 211, 252, 0.14);
}

:global(.dark .bg-map__park),
:global(.lg-theme-dark .bg-map__park) {
  fill: #172e27;
}

:global(.dark .bg-map__park-ring),
:global(.lg-theme-dark .bg-map__park-ring) {
  stroke: rgba(110, 231, 183, 0.12);
}

:global(.dark .bg-map__block),
:global(.lg-theme-dark .bg-map__block) {
  fill: #202634;
  stroke: rgba(255, 255, 255, 0.04);
}

:global(.dark .bg-map__street-minor),
:global(.lg-theme-dark .bg-map__street-minor) {
  stroke: #242b3a;
}

:global(.dark .bg-map__street-major),
:global(.lg-theme-dark .bg-map__street-major) {
  stroke: #2f384b;
}

:global(.dark .bg-map__route),
:global(.lg-theme-dark .bg-map__route) {
  stroke: rgba(96, 165, 250, 0.52);
}

:global(.dark .bg-map__pin-halo),
:global(.lg-theme-dark .bg-map__pin-halo) {
  fill: rgba(96, 165, 250, 0.22);
}

:global(.dark .bg-map__pin),
:global(.lg-theme-dark .bg-map__pin) {
  fill: #3b9eff;
  stroke: #171b24;
}

:global(.dark .bg-map__hud),
:global(.lg-theme-dark .bg-map__hud) {
  background: rgba(23, 27, 36, 0.78);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.dark .bg-map__zoom),
:global(.lg-theme-dark .bg-map__zoom) {
  color: #f8fafc;
}

:global(.dark .bg-map__coords),
:global(.lg-theme-dark .bg-map__coords) {
  color: #94a3b8;
}
</style>
