<template>
  <DemoStage default-wallpaper="aurora" :code="snippet">
    <div class="lens-demo">
      <div class="lens-price">
        <span class="lens-price__num">¥{{ plans[plan].price }}</span>
        <span class="lens-price__note">{{ plans[plan].note }}</span>
      </div>

      <div
        role="radiogroup"
        aria-label="计费周期"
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
          <span class="lens-switch__label">{{ plans[key].label }}</span>
        </button>
      </div>
    </div>
    <p class="lg-demo-note">使用 GlassLens 只需标记 role="radio" 与 data-glass-highlight，即可给任意自定义分段控件赋予液态折射透镜</p>
  </DemoStage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassLens } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

type Plan = 'monthly' | 'yearly'
const keys: Plan[] = ['monthly', 'yearly']
const plans: Record<Plan, { label: string; price: number; note: string }> = {
  monthly: { label: '按月付费', price: 29, note: '每月 ¥29，随时可取消' },
  yearly: { label: '按年付费', price: 199, note: '每年 ¥199，立省 43%' },
}
const plan = ref<Plan>('yearly')

function onSelect(v: string) {
  if (v === 'monthly' || v === 'yearly') plan.value = v
}

const snippet = `<div role="radiogroup" aria-label="计费周期" class="lens-switch" data-glass-host="">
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
</div>`
</script>

<style scoped>
.lens-demo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}
.lens-price {
  text-align: center;
}
.lens-price__num {
  display: block;
  font-size: 46px;
  font-weight: 700;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
}
.lens-price__note {
  display: block;
  margin-top: 6px;
  font-size: 13px;
  opacity: 0.78;
}
.lens-switch {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  gap: 4px;
  padding: 5px;
  border-radius: 16px;
  background: #171717;
}
.lens-switch__btn {
  position: relative;
  height: 40px;
  padding: 0 24px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: rgba(255, 255, 255, 0.65);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.lens-switch__btn--active {
  color: #111827;
}
.lens-switch__pill {
  position: absolute;
  inset: 0;
  border-radius: 12px;
  background: #ffffff;
}
.lens-switch[data-glass-moving] .lens-switch__pill {
  opacity: 0;
}
.lens-switch__label {
  position: relative;
  z-index: 20;
}
</style>
