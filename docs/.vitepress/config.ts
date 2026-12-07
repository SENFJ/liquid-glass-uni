import { defineConfig } from 'vitepress'

export default defineConfig({
  base: process.env.DOCS_BASE || '/',
  title: 'Liquid Glass Uni',
  description: '适用于 uni-app（H5 / iOS / Android / 微信小程序）与纯 Vue 3 Web 的 WebGL2 液态玻璃组件库',
  head: [
    ['meta', { name: 'theme-color', content: '#325fde' }],
  ],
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
          { text: 'Agent Skill', link: '/guide/agent-skill' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '开始使用',
              items: [
                { text: '简介与设计理念', link: '/guide/introduction' },
                { text: '快速开始（uni-app & Vue 3）', link: '/guide/getting-started' },
                { text: '国际化与动画节奏', link: '/guide/i18n-tempo' },
                { text: 'Agent Skill 接入', link: '/guide/agent-skill' },
              ],
            },
            {
              text: '多端适配专题',
              items: [
                { text: '多端能力与降级矩阵', link: '/platforms/matrix' },
                { text: '微信小程序深度适配', link: '/platforms/mp-weixin' },
                { text: 'iOS / Android App 适配', link: '/platforms/app-plus' },
              ],
            },
          ],
          '/platforms/': [
            {
              text: '多端适配专题',
              items: [
                { text: '多端能力与降级矩阵', link: '/platforms/matrix' },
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
                { text: 'GlassBadge 流光徽章 (Flow)', link: '/components/badge' },
                { text: 'GlassSlideToConfirm 滑动确认 (Drag)', link: '/components/slide-to-confirm' },
                { text: 'GlassCard 玻璃卡片 (Hold)', link: '/components/card' },
                { text: 'GlassButtonGroup 按钮组 (Share)', link: '/components/button-group' },
              ],
            },
            {
              text: '表单与控件',
              items: [
                { text: 'Switch / Checkbox / Slider', link: '/components/controls' },
                { text: 'GlassInput / GlassSearch / GlassSelect', link: '/components/inputs' },
              ],
            },
            {
              text: '浮层、折叠与反馈',
              items: [
                { text: 'Dialog / Popover / Menu', link: '/components/overlays' },
                { text: 'GlassAccordion 手风琴', link: '/components/accordion' },
                { text: 'GlassToast & GlassSweep 转场', link: '/components/toast-sweep' },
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
          { text: 'Guide', link: '/en/' },
          { text: 'Components (CN)', link: '/components/button' },
          { text: 'Agent Skill', link: '/guide/agent-skill' },
        ],
      },
    },
  },

  themeConfig: {
    logo: '/logo.svg',
    search: {
      provider: 'local',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/SENFJ/liquid-glass-uni' },
    ],
    footer: {
      message: '基于 MIT 协议开源 · 移植并扩展自 bilalgursen/liquid-glass',
      copyright: 'Copyright © 2026 liquid-glass-uni contributors',
    },
  },

  vite: {
    ssr: {
      noExternal: ['liquid-glass-uni'],
    },
  },
})
