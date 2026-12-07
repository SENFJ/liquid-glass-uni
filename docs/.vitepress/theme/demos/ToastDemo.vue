<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="330"
    filename="glass-toast-basic.vue"
    :code="snippet"
  >
    <div class="tb-stage">
      <!-- 13×7 中心聚焦渐隐精细参考网格（与参考站一致的光学画布质感） -->
      <div class="tb-grid" aria-hidden="true">
        <span v-for="i in 91" :key="i" class="tb-cell" :style="{ opacity: cellOpacity(i - 1) }" />
      </div>

      <div class="tb-center">
        <GlassButton size="lg" :label="isEn ? 'Notify' : '发送通知'" @click="notify">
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
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
          </template>
        </GlassButton>
        <p class="tb-note">
          {{
            isEn
              ? 'Click repeatedly to stack at top-right, then click the pile to unfold the glass header.'
              : '连续点击在右上角堆叠多条通知，点击堆叠卡片展开通知列表，悬停「×」体验清空按钮展开变形。'
          }}
        </p>
      </div>

      <GlassToaster
        :toaster="localToast"
        side="top"
        align="end"
        :title="isEn ? 'Notifications' : '通知中心'"
        :gather="gather"
        :tint="tint"
        :blur="blur"
      />
    </div>

    <template #controls>
      <div class="lg-ctrl-item">
        <label>tint</label>
        <input v-model.number="tint" type="range" min="0.2" max="0.95" step="0.05" />
        <span class="lg-ctrl-val">{{ tint.toFixed(2) }}</span>
      </div>
      <div class="lg-ctrl-item">
        <label>blur</label>
        <input v-model.number="blur" type="range" min="2" max="18" step="0.25" />
        <span class="lg-ctrl-val">{{ blur.toFixed(1) }}px</span>
      </div>
      <div class="lg-ctrl-item">
        <label>
          <input v-model="gather" type="checkbox" />
          {{ isEn ? 'Page lean & ripple (gather)' : '页面吸聚与水波 (gather)' }}
        </label>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassButton, GlassToaster, createGlassToaster } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

const COLS = 13
const ROWS = 7
function cellOpacity(idx: number) {
  const col = idx % COLS
  const row = Math.floor(idx / COLS)
  const dist = Math.hypot((col - (COLS - 1) / 2) / (COLS / 2), (row - (ROWS - 1) / 2) / (ROWS / 2))
  return Math.min(1, Math.max(0, (1 - dist) / 0.45))
}

const localToast = createGlassToaster()
const tint = ref(0.6)
const blur = ref(10.25)
const gather = ref(true)
let count = 0

const NEWS_ZH = [
  { title: '日程已创建', description: '周五 6 月 12 日 10:00', action: '撤销' },
  { title: '消息已发送', description: '已推送给全体设计团队成员', action: '撤销' },
  { title: '林澈加入了看板', description: '现在可以协同编辑发布计划', action: '打开' },
  { title: '账单已寄出', description: '苏晚晴 · ¥240.00', action: '查看' },
]

const NEWS_EN = [
  { title: 'Event created', description: 'Friday, June 12 at 10:00', action: 'Undo' },
  { title: 'Message sent', description: 'To the whole design team', action: 'Undo' },
  { title: 'Hollis joined the board', description: 'They can edit the launch plan', action: 'Open' },
  { title: 'Invoice sent', description: 'Inès Moreau · $240.00', action: 'View' },
]

function notify() {
  const list = isEn.value ? NEWS_EN : NEWS_ZH
  const news = list[count++ % list.length]
  localToast.show(news.title, {
    description: news.description,
    action: { label: news.action },
  })
}

onBeforeUnmount(() => {
  localToast.dismiss()
})

const snippet = computed(
  () => `<GlassToaster
  :toaster="localToast"
  side="top"
  align="end"
  title="${isEn.value ? 'Notifications' : '通知中心'}"
  :tint="${tint.value}"
  :blur="${blur.value}"${!gather.value ? '\n  :gather="false"' : ''}
/>

<GlassButton size="lg" label="${isEn.value ? 'Notify' : '发送通知'}" @click="notify" />`,
)
</script>

<style scoped>
.tb-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 310px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.tb-grid {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: -1;
  display: grid;
  grid-template-columns: repeat(13, 40px);
  pointer-events: none;
}

.tb-cell {
  position: relative;
  width: 40px;
  height: 40px;
}

.tb-cell::before,
.tb-cell::after {
  content: '';
  position: absolute;
  background: rgba(15, 23, 42, 0.1);
}

.tb-cell::before {
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
}

.tb-cell::after {
  top: 0;
  bottom: 0;
  left: 0;
  width: 1px;
}

.tb-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 0 20px;
}

.tb-note {
  margin: 0;
  max-width: 440px;
  text-align: center;
  font-size: 12px;
  line-height: 1.5;
  color: #64748b;
}

:global(.lg-theme-dark) .tb-cell::before,
:global(.dark) .tb-cell::before,
:global(.lg-theme-dark) .tb-cell::after,
:global(.dark) .tb-cell::after {
  background: rgba(255, 255, 255, 0.11);
}

:global(.lg-theme-dark) .tb-note,
:global(.dark) .tb-note {
  color: rgba(248, 250, 252, 0.64);
}
</style>
