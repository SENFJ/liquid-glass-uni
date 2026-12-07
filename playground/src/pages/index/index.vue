<template>
  <view class="page" :class="'page--' + theme">
    <!-- Decorative refraction backdrop (marked with .lg-paint for WeChat Mini Program sampling) -->
    <view class="backdrop lg-paint" data-lg-order="0" :data-lg-fill="themeFill" aria-hidden="true">
      <view class="orb orb--1 lg-paint" data-lg-order="1" data-lg-fill="#4f8cff" />
      <view class="orb orb--2 lg-paint" data-lg-order="1" data-lg-fill="#a855f7" />
      <view class="orb orb--3 lg-paint" data-lg-order="1" data-lg-fill="#14b8a6" />
    </view>

    <!-- Required hosts for H5 styles, native sweep wave & toast notifications -->
    <GlassStyles />
    <GlassSweepHost />
    <GlassToaster side="top" align="center" />

    <view class="container">
      <!-- Header -->
      <view class="hero">
        <GlassBadge label="LIQUID GLASS" color="#325fde" />
        <text class="hero__title">Liquid Glass Uni</text>
        <text class="hero__subtitle">
          WebGL2 光学折射与弹簧物理交互组件库 · 支持 H5 / iOS / Android / 微信小程序 / Vue 3 Web
        </text>
        <view class="hero__actions">
          <GlassButton
            :label="localeName === 'zh-CN' ? 'Switch to English' : '切换为中文'"
            size="sm"
            @click="toggleLocale"
          />
          <GlassButton
            :label="theme === 'aurora' ? '浅色底图' : '极光底图'"
            size="sm"
            material="tinted"
            @click="toggleTheme"
          />
        </view>
      </view>

      <!-- Tabs -->
      <GlassCard :tint="0.72" :blur="6" class="section">
        <view class="section__inner">
          <text class="section__title">Tabs 分段导航（Travel）</text>
          <!-- #ifdef MP-WEIXIN -->
          <glass-tabs
            :options="tabOptions"
            :value="activeTab"
            label="功能分类"
            layout="equal"
            @change="onWxTabChange"
          />
          <!-- #endif -->
          <!-- #ifndef MP-WEIXIN -->
          <GlassTabs v-model="activeTab" :options="tabOptions" label="功能分类" layout="equal" />
          <!-- #endif -->
        </view>
      </GlassCard>

      <!-- Buttons & Action Button -->
      <GlassCard :tint="0.72" :blur="6" class="section">
        <view class="section__inner">
          <text class="section__title">按钮与水滴融合（Press / Merge）</text>
          <view class="row">
            <GlassButton label="透明玻璃" @click="notify('点击了透明玻璃按钮')" />
            <GlassButton label="着色玻璃" material="tinted" color="#2563eb" @click="notify('点击了着色玻璃按钮')" />
            <GlassButton label="小尺寸" size="sm" @click="notify('Small Button')" />
          </view>
          <view class="row">
            <GlassActionButton
              label="发布版本"
              :action="fakeDeploy"
              :sweep="{ change: () => toggleTheme(), from: 'bottom' }"
              :reset-after="1600"
            />
            <GlassButtonGroup v-model="toolbarVal" :items="toolbarItems" label="快捷工具" />
          </view>
        </view>
      </GlassCard>

      <!-- Drag & Controls -->
      <GlassCard :tint="0.72" :blur="6" class="section">
        <view class="section__inner">
          <text class="section__title">滑动与原生物理控件（Drag）</text>
          <GlassSlideToConfirm :action="fakeConfirm" :reset-after="1800" />
          <GlassRangeSlider v-model="volume" label="折射强度" :min="0" :max="100" />
          <view class="row row--spread">
            <GlassSwitch v-model="glassOn" label="开启光学折射" description="静止时自动休眠省电" />
            <GlassCheckbox v-model="agreed" label="遵循 MIT 协议" />
          </view>
        </view>
      </GlassCard>

      <!-- Input & Search -->
      <GlassCard :tint="0.72" :blur="6" class="section">
        <view class="section__inner">
          <text class="section__title">输入与多层级搜索</text>
          <GlassInput
            v-model="email"
            label="开发者邮箱"
            placeholder="you@example.com"
            :check="(v) => (v && !v.includes('@') ? '请输入有效的邮箱格式' : undefined)"
          />
          <GlassSearch
            v-model="keyword"
            label="全局搜索"
            :layers="searchLayers"
            @select="(item) => toast.success(`已选择：${item.label}`)"
          />
        </view>
      </GlassCard>

      <!-- Overlays & Menus -->
      <GlassCard :tint="0.72" :blur="6" class="section">
        <view class="section__inner">
          <text class="section__title">浮层、下拉菜单与手风琴</text>
          <view class="row">
            <GlassSelect v-model="platform" label="目标平台" :options="platformOptions" />
          </view>
          <view class="row">
            <GlassDropdownMenu
              label="更多操作"
              :items="menuItems"
              @select="(item) => toast.show(`执行：${item.label}`)"
            />
            <GlassMenu
              label="生长菜单"
              :items="growMenuItems"
              @select="(item) => toast.show(`菜单：${item.label}`)"
            />
            <GlassPopover label="气泡说明">
              <GlassPopoverTitle text="WebGL2 单例上下文" />
              <GlassPopoverDescription text="页面内所有玻璃表面共享同一个离屏渲染管线，静止时自动暂停渲染以节省电量。" />
              <GlassPopoverClose size="sm" />
            </GlassPopover>
            <GlassDialog
              title="确认发布到开源仓库？"
              description="支持 H5、iOS/Android App、微信小程序及纯 Vue 3 Web。"
              trigger-label="打开弹窗"
              @confirm="toast.success('已确认操作')"
            />
            <GlassButton label="异步 Toast" size="sm" @click="triggerToastPromise" />
          </view>
          <GlassAccordion v-model="accVal" :items="accordionItems" variant="pills" />
        </view>
      </GlassCard>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  GlassAccordion,
  GlassActionButton,
  GlassBadge,
  GlassButton,
  GlassButtonGroup,
  GlassCard,
  GlassCheckbox,
  GlassDialog,
  GlassDropdownMenu,
  GlassInput,
  GlassMenu,
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverDescription,
  GlassPopoverTitle,
  GlassRangeSlider,
  GlassSearch,
  GlassSelect,
  GlassSlideToConfirm,
  GlassStyles,
  GlassSweepHost,
  GlassSwitch,
  GlassTabs,
  GlassToaster,
  setGlassLocale,
  toast,
  useGlassAndroidBack,
  useGlassBackdrop,
  type GlassMenuEntry,
  type GlassSearchLayer,
} from 'liquid-glass-uni'

// Register Android hardware back button stack & WeChat backdrop sampler
useGlassAndroidBack()
useGlassBackdrop()

const theme = ref<'aurora' | 'light'>('aurora')
const localeName = ref<'zh-CN' | 'en-US'>('zh-CN')
const themeFill = computed(() => (theme.value === 'aurora' ? '#dbeafe' : '#f4f6fb'))

const activeTab = ref<string | null>('controls')
const tabOptions = [
  { value: 'controls', label: '交互控件' },
  { value: 'overlays', label: '浮层菜单' },
  { value: 'optics', label: '光学折射' },
]

const toolbarVal = ref('sun')
const toolbarItems = [
  { value: 'sun', label: '浅色', icon: 'sun' as const },
  { value: 'moon', label: '暗色', icon: 'moon' as const },
  { value: 'settings', label: '设置', icon: 'settings' as const },
]

const volume = ref(68)
const glassOn = ref(true)
const agreed = ref(true)
const email = ref('')
const keyword = ref('')
const platform = ref('mp-weixin')
const accVal = ref<string | string[] | null>('perf')

const platformOptions = [
  { value: 'h5', label: 'H5 浏览器' },
  { value: 'mp-weixin', label: '微信小程序' },
  { value: 'app-ios', label: 'iOS App (renderjs)' },
  { value: 'app-android', label: 'Android App (renderjs)' },
  { value: 'vue-web', label: '纯 Vue 3 Web' },
]

const menuItems: GlassMenuEntry[] = [
  { value: 'copy', label: '复制组件代码', icon: 'sparkle', shortcut: '⌘C' },
  { value: 'bell', label: '推送测试通知', icon: 'bell' },
  { value: 'settings', label: '性能调优选项', icon: 'settings' },
]

const growMenuItems: GlassMenuEntry[] = [
  { value: 'lbl', type: 'label', label: '高级选项' },
  { value: 'grid', type: 'checkbox', label: '显示参考网格', checked: true },
  {
    value: 'move',
    label: '导出至',
    icon: 'settings',
    children: [
      { value: 'h5', label: 'H5 站点' },
      { value: 'wx', label: '微信小程序' },
    ],
  },
  { value: 'sep', separator: true },
  { value: 'del', label: '重置状态', icon: 'close', destructive: true },
]

const searchLayers: GlassSearchLayer[] = [
  {
    value: 'components',
    label: '组件',
    icon: 'sparkle',
    items: [
      { value: 'button', label: 'GlassButton', description: '按压膨胀的光学玻璃按钮' },
      { value: 'tabs', label: 'GlassTabs', description: '弹簧透镜追踪分段控件' },
      { value: 'slide', label: 'GlassSlideToConfirm', description: '液态拖拽确认轨道' },
    ],
  },
  {
    value: 'guides',
    label: '指南',
    icon: 'settings',
    items: [
      { value: 'wx', label: '微信小程序适配', description: 'useGlassBackdrop 与 .lg-paint' },
      { value: 'web', label: '纯 Vue 3 Web 接入', description: '零 uni-app 依赖直接使用' },
    ],
  },
]

const accordionItems = [
  {
    value: 'perf',
    label: '多端性能表现如何？',
    content: '所有玻璃表面共享同一个渲染管线，静止时自动暂停渲染帧，无 WebGL2 时自动降级至 Canvas2D 或 CSS。',
  },
  {
    value: 'wx',
    label: '微信小程序如何折射背景？',
    content: '在页面调用 useGlassBackdrop() 并为背景元素添加 .lg-paint 类与 data-lg-order 即可自动采样折射。',
  },
]

function toggleLocale() {
  localeName.value = localeName.value === 'zh-CN' ? 'en-US' : 'zh-CN'
  setGlassLocale(localeName.value)
}

function toggleTheme() {
  theme.value = theme.value === 'aurora' ? 'light' : 'aurora'
}

function onWxTabChange(e: any) {
  if (e?.detail?.value) activeTab.value = e.detail.value
}

function notify(msg: string) {
  toast.show(msg)
}

function fakeDeploy() {
  return new Promise((resolve) => setTimeout(resolve, 1000))
}

function fakeConfirm() {
  return new Promise((resolve) => setTimeout(resolve, 900))
}

function triggerToastPromise() {
  void toast.promise(new Promise((resolve) => setTimeout(resolve, 1100)), {
    pending: '正在构建多端产物…',
    success: 'H5 / 小程序 / Web 构建完成',
    error: '构建失败',
  })
}
</script>

<style scoped>
.page {
  position: relative;
  min-height: 100vh;
  padding: 56px 16px 80px;
  box-sizing: border-box;
  overflow-x: hidden;
}
.page--aurora {
  background: linear-gradient(155deg, #dbeafe 0%, #ede9fe 48%, #ccfbf1 100%);
}
.page--light {
  background: linear-gradient(155deg, #f8fafc 0%, #eef2ff 100%);
}
.backdrop {
  position: fixed;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}
.orb {
  position: absolute;
  border-radius: 999px;
  filter: blur(42px);
  opacity: 0.52;
}
.orb--1 {
  width: 220px;
  height: 220px;
  top: -40px;
  left: -40px;
  background: #4f8cff;
}
.orb--2 {
  width: 240px;
  height: 240px;
  top: 220px;
  right: -60px;
  background: #a855f7;
}
.orb--3 {
  width: 220px;
  height: 220px;
  bottom: 40px;
  left: 20%;
  background: #14b8a6;
}
.container {
  position: relative;
  z-index: 1;
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.hero {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 4px;
}
.hero__title {
  font-size: 30px;
  font-weight: 700;
  color: #0f172a;
}
.hero__subtitle {
  font-size: 14px;
  line-height: 1.6;
  color: #475569;
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 4px;
}
.section__inner {
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.section__title {
  font-size: 15px;
  font-weight: 600;
  color: #1e293b;
}
.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}
.row--spread {
  justify-content: space-between;
}
</style>
