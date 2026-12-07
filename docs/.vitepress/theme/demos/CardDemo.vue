<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="320"
    filename="glass-card-basic.vue"
    :code="snippet"
  >
    <div class="card-basic-stage" :class="{ 'card-basic-stage--paused': paused }">
      <!-- 两行反向匀速滚动的彩色胶囊，边缘通过 SVG 遮罩柔和淡入淡出 -->
      <div class="card-marquee-backdrop" :style="fadeStyle" aria-hidden="true">
        <div
          v-for="(row, rowIdx) in marqueeRows"
          :key="rowIdx"
          data-glass-marquee=""
          class="card-marquee-track"
          :style="{
            '--glass-marquee-duration': row.seconds + 's',
            animationDirection: row.reverse ? 'reverse' : undefined,
          }"
        >
          <div v-for="half in 2" :key="half" class="card-marquee-half">
            <span
              v-for="(colour, idx) in row.pills"
              :key="idx"
              class="card-marquee-pill"
              :style="{ background: colour }"
            />
          </div>
        </div>
      </div>

      <!-- 左侧：天气玻璃小组件 -->
      <GlassCard
        :tint="tint"
        :blur="blur"
        :radius="radius"
        :live="live"
        class="card-widget card-widget--weather"
      >
        <div class="card-widget__inner">
          <div>
            <p class="card-weather__city">
              <span>{{ isEn ? 'Istanbul' : '上海' }}</span>
              <svg class="card-weather__nav" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M21 3L3 10.5l7.2 2.7L13 21 21 3z" />
              </svg>
            </p>
            <p class="card-weather__temp">16°</p>
          </div>
          <div class="card-weather__meta">
            <svg class="card-weather__cloud" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.91A6 6 0 0 0 6.8 7.5 4.5 4.5 0 0 0 6.5 19z"
              />
            </svg>
            <p class="card-weather__cond">{{ isEn ? 'Cloudy' : '多云' }}</p>
            <p class="card-weather__range">{{ isEn ? 'H:19° L:15°' : '最高 19° 最低 15°' }}</p>
          </div>
        </div>
      </GlassCard>

      <!-- 右侧：今日日程玻璃小组件 -->
      <GlassCard
        :tint="tint"
        :blur="blur"
        :radius="radius"
        :live="live"
        class="card-widget card-widget--schedule"
      >
        <div class="card-widget__inner card-widget__inner--schedule">
          <div class="card-cal__head">
            <p class="card-cal__weekday">{{ weekdayLabel }}</p>
            <p class="card-cal__day">{{ dayNumber }}</p>
          </div>
          <ul class="card-cal__list">
            <li v-for="event in events" :key="event.title">
              <a :href="event.href" target="_blank" rel="noreferrer" class="card-cal__item">
                <span class="card-cal__bar" :style="{ background: event.colour }" />
                <span class="card-cal__copy">
                  <span class="card-cal__title">{{ event.title }}</span>
                  <span class="card-cal__note">{{ event.note }}</span>
                </span>
              </a>
            </li>
          </ul>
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
        <input v-model.number="blur" type="range" min="0" max="16" step="1" />
        <span class="lg-ctrl-val">{{ blur }}px</span>
      </div>
      <div class="lg-ctrl-item">
        <label>radius</label>
        <input v-model.number="radius" type="range" min="8" max="40" step="2" />
        <span class="lg-ctrl-val">{{ radius }}px</span>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="live" type="checkbox" />
          {{ isEn ? 'Live sampling' : '实时采样' }}
        </label>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="paused" type="checkbox" />
          {{ isEn ? 'Pause ribbons' : '暂停彩条' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassCard } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const tint = ref(0.85)
const blur = ref(3)
const radius = ref(28)
const live = ref(true)
const paused = ref(false)

const colours = ['#0a84ff', '#ff6b3d', '#30d158', '#ff375f', '#ffd60a', '#bf5af2']

function buildRow(shift: number, seconds: number, reverse = false) {
  const pills = [...colours, ...colours].map((_, i) => colours[(i + shift) % colours.length])
  return { pills, seconds, reverse }
}

const marqueeRows = [buildRow(0, 40, false), buildRow(3, 48, true)]

const FADE_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 1" preserveAspectRatio="none"><linearGradient id="f"><stop offset="0" stop-opacity="0"/><stop offset=".1"/><stop offset=".9"/><stop offset="1" stop-opacity="0"/></linearGradient><rect width="100" height="1" fill="url(#f)"/></svg>',
)}")`

const fadeStyle = {
  maskImage: FADE_MASK,
  WebkitMaskImage: FADE_MASK,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
}

const today = ref<Date | null>(null)
onMounted(() => {
  today.value = new Date()
})

const weekdayLabel = computed(() => {
  if (!today.value) return isEn.value ? 'Today' : '今日'
  return today.value.toLocaleDateString(isEn.value ? 'en-US' : 'zh-CN', { weekday: 'long' })
})

const dayNumber = computed(() => (today.value ? String(today.value.getDate()) : ''))

const events = computed(() => [
  {
    title: isEn.value ? 'Visit GitHub Repo' : '访问 GitHub 仓库',
    note: 'github.com/SENFJ/liquid-glass-uni',
    href: 'https://github.com/SENFJ/liquid-glass-uni',
    colour: '#0a84ff',
  },
  {
    title: 'Star liquid-glass-uni',
    note: isEn.value ? 'Leave a star on the repo' : '给开源仓库点个小星星',
    href: 'https://github.com/SENFJ/liquid-glass-uni',
    colour: '#ff6b3d',
  },
])

const snippet = computed(
  () => `<div class="card-stage">
  <!-- 背景动态滚动的彩色胶囊 -->
  <div class="card-marquee-backdrop" aria-hidden="true">
    <div data-glass-marquee style="--glass-marquee-duration: 40s">...</div>
    <div data-glass-marquee style="--glass-marquee-duration: 48s; animation-direction: reverse">...</div>
  </div>

  <GlassCard :tint="${tint.value}" :blur="${blur.value}" :radius="${radius.value}"${live.value ? ' live' : ''} class="weather-card">
    <p>上海 16°</p>
    <p>多云 · 最高 19° 最低 15°</p>
  </GlassCard>

  <GlassCard :tint="${tint.value}" :blur="${blur.value}" :radius="${radius.value}"${live.value ? ' live' : ''} class="schedule-card">
    <p>今日日程</p>
  </GlassCard>
</div>`,
)
</script>

<style scoped>
.card-basic-stage {
  position: relative;
  width: 100%;
  min-height: 260px;
  padding: 44px 20px;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.card-marquee-backdrop {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  overflow: hidden;
  pointer-events: none;
}

.card-marquee-track {
  display: flex;
  width: max-content;
}

.card-basic-stage--paused .card-marquee-track {
  animation-play-state: paused !important;
}

.card-marquee-half {
  display: flex;
  gap: 12px;
  padding-right: 12px;
}

.card-marquee-pill {
  display: block;
  width: 96px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 999px;
}

.card-widget {
  position: relative;
  z-index: 1;
}

.card-widget--weather {
  width: 176px;
  height: 176px;
}

.card-widget--schedule {
  width: 264px;
  height: 176px;
}

.card-widget__inner {
  width: 100%;
  height: 100%;
  box-sizing: border-box;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.card-widget__inner--schedule {
  padding: 18px 20px;
}

.card-weather__city {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
  line-height: 1.2;
}

.card-weather__nav {
  width: 11px;
  height: 11px;
}

.card-weather__temp {
  margin: 4px 0 0;
  font-size: 44px;
  font-weight: 300;
  line-height: 1;
  letter-spacing: -0.04em;
}

.card-weather__meta {
  font-size: 12px;
  line-height: 1.35;
  font-weight: 600;
}

.card-weather__cloud {
  display: block;
  width: 17px;
  height: 17px;
  margin-bottom: 4px;
}

.card-weather__cond,
.card-weather__range {
  margin: 0;
  line-height: 1.35 !important;
}

.card-weather__range {
  opacity: 0.6;
}

.card-cal__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.card-cal__weekday {
  margin: 0;
  font-size: 14px;
  line-height: 1.25 !important;
  font-weight: 600;
}

.card-cal__day {
  margin: 0;
  font-size: 34px;
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.05em;
  font-variant-numeric: tabular-nums;
}

.card-cal__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.card-cal__item {
  display: flex;
  align-items: stretch;
  gap: 10px;
  color: inherit;
  text-decoration: none !important;
  border-radius: 4px;
  transition: opacity 0.16s ease;
}

.card-cal__item:hover {
  opacity: 0.78;
}

.card-cal__bar {
  width: 4px;
  flex-shrink: 0;
  border-radius: 999px;
}

.card-cal__copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.card-cal__title {
  font-size: 13px;
  line-height: 1.25;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-cal__note {
  font-size: 11px;
  line-height: 1.3;
  font-weight: 500;
  opacity: 0.62;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
