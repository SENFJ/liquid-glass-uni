<template>
  <DemoStage
    default-wallpaper="studio"
    :min-height="340"
    filename="glass-tabs-mobile.vue"
    :code="snippet"
  >
    <template #default="{ dark }">
      <div class="tabs-mobile-stack">
        <!-- 1. 横向滚动长频道轨 (layout="scroll") -->
        <div class="tabs-mobile-block">
          <div class="tabs-mobile-head">
            <span class="tabs-mobile-title">{{ isEn ? 'Scrollable Channel Rail' : '横向滚动频道栏' }}</span>
            <code class="tabs-mobile-badge">layout="scroll"</code>
          </div>
          <div class="tabs-mobile-phone-width">
            <GlassTabs
              v-model="channel"
              :options="channels"
              :label="isEn ? 'Channels' : '内容频道'"
              layout="scroll"
              size="md"
              :dark="dark"
            />
          </div>
        </div>

        <!-- 2. 移动端深色悬浮底部 TabBar (layout="equal" + dark) -->
        <div class="tabs-mobile-block">
          <div class="tabs-mobile-head">
            <span class="tabs-mobile-title">{{ isEn ? 'Floating Mobile Bottom Bar' : '移动端悬浮底部导航' }}</span>
            <code class="tabs-mobile-badge">layout="equal" dark</code>
          </div>
          <div class="tabs-dock-frame">
            <div class="tabs-dock-screen">
              <span class="tabs-dock-label">{{ activeDockCopy }}</span>
            </div>
            <div class="tabs-dock-bar">
              <GlassTabs
                v-model="dock"
                :options="dockOptions"
                :label="isEn ? 'Bottom Navigation' : '底部导航'"
                layout="equal"
                size="lg"
                dark
              />
            </div>
          </div>
        </div>
      </div>
    </template>
  </DemoStage>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { GlassTabs } from 'liquid-glass-uni/web'
import DemoStage from '../components/DemoStage.vue'

const { lang } = useData()
const isEn = computed(() => lang.value.startsWith('en'))

function svgMask(path: string) {
  return `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`,
  )}`
}

const channel = ref<string | null>('design')
const channels = computed(() =>
  isEn.value
    ? [
        { value: 'for-you', label: 'For You' },
        { value: 'design', label: 'Design System' },
        { value: 'shader', label: 'Shaders' },
        { value: 'motion', label: 'Spring Motion' },
        { value: 'weixin', label: 'Mini Program' },
        { value: 'app', label: 'Native App' },
        { value: 'dark', label: 'Dark Mode' },
        { value: 'oss', label: 'Open Source' },
      ]
    : [
        { value: 'for-you', label: '推荐' },
        { value: 'design', label: '设计系统' },
        { value: 'shader', label: '着色器' },
        { value: 'motion', label: '动效物理' },
        { value: 'weixin', label: '微信小程序' },
        { value: 'app', label: 'App 原生' },
        { value: 'dark', label: '深色主题' },
        { value: 'oss', label: '开源实践' },
      ],
)

const dock = ref<string | null>('discover')
const dockOptions = computed(() => [
  {
    value: 'discover',
    label: isEn.value ? 'Explore' : '发现',
    icon: svgMask('<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5"/>'),
  },
  {
    value: 'ideas',
    label: isEn.value ? 'Ideas' : '灵感',
    icon: svgMask('<path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z"/>'),
  },
  {
    value: 'inbox',
    label: isEn.value ? 'Inbox' : '消息',
    icon: svgMask('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  },
  {
    value: 'me',
    label: isEn.value ? 'Me' : '我的',
    icon: svgMask('<circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
  },
])

const activeDockCopy = computed(() => {
  const map: Record<string, [string, string]> = {
    discover: ['探索最新液态玻璃组件灵感', 'Discover new liquid glass interactions'],
    ideas: ['收藏的跨端界面与着色器方案', 'Saved multi-platform UI & shader ideas'],
    inbox: ['3 条来自开源社区的新动态', '3 new updates from the community'],
    me: ['liquid-glass-uni · 跨端体验中心', 'liquid-glass-uni · Profile & Settings'],
  }
  const pair = map[dock.value || 'discover'] ?? map.discover
  return isEn.value ? pair[1] : pair[0]
})

const snippet = `<!-- 1. 多分类横向滚动栏（选中项自动居中露出） -->
<GlassTabs v-model="channel" :options="channels" label="内容频道" layout="scroll" />

<!-- 2. uni-app 移动端等宽深色底部悬浮导航栏 -->
<GlassTabs v-model="tab" :options="dockOptions" label="底部导航" layout="equal" size="lg" dark />`
</script>

<style scoped>
.tabs-mobile-stack {
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  gap: 26px;
}

.tabs-mobile-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tabs-mobile-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.tabs-mobile-title {
  font-size: 13px;
  font-weight: 600;
}

.tabs-mobile-badge {
  font-family: var(--vp-font-family-mono);
  font-size: 11px;
  padding: 2px 7px !important;
  border-radius: 6px;
}

.tabs-mobile-phone-width {
  width: 100%;
}

.tabs-dock-frame {
  position: relative;
  width: 100%;
  padding: 22px 16px 16px;
  box-sizing: border-box;
  border-radius: 24px;
  background:
    radial-gradient(circle at 18% 20%, rgba(56, 189, 248, 0.34), transparent 52%),
    radial-gradient(circle at 86% 24%, rgba(168, 85, 247, 0.36), transparent 50%),
    linear-gradient(155deg, #0b1120 0%, #171c36 58%, #0f172a 100%);
  display: flex;
  flex-direction: column;
  gap: 20px;
  color: #f8fafc;
}

.tabs-dock-screen {
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.tabs-dock-label {
  font-size: 14px;
  font-weight: 500;
  opacity: 0.88;
}

.tabs-dock-bar {
  width: 100%;
}
</style>
