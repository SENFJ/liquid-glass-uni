import { defineConfig } from 'vitepress'

export default defineConfig({
  base: process.env.DOCS_BASE || '/',
  title: 'Liquid Glass Uni',
  description: '适用于 uni-app（H5 / iOS / Android / 微信小程序）与纯 Vue 3 Web 的 WebGL2 液态玻璃组件库',
  head: [['meta', { name: 'theme-color', content: '#325fde' }]],
  cleanUrls: true,
  lastUpdated: true,

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      themeConfig: {
        nav: [
          { text: '指南', link: '/guide/getting-started' },
          { text: '组件与演示', link: '/components/button' },
          { text: '多端适配', link: '/platforms/matrix' },
          { text: '更新日志', link: '/changelog' },
          { text: 'H5 移动端演示', link: 'https://senfj.github.io/liquid-glass-uni/playground/' },
          { text: 'Agent Skill', link: '/guide/agent-skill' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '开始使用',
              items: [
                { text: '简介与设计理念', link: '/guide/introduction' },
                { text: '快速开始（CLI / uni-app / Web）', link: '/guide/getting-started' },
                { text: '页面编排指南（Layout）', link: '/guide/layout' },
                { text: '暗黑模式、国际化与节奏', link: '/guide/i18n-tempo' },
                { text: 'Agent Skill 与 CLI', link: '/guide/agent-skill' },
              ],
            },
            {
              text: '多端适配专题',
              items: [
                { text: '多端能力与兼容报告', link: '/platforms/matrix' },
                { text: '微信小程序深度适配', link: '/platforms/mp-weixin' },
                { text: 'iOS / Android App 适配', link: '/platforms/app-plus' },
              ],
            },
          ],
          '/platforms/': [
            {
              text: '多端适配专题',
              items: [
                { text: '多端能力与兼容报告', link: '/platforms/matrix' },
                { text: '微信小程序深度适配', link: '/platforms/mp-weixin' },
                { text: 'iOS / Android App 适配', link: '/platforms/app-plus' },
              ],
            },
            {
              text: '返回指南',
              items: [
                { text: '快速开始', link: '/guide/getting-started' },
                { text: '组件列表', link: '/components/button' },
              ],
            },
          ],
          '/components/': [
            {
              text: '核心交互（Verbs）',
              items: [
                { text: 'GlassButton 按钮 (Press)', link: '/components/button' },
                { text: 'GlassActionButton 动作按钮 (Merge)', link: '/components/action-button' },
                { text: 'GlassTabs 分段导航 (Travel)', link: '/components/tabs' },
                { text: 'GlassLens 自定义透镜 (Building Block)', link: '/components/lens' },
                { text: 'GlassBadge 流光徽章 (Flow)', link: '/components/badge' },
                { text: 'GlassSlideToConfirm 滑动确认 (Drag)', link: '/components/slide-to-confirm' },
                { text: 'GlassCard 玻璃卡片 (Hold)', link: '/components/card' },
                { text: 'GlassButtonGroup 按钮组 (Share)', link: '/components/button-group' },
              ],
            },
            {
              text: '物理控件与表单',
              items: [
                { text: 'GlassSwitch 开关', link: '/components/switch' },
                { text: 'GlassCheckbox 复选框', link: '/components/checkbox' },
                { text: 'GlassRangeSlider 滑块', link: '/components/slider' },
                { text: 'GlassInput 输入框', link: '/components/input' },
                { text: 'GlassSearch 分层搜索', link: '/components/search' },
                { text: 'GlassSelect 下拉选择', link: '/components/select' },
              ],
            },
            {
              text: '浮层、折叠与反馈',
              items: [
                { text: 'GlassDialog 对话框', link: '/components/dialog' },
                { text: 'GlassPopover 气泡浮层', link: '/components/popover' },
                { text: 'GlassDropdownMenu 下拉菜单', link: '/components/dropdown-menu' },
                { text: 'GlassMenu 生长式菜单', link: '/components/menu' },
                { text: 'GlassAccordion 手风琴', link: '/components/accordion' },
                { text: 'GlassToast 通知系统', link: '/components/toast' },
                { text: 'GlassSweep 光学水波转场', link: '/components/sweep' },
              ],
            },
          ],
        },
        outline: { label: '本页目录', level: [2, 3] },
        docFooter: { prev: '上一页', next: '下一页' },
        returnToTopLabel: '返回顶部',
        sidebarMenuLabel: '菜单',
        darkModeSwitchLabel: '主题',
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      themeConfig: {
        nav: [
          { text: 'Guide', link: '/en/guide/getting-started' },
          { text: 'Components', link: '/en/components/button' },
          { text: 'Platforms', link: '/en/platforms/matrix' },
          { text: 'Changelog', link: '/en/changelog' },
          { text: 'H5 Playground', link: 'https://senfj.github.io/liquid-glass-uni/playground/' },
        ],
        sidebar: {
          '/en/': [
            {
              text: 'Getting Started',
              items: [
                { text: 'Introduction', link: '/en/guide/introduction' },
                { text: 'Getting Started (CLI / Web / uni-app)', link: '/en/guide/getting-started' },
                { text: 'Building a Screen', link: '/en/guide/layout' },
                { text: 'Dark Mode, i18n & Tempo', link: '/en/guide/i18n-tempo' },
                { text: 'Agent Skill & CLI', link: '/en/guide/agent-skill' },
              ],
            },
            {
              text: 'Platforms',
              items: [
                { text: 'Capability & Verification Matrix', link: '/en/platforms/matrix' },
                { text: 'WeChat Mini Program', link: '/en/platforms/mp-weixin' },
                { text: 'iOS & Android App', link: '/en/platforms/app-plus' },
              ],
            },
            {
              text: 'Interactive Components',
              items: [
                { text: 'GlassButton', link: '/en/components/button' },
                { text: 'GlassCard', link: '/en/components/card' },
                { text: 'Tabs, Action, Slide & Badge', link: '/en/components/tabs' },
                { text: 'Controls & Inputs', link: '/en/components/controls' },
                { text: 'GlassMenu & GlassLens', link: '/en/components/menu' },
                { text: 'Overlays, Accordion & Sweep', link: '/en/components/overlays' },
              ],
            },
          ],
        },
      },
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    search: {
      provider: 'local',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/SENFJ/liquid-glass-uni' }],
    footer: {
      message: '基于 MIT 协议开源 · 移植并扩展自 bilalgursen/liquid-glass',
      copyright: 'Copyright © 2026 liquid-glass-uni contributors',
    },
  },

  vite: {
    ssr: {
      noExternal: ['liquid-glass-uni', '@shikijs/magic-move'],
    },
  },
})
