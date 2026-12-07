<template>
  <DemoStage
    default-wallpaper="studio"
    bleed
    :min-height="310"
    filename="glass-toast-custom.vue"
    :code="snippet"
  >
    <div class="tc-stage">
      <div class="tc-grid" aria-hidden="true">
        <span v-for="i in 91" :key="i" class="tc-cell" :style="{ opacity: cellOpacity(i - 1) }" />
      </div>

      <div class="tc-center">
        <GlassButton size="lg" :label="isEn ? 'New message' : '收到新消息'" @click="receive">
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
              <rect x="3" y="5" width="18" height="14" rx="2.5" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </template>
        </GlassButton>

        <p aria-live="polite" class="tc-reply">
          <template v-if="replied">
            {{ isEn ? `Replying to ${replied}` : `正在回复 ${replied}` }}
          </template>
          <template v-else>
            {{
              isEn
                ? 'Anchored at bottom-center with custom avatar slot; swipe down or horizontally to dismiss.'
                : '停靠于底部居中并自定义圆形头像插槽，支持向下或横向轻扫关闭。'
            }}
          </template>
        </p>
      </div>

      <GlassToaster
        :toaster="localToast"
        side="bottom"
        align="center"
        :title="isEn ? 'Messages' : '消息通知'"
        :label="isEn ? 'Messages' : '消息通知'"
      >
        <template #default="{ item }">
          <GlassToast :item="item">
            <template #icon>
              <span
                class="tc-avatar"
                aria-hidden="true"
                :style="{ background: (item.data as Sender | undefined)?.color || '#2563eb' }"
              >
                {{ (item.data as Sender | undefined)?.initials || 'LG' }}
              </span>
            </template>
            <div class="lg-toast__copy">
              <GlassToastTitle />
              <GlassToastDescription />
            </div>
            <GlassToastAction />
          </GlassToast>
        </template>
      </GlassToaster>
    </div>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useData } from 'vitepress'
import {
  GlassButton,
  GlassToast,
  GlassToastAction,
  GlassToastDescription,
  GlassToastTitle,
  GlassToaster,
  createGlassToaster,
} from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

type Sender = { initials: string; color: string }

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

const localToast = createGlassToaster({ duration: 8000 })
const replied = ref('')
let count = 0

const MESSAGES_ZH = [
  {
    title: '林澈',
    description: '中午前能一起评审一下新版液态玻璃稿吗？',
    data: { initials: '林', color: '#2563eb' },
  },
  {
    title: '苏晚晴',
    description: '今天上午已经把最新发版清单同步出去了。',
    data: { initials: '苏', color: '#db2777' },
  },
  {
    title: '陆明远',
    description: '一点钟老地方吃午饭，带上了测试机。',
    data: { initials: '陆', color: '#059669' },
  },
]

const MESSAGES_EN = [
  {
    title: 'Hollis Grant',
    description: 'Can you review the draft before noon?',
    data: { initials: 'HG', color: '#2563eb' },
  },
  {
    title: 'Inès Moreau',
    description: 'The invoice went out this morning.',
    data: { initials: 'IM', color: '#db2777' },
  },
  {
    title: 'Tomás Rey',
    description: 'Lunch at one? The usual place.',
    data: { initials: 'TR', color: '#059669' },
  },
]

function receive() {
  const list = isEn.value ? MESSAGES_EN : MESSAGES_ZH
  const message = list[count++ % list.length]
  localToast.show(message.title, {
    description: message.description,
    data: message.data,
    action: {
      label: isEn.value ? 'Reply' : '回复',
      onAction: () => {
        replied.value = message.title
      },
    },
  })
}

onBeforeUnmount(() => {
  localToast.dismiss()
})

const snippet = computed(
  () => `<GlassToaster :toaster="localToast" side="bottom" align="center" title="${isEn.value ? 'Messages' : '消息通知'}">
  <template #default="{ item }">
    <GlassToast :item="item">
      <template #icon>
        <span class="avatar" :style="{ background: item.data.color }">
          {{ item.data.initials }}
        </span>
      </template>
      <div class="lg-toast__copy">
        <GlassToastTitle />
        <GlassToastDescription />
      </div>
      <GlassToastAction />
    </GlassToast>
  </template>
</GlassToaster>`,
)
</script>

<style scoped>
.tc-stage {
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 296px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.tc-grid {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: -1;
  display: grid;
  grid-template-columns: repeat(13, 40px);
  pointer-events: none;
}

.tc-cell {
  position: relative;
  width: 40px;
  height: 40px;
}

.tc-cell::before,
.tc-cell::after {
  content: '';
  position: absolute;
  background: rgba(15, 23, 42, 0.1);
}

.tc-cell::before {
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
}

.tc-cell::after {
  top: 0;
  bottom: 0;
  left: 0;
  width: 1px;
}

.tc-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 0 20px;
}

.tc-reply {
  margin: 0;
  min-height: 20px;
  max-width: 440px;
  text-align: center;
  font-size: 12px;
  line-height: 1.5;
  color: #64748b;
}

.tc-avatar {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  flex-shrink: 0;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
}

:global(.lg-theme-dark .tc-cell::before),
:global(.dark .tc-cell::before),
:global(.lg-theme-dark .tc-cell::after),
:global(.dark .tc-cell::after) {
  background: rgba(255, 255, 255, 0.11);
}

:global(.lg-theme-dark .tc-reply),
:global(.dark .tc-reply) {
  color: rgba(248, 250, 252, 0.64);
}
</style>
