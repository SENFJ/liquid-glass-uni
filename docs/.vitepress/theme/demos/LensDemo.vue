<template>
  <DemoStage default-wallpaper="studio" :min-height="340" filename="glass-lens-custom.vue" :code="snippet">
    <div class="lens-studio">
      <!-- 1. 定价周期自定义分段卡片（完整保留 E2E 断言文案 ¥199 / ¥29 / 按月付费） -->
      <div class="lens-card">
        <div class="lens-card__head">
          <span class="lens-card__badge">
            {{ isEn ? 'CUSTOM RADIOGROUP + LENS' : '自定义分段器 + 折射透镜' }}
          </span>
          <span v-if="plan === 'yearly'" class="lens-card__save">
            {{ isEn ? 'Save 43%' : '立省 43%' }}
          </span>
        </div>

        <div class="lens-price">
          <span class="lens-price__num">¥{{ plans[plan].price }}</span>
          <span class="lens-price__note">
            {{ isEn ? plans[plan].noteEn : plans[plan].note }}
          </span>
        </div>

        <div
          role="radiogroup"
          :aria-label="isEn ? 'Billing Cycle' : '计费周期'"
          class="lens-switch"
          data-glass-host=""
        >
          <GlassLens :value="plan" @select="onSelect" />
          <button
            v-for="key in keys"
            :key="key"
            type="button"
            role="radio"
            :aria-checked="plan === key"
            :data-glass-value="key"
            class="lens-switch__btn"
            :class="{ 'lens-switch__btn--active': plan === key }"
            @click="plan = key"
          >
            <span v-if="plan === key" data-glass-highlight="" class="lens-switch__pill" aria-hidden="true" />
            <span class="lens-switch__label">{{ isEn ? plans[key].labelEn : plans[key].label }}</span>
          </button>
        </div>
      </div>

      <!-- 2. 迷你倍率选择器：展示 GlassLens 可零改造附着在任意尺寸的自定义轨道上 -->
      <div class="lens-mini-row">
        <span class="lens-mini-label">{{ isEn ? 'Render DPR' : '渲染倍率' }}</span>
        <div
          role="radiogroup"
          :aria-label="isEn ? 'Pixel ratio' : '像素倍率'"
          class="lens-switch lens-switch--mini"
          data-glass-host=""
        >
          <GlassLens :value="dpr" @select="onSelectDpr" />
          <button
            v-for="item in dprList"
            :key="item"
            type="button"
            role="radio"
            :aria-checked="dpr === item"
            :data-glass-value="item"
            class="lens-switch__btn lens-switch__btn--mini"
            :class="{ 'lens-switch__btn--active': dpr === item }"
            @click="dpr = item"
          >
            <span v-if="dpr === item" data-glass-highlight="" class="lens-switch__pill" aria-hidden="true" />
            <span class="lens-switch__label">{{ item }}</span>
          </button>
        </div>
      </div>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassLens } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

type Plan = 'monthly' | 'yearly'
const keys: Plan[] = ['monthly', 'yearly']
const plans: Record<Plan, { label: string; labelEn: string; price: number; note: string; noteEn: string }> = {
  monthly: {
    label: '按月付费',
    labelEn: 'Monthly',
    price: 29,
    note: '每月 ¥29，随时可取消',
    noteEn: '¥29 / month · cancel anytime',
  },
  yearly: {
    label: '按年付费',
    labelEn: 'Yearly',
    price: 199,
    note: '每年 ¥199，折合 ¥16.6/月',
    noteEn: '¥199 / year · equivalent to ¥16.6/mo',
  },
}
const plan = ref<Plan>('yearly')
const dprList = ['1x', '2x', '3x'] as const
const dpr = ref<string>('2x')

function onSelect(v: string) {
  if (v === 'monthly' || v === 'yearly') plan.value = v
}

function onSelectDpr(v: string) {
  if ((dprList as readonly string[]).includes(v)) dpr.value = v
}

const snippet = computed(
  () => `<div role="radiogroup" aria-label="${isEn.value ? 'Billing Cycle' : '计费周期'}" class="lens-switch" data-glass-host="">
  <GlassLens :value="plan" @select="plan = $event" />
  <button
    v-for="key in ['monthly', 'yearly']"
    :key="key"
    role="radio"
    :aria-checked="plan === key"
    :data-glass-value="key"
    @click="plan = key"
  >
    <span v-if="plan === key" data-glass-highlight="" class="lens-switch__pill" />
    <span>{{ key }}</span>
  </button>
</div>`,
)
</script>

<style scoped>
.lens-studio {
  width: 100%;
  max-width: 460px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.lens-card {
  width: 100%;
  padding: 22px 24px 24px;
  border-radius: 24px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.78);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.lens-card__head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.lens-card__badge {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  font-weight: 600;
  color: #64748b;
  letter-spacing: 0.04em;
}

.lens-card__save {
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
  font-size: 11px;
  font-weight: 600;
}

.lens-price {
  text-align: center;
}

.lens-price__num {
  display: block;
  font-size: 46px;
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
  color: #0f172a;
}

.lens-price__note {
  display: block;
  margin-top: 6px;
  font-size: 12.5px;
  color: #64748b;
}

.lens-switch {
  position: relative;
  display: inline-flex;
  padding: 4px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.08);
  border: 1px solid rgba(15, 23, 42, 0.06);
  user-select: none;
}

.lens-switch__btn {
  position: relative;
  z-index: 1;
  border: 0;
  background: transparent;
  padding: 9px 22px;
  border-radius: 999px;
  font-size: 13.5px;
  font-weight: 600;
  color: rgba(15, 23, 42, 0.65);
  cursor: pointer;
}

.lens-switch__btn--mini {
  padding: 5px 14px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
}

.lens-switch__btn--active {
  color: #0f172a;
}

.lens-switch__pill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
  pointer-events: none;
}

.lens-switch__label {
  position: relative;
  z-index: 2;
}

.lens-mini-row {
  display: inline-flex;
  align-items: center;
  gap: 12px;
}

.lens-mini-label {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
}

:global(.lg-theme-dark) .lens-card,
:global(.dark) .lens-card {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark) .lens-price__num,
:global(.dark) .lens-price__num {
  color: #f8fafc;
}

:global(.lg-theme-dark) .lens-price__note,
:global(.dark) .lens-price__note,
:global(.lg-theme-dark) .lens-card__badge,
:global(.dark) .lens-card__badge,
:global(.lg-theme-dark) .lens-mini-label,
:global(.dark) .lens-mini-label {
  color: rgba(248, 250, 252, 0.66);
}

:global(.lg-theme-dark) .lens-switch,
:global(.dark) .lens-switch {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.12);
}

:global(.lg-theme-dark) .lens-switch__btn,
:global(.dark) .lens-switch__btn {
  color: rgba(255, 255, 255, 0.65);
}

:global(.lg-theme-dark) .lens-switch__btn--active,
:global(.dark) .lens-switch__btn--active {
  color: #0f172a;
}
</style>
