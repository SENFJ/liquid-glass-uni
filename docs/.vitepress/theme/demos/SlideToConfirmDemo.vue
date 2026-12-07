<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="340"
    filename="glass-slide-to-confirm.vue"
    :code="snippet"
  >
    <div class="stc-card">
      <div class="stc-header">
        <div class="stc-tabs">
          <button
            v-for="item in scenes"
            :key="item.key"
            type="button"
            class="stc-tab"
            :class="{ 'stc-tab--active': sceneKey === item.key }"
            @click="switchScene(item.key)"
          >
            {{ isEn ? item.enTitle : item.zhTitle }}
          </button>
        </div>
        <span class="stc-status" :class="{ 'stc-status--done': confirmedCount > 0 }">
          {{
            confirmedCount > 0
              ? isEn
                ? `Confirmed ×${confirmedCount}`
                : `已确认 ${confirmedCount} 次`
              : isEn
                ? 'Awaiting slide'
                : '等待滑动确认'
          }}
        </span>
      </div>

      <div class="stc-summary">
        <div class="stc-meta">
          <span class="stc-eyebrow">{{ isEn ? activeScene.enEyebrow : activeScene.zhEyebrow }}</span>
          <strong class="stc-figure">{{ isEn ? activeScene.enFigure : activeScene.zhFigure }}</strong>
          <span class="stc-desc">{{ isEn ? activeScene.enDesc : activeScene.zhDesc }}</span>
        </div>
        <div class="stc-badge-dot" :style="{ background: color }" aria-hidden="true" />
      </div>

      <div class="stc-track-wrap">
        <GlassSlideToConfirm
          :key="sceneKey"
          :label="isEn ? activeScene.enLabel : activeScene.zhLabel"
          :pending-label="isEn ? activeScene.enPending : activeScene.zhPending"
          :success-label="isEn ? activeScene.enSuccess : activeScene.zhSuccess"
          :size="size"
          :fill="fill"
          :shimmer="shimmer"
          :color="color"
          :action="confirmWork"
          :reset-after="2000"
          @confirm="onConfirm"
        />
      </div>

      <p class="stc-note">
        {{
          isEn
            ? 'Drag the glass thumb past 90% to commit; releasing halfway springs back smoothly with viscous damping.'
            : '按住透明玻璃滑块拖过 90% 阈值即可触发不可逆确认；中途松手将按阻尼曲线弹性回位。'
        }}
      </p>
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Size' : '尺寸' }}</label>
        <select v-model="size">
          <option value="sm">sm</option>
          <option value="md">md</option>
          <option value="lg">lg</option>
          <option value="xl">xl</option>
        </select>
      </div>
      <div class="lg-ctrl-item">
        <label>{{ isEn ? 'Color' : '主题色' }}</label>
        <input v-model="color" type="color" />
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="fill" type="checkbox" /> {{ isEn ? 'Track fill' : '轨道填充' }}</label>
      </div>
      <div class="lg-ctrl-item">
        <label><input v-model="shimmer" type="checkbox" /> {{ isEn ? 'Shimmer' : '文字流光' }}</label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassSlideToConfirm, toast } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

type SceneKey = 'pay' | 'deploy' | 'purge'
const scenes: {
  key: SceneKey
  zhTitle: string
  enTitle: string
  zhEyebrow: string
  enEyebrow: string
  zhFigure: string
  enFigure: string
  zhDesc: string
  enDesc: string
  zhLabel: string
  enLabel: string
  zhPending: string
  enPending: string
  zhSuccess: string
  enSuccess: string
  defaultColor: string
}[] = [
  {
    key: 'pay',
    zhTitle: '快捷支付',
    enTitle: 'Payment',
    zhEyebrow: '订单 #LG-2026-0418 · 实时到账',
    enEyebrow: 'ORDER #LG-2026-0418 · INSTANT',
    zhFigure: '¥ 1,280.00',
    enFigure: '$179.00',
    zhDesc: 'Liquid Glass Uni 商业授权许可 · 终身免费更新',
    enDesc: 'Liquid Glass Studio License · Lifetime updates',
    zhLabel: '右滑确认支付 ¥1,280',
    enLabel: 'Slide to pay $179',
    zhPending: '正在安全核验…',
    enPending: 'Verifying…',
    zhSuccess: '支付成功',
    enSuccess: 'Paid',
    defaultColor: '#2563eb',
  },
  {
    key: 'deploy',
    zhTitle: '生产发版',
    enTitle: 'Release',
    zhEyebrow: 'CLUSTER · CN-EAST-1 · 12 节点',
    enEyebrow: 'CLUSTER · US-WEST-2 · 12 NODES',
    zhFigure: 'v1.0.0-rc',
    enFigure: 'v1.0.0-rc',
    zhDesc: '灰度切换 100% 流量至 WebGL2 新管线',
    enDesc: 'Shift 100% edge traffic to new WebGL2 build',
    zhLabel: '右滑切换全量流量',
    enLabel: 'Slide to promote build',
    zhPending: '正在切换路由…',
    enPending: 'Promoting…',
    zhSuccess: '流量已切换',
    enSuccess: 'Promoted',
    defaultColor: '#0d9488',
  },
  {
    key: 'purge',
    zhTitle: '高危清空',
    enTitle: 'Purge',
    zhEyebrow: 'CDN EDGE CACHE · 不可逆操作',
    enEyebrow: 'CDN EDGE CACHE · IRREVERSIBLE',
    zhFigure: '42.8 GB',
    enFigure: '42.8 GB',
    zhDesc: '立即失效全球 38 个边缘节点缓存对象',
    enDesc: 'Invalidate cached assets across 38 edge POPs',
    zhLabel: '右滑确认清空缓存',
    enLabel: 'Slide to purge cache',
    zhPending: '正在刷新节点…',
    enPending: 'Purging…',
    zhSuccess: '缓存已清空',
    enSuccess: 'Purged',
    defaultColor: '#e11d48',
  },
]

const sceneKey = ref<SceneKey>('pay')
const activeScene = computed(() => scenes.find((s) => s.key === sceneKey.value) ?? scenes[0])
const size = ref<'sm' | 'md' | 'lg' | 'xl'>('lg')
const fill = ref(true)
const shimmer = ref(true)
const color = ref('#2563eb')
const confirmedCount = ref(0)

function switchScene(next: SceneKey) {
  sceneKey.value = next
  const target = scenes.find((s) => s.key === next)
  if (target) color.value = target.defaultColor
}

const confirmWork = () => new Promise((resolve) => setTimeout(resolve, 900))
function onConfirm() {
  confirmedCount.value++
  toast.success(
    isEn.value ? `${activeScene.value.enTitle} confirmed!` : `${activeScene.value.zhTitle}已确认执行`,
  )
}

const snippet = computed(
  () => `<GlassSlideToConfirm
  label="${isEn.value ? activeScene.value.enLabel : activeScene.value.zhLabel}"
  pending-label="${isEn.value ? activeScene.value.enPending : activeScene.value.zhPending}"
  success-label="${isEn.value ? activeScene.value.enSuccess : activeScene.value.zhSuccess}"
  size="${size.value}"
  color="${color.value}"
  :fill="${fill.value}"
  :shimmer="${shimmer.value}"
  :action="submit"
  :reset-after="2000"
/>`,
)
</script>

<style scoped>
.stc-card {
  width: 100%;
  max-width: 460px;
  padding: 20px;
  border-radius: 24px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: rgba(255, 255, 255, 0.76);
  box-shadow: 0 14px 34px -16px rgba(15, 23, 42, 0.14);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.stc-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.stc-tabs {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.06);
  gap: 2px;
}

.stc-tab {
  border: 0;
  padding: 4px 10px;
  border-radius: 7px;
  background: transparent;
  color: #64748b;
  font-size: 11.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.16s ease;
}

.stc-tab--active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.1);
}

.stc-status {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.stc-status--done {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

.stc-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(15, 23, 42, 0.035);
}

.stc-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.stc-eyebrow {
  font-family: var(--vp-font-family-mono);
  font-size: 10.5px;
  color: #64748b;
  letter-spacing: 0.03em;
}

.stc-figure {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.15;
  color: #0f172a;
  font-variant-numeric: tabular-nums;
}

.stc-desc {
  font-size: 12px;
  color: #64748b;
}

.stc-badge-dot {
  width: 34px;
  height: 34px;
  border-radius: 12px;
  opacity: 0.18;
  flex-shrink: 0;
}

.stc-track-wrap {
  width: 100%;
}

.stc-note {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.5;
  text-align: center;
  color: #64748b;
}

:global(.lg-theme-dark .stc-card),
:global(.dark .stc-card) {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
}

:global(.lg-theme-dark .stc-tabs),
:global(.dark .stc-tabs),
:global(.lg-theme-dark .stc-summary),
:global(.dark .stc-summary),
:global(.lg-theme-dark .stc-status),
:global(.dark .stc-status) {
  background: rgba(255, 255, 255, 0.08);
}

:global(.lg-theme-dark .stc-tab--active),
:global(.dark .stc-tab--active) {
  background: #27272f;
  color: #ffffff;
}

:global(.lg-theme-dark .stc-figure),
:global(.dark .stc-figure) {
  color: #f8fafc;
}

:global(.lg-theme-dark .stc-eyebrow),
:global(.dark .stc-eyebrow),
:global(.lg-theme-dark .stc-desc),
:global(.dark .stc-desc),
:global(.lg-theme-dark .stc-note),
:global(.dark .stc-note) {
  color: rgba(248, 250, 252, 0.65);
}
</style>
