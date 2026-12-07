<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="360"
    filename="glass-card-widgets.vue"
    :code="snippet"
  >
    <div class="widgets-wallpaper">
      <div class="widgets-discs" aria-hidden="true">
        <span class="widgets-disc widgets-disc--yellow" />
        <span class="widgets-disc widgets-disc--green" />
        <span class="widgets-disc widgets-disc--white" />
      </div>

      <div class="widgets-grid">
        <!-- 运动圆环 -->
        <GlassCard class="widget-tile widget-tile--square">
          <div class="widget-tile__inner">
            <span class="move-ring-wrap">
              <span
                role="img"
                aria-label="70%"
                class="move-ring"
                :style="{ background: ringBackground }"
              />
              <svg class="move-ring__flame" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path
                  d="M12.5 2.5c.4 3.4-2.1 5.2-3.4 7.1-1.3 1.9-1.7 3.5-1.1 5.4.5 1.8 2.2 3.5 4.5 3.5 2.7 0 4.8-2.2 4.8-5.1 0-2.5-1.4-4.7-2.6-6.2-.2 1.4-.9 2.3-1.8 2.6.6-2.4.5-5-.4-7.3z"
                />
              </svg>
            </span>
            <div>
              <p class="move-stat">
                420<span class="move-stat__goal">/600</span>
              </p>
              <p class="move-label">{{ isEn ? 'MOVE · KCAL' : '活动 · 千卡' }}</p>
            </div>
          </div>
        </GlassCard>

        <!-- 设备电量 -->
        <GlassCard class="widget-tile widget-tile--square">
          <div class="widget-tile__inner widget-tile__inner--batteries">
            <div v-for="device in devices" :key="device.name" class="battery-row">
              <p class="battery-row__head">
                <span class="battery-row__name">{{ isEn ? device.en : device.name }}</span>
                <span class="battery-row__val">{{ device.level }}%</span>
              </p>
              <span class="battery-track">
                <span
                  class="battery-fill"
                  :style="{
                    width: device.level + '%',
                    background: device.level > 20 ? '#30d158' : '#ff375f',
                  }"
                />
              </span>
            </div>
          </div>
        </GlassCard>

        <!-- 正在播放 -->
        <GlassCard class="widget-tile widget-tile--wide">
          <div class="widget-tile__inner widget-tile__inner--player">
            <span class="player-cover" aria-hidden="true" />
            <div class="player-info">
              <p class="player-eyebrow">{{ isEn ? 'NOW PLAYING' : '正在播放' }}</p>
              <p class="player-title">Slow Liquid</p>
              <p class="player-artist">Glasswork</p>
              <span class="player-bar">
                <span class="player-bar__fill" style="width: 38%" />
              </span>
              <p class="player-time">
                <span>1:12</span>
                <span>-2:04</span>
              </p>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
    <p class="lg-demo-note">
      {{
        isEn
          ? 'Static wallpaper needs no `live` prop — GlassCard renders once and stays at 0% GPU cost while idle.'
          : '静态彩色壁纸无需开启 live：GlassCard 仅在布局变化时绘制一次，静止时零 GPU 开销。'
      }}
    </p>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'
import { GlassCard } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const ringBackground =
  'conic-gradient(#ff375f 70%, color-mix(in srgb, #ff375f 22%, transparent) 0)'

const devices = [
  { name: '手机', en: 'Phone', level: 82 },
  { name: '耳机', en: 'Earbuds', level: 64 },
  { name: '手表', en: 'Watch', level: 18 },
]

const snippet = `<div class="widgets-wallpaper">
  <div class="widgets-grid">
    <GlassCard class="widget-square">运动圆环 420/600</GlassCard>
    <GlassCard class="widget-square">设备电量 82% / 64% / 18%</GlassCard>
    <GlassCard class="widget-wide">正在播放 Slow Liquid</GlassCard>
  </div>
</div>`
</script>

<style scoped>
.widgets-wallpaper {
  position: relative;
  width: 100%;
  max-width: 640px;
  padding: 40px 20px;
  box-sizing: border-box;
  border-radius: 24px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  background: linear-gradient(
    155deg,
    #0a84ff 0 24%,
    #5e5ce6 24% 46%,
    #bf5af2 46% 66%,
    #ff375f 66% 84%,
    #ff9f0a 84%
  );
}

.widgets-discs {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.widgets-disc {
  position: absolute;
  border-radius: 999px;
}

.widgets-disc--yellow {
  top: -40px;
  left: 8%;
  width: 160px;
  height: 160px;
  background: #ffd60a;
}

.widgets-disc--green {
  top: 38%;
  right: 6%;
  width: 224px;
  height: 224px;
  background: #30d158;
}

.widgets-disc--white {
  bottom: -64px;
  left: 22%;
  width: 192px;
  height: 192px;
  background: #ffffff;
}

.widgets-grid {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 372px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.widget-tile--square {
  aspect-ratio: 1 / 1;
}

.widget-tile--wide {
  grid-column: span 2;
}

.widget-tile__inner {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.widget-tile__inner--batteries {
  justify-content: space-between;
}

.widget-tile__inner--player {
  flex-direction: row;
  align-items: center;
  gap: 18px;
  padding: 18px;
}

.move-ring-wrap {
  position: relative;
  display: block;
  width: 68px;
  height: 68px;
}

.move-ring {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 999px;
  mask-image: radial-gradient(farthest-side, transparent calc(100% - 9px), #000 calc(100% - 8px));
  -webkit-mask-image: radial-gradient(farthest-side, transparent calc(100% - 9px), #000 calc(100% - 8px));
}

.move-ring__flame {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 20px;
  height: 20px;
  color: #ff375f;
}

.move-stat {
  margin: 0;
  font-size: 26px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.move-stat__goal {
  opacity: 0.48;
}

.move-label {
  margin: 4px 0 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #ff375f;
}

.battery-row__head {
  margin: 0;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  line-height: 1.2;
  font-weight: 600;
}

.battery-row__val {
  opacity: 0.6;
  font-variant-numeric: tabular-nums;
}

.battery-track {
  display: block;
  margin-top: 6px;
  height: 5px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(120, 120, 128, 0.22);
}

.battery-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
}

.player-cover {
  width: 92px;
  height: 92px;
  flex-shrink: 0;
  border-radius: 16px;
  background:
    radial-gradient(circle at 30% 30%, #ffd60a 0 22%, transparent 23%),
    linear-gradient(135deg, #ff375f, #5e5ce6);
}

.player-info {
  flex: 1;
  min-width: 0;
}

.player-eyebrow {
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.05em;
  opacity: 0.58;
}

.player-title {
  margin: 4px 0 0;
  font-size: 17px;
  line-height: 1.2;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-artist {
  margin: 2px 0 0;
  font-size: 13px;
  font-weight: 500;
  opacity: 0.6;
}

.player-bar {
  display: block;
  margin-top: 12px;
  height: 4px;
  border-radius: 999px;
  overflow: hidden;
  background: rgba(120, 120, 128, 0.24);
}

.player-bar__fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: currentColor;
}

.player-time {
  margin: 6px 0 0;
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  opacity: 0.6;
}
</style>
