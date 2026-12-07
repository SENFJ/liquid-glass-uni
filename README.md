# Liquid Glass Uni

> 基于 WebGL2 光学折射与弹簧物理引擎的跨端液态玻璃组件库 —— 一套源码覆盖 **uni-app（H5 / iOS App / Android App / 微信小程序）** 与 **纯 Vue 3 Web**。

[![在线文档与演示](https://img.shields.io/badge/Docs-%E5%9C%A8%E7%BA%BF%E6%96%87%E6%A1%A3%E4%B8%8E%E6%BC%94%E7%A4%BA-2f63eb.svg)](https://senfj.github.io/liquid-glass-uni/)
[![uni-app H5 在线体验](https://img.shields.io/badge/Playground-uni--app%20H5-7c3aed.svg)](https://senfj.github.io/liquid-glass-uni/playground/)
[![CI](https://github.com/SENFJ/liquid-glass-uni/actions/workflows/ci.yml/badge.svg)](https://github.com/SENFJ/liquid-glass-uni/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.3%2B-42b883.svg)](https://vuejs.org/)
[![uni-app](https://img.shields.io/badge/uni--app-Vue%203-2b9939.svg)](https://uniapp.dcloud.net.cn/)

- 📖 **在线文档与交互演示**：https://senfj.github.io/liquid-glass-uni/（[English Docs](https://senfj.github.io/liquid-glass-uni/en/)）
- 📱 **uni-app H5 移动端体验**：https://senfj.github.io/liquid-glass-uni/playground/
- 🤖 **LLM 知识索引**：https://senfj.github.io/liquid-glass-uni/llms.txt

*(English summary: **Liquid Glass Uni** is a Vue 3 & uni-app cross-platform port and extension of [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) (MIT). It renders interactive refracting glass lenses with WebGL2 and closed-form spring physics across H5, iOS/Android App via `renderjs`, WeChat Mini Program via offscreen WebGL2/Canvas2D fallback, and standalone pure Vue 3 Web projects via tree-shakeable `liquid-glass-uni/web`. Built-in `zh-CN` & `en-US` i18n, unified Dark Mode tokens, and `npx liquid-glass-uni init` CLI.)*

---

## 核心特性

- **真实 WebGL2 光学折射**：共享单 WebGL2 上下文 + DOM / 背景采样，提供折射、色散、边缘镜像与磨砂模糊；静止及滚出视口时自动停帧，零后台功耗。
- **全端一套源码**：
  - **uni-app H5**：共享 WebGL2 + CSS 自动降级
  - **iOS / Android App**：`renderjs` 视图层原生帧率渲染 + Android 返回键浮层栈（`useGlassAndroidBack`）
  - **微信小程序**：离屏 WebGL2 → Canvas2D → WXSS 三级自动降级 + `.lg-paint` 背景采样器（`useGlassBackdrop`）+ 自包含原生 `wxcomponents/glass-tabs`
  - **纯 Vue 3 Web**：按模块拆分、支持 Tree-Shaking 的 ESM 产物 + CSS + `.d.ts`（`liquid-glass-uni/web`），**零 `@dcloudio/uni-app` 依赖**
- **20+ 交互组件家族（70+ 组合子组件）**：覆盖 Button、ActionButton（水滴融合）、Tabs（透镜追踪）、Badge、SlideToConfirm、Card、ButtonGroup、Switch、Checkbox、RangeSlider、Input、Search、Select、Dialog、Popover、DropdownMenu、Menu、Accordion、Toast、Sweep（全屏光学水波转场）。
- **统一暗黑模式 & 国际化**：内置 `--lg-*` 主题变量（自动响应 `.dark` / `[data-theme="dark"]`）以及 `zh-CN` / `en-US` 动态切换。
- **一键 CLI + Agent Skill**：内置 `npx liquid-glass-uni init` / `doctor` CLI 与标准 `skills/liquid-glass-uni/` 技能包，开箱零踩坑接入。

---

## 多端能力矩阵

| 目标端 | 导入入口 | 渲染管线 | 降级链路 | 关键配置 |
| --- | --- | --- | --- | --- |
| **纯 Vue 3 Web** | `liquid-glass-uni/web` | 共享 WebGL2 | CSS 玻璃态 | 引入 `liquid-glass-uni/web/style.css` |
| **uni-app H5** | `liquid-glass-uni` | 共享 WebGL2 | CSS 玻璃态 | `vite.config.ts` 排除预构建 |
| **iOS / Android App** | `liquid-glass-uni` | `renderjs` WebGL2 | CSS 玻璃态 | 仅 `.vue` 页面；调用 `useGlassAndroidBack()` |
| **微信小程序** | `liquid-glass-uni` | 离屏 WebGL2 | Canvas2D → WXSS | 调用 `useGlassBackdrop()` + `.lg-paint` |
| **其他小程序端** | `liquid-glass-uni` | 自动编译降级 | CSS 玻璃态 | 完整交互与无障碍可用 |

---

## 快速开始

```bash
pnpm add liquid-glass-uni

# 一键自动初始化（自动识别 uni-app / 纯 Vue 3 Web 并完成配置与 wxcomponents 拷贝）
npx liquid-glass-uni init

# 体检当前项目配置
npx liquid-glass-uni doctor
```

### 1. uni-app（Vue 3 + Vite）

```vue
<template>
  <view class="page">
    <GlassStyles />
    <GlassSweepHost />
    <GlassToaster />

    <!-- 微信小程序需给折射背景元素添加 .lg-paint 与 data-lg-order -->
    <view class="bg lg-paint" data-lg-order="0" data-lg-fill="#dbeafe" />

    <GlassCard :tint="0.76" :blur="6">
      <GlassButton label="透明玻璃" @click="toast.show('Hello Liquid Glass!')" />
    </GlassCard>
  </view>
</template>

<script setup lang="ts">
import {
  GlassButton,
  GlassCard,
  GlassStyles,
  GlassSweepHost,
  GlassToaster,
  toast,
  useGlassAndroidBack,
  useGlassBackdrop,
} from 'liquid-glass-uni'

useGlassAndroidBack()
useGlassBackdrop()
</script>
```

### 2. 纯 Vue 3 Web（Vite / Nuxt / VitePress）

```ts
// main.ts
import { createApp } from 'vue'
import { createLiquidGlass } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import App from './App.vue'

createApp(App)
  .use(createLiquidGlass({ locale: 'zh-CN' })) // 或 'en-US'
  .mount('#app')
```

---

## AI Agent Skill 接入

```bash
npx skills add SENFJ/liquid-glass-uni
```

---

## 本地开发命令

```bash
pnpm install                     # 安装所有 workspace 依赖
pnpm build                       # 构建按模块拆分 Pure Vue 3 Web 产物与 .d.ts
pnpm test                        # 运行 Vitest 单元测试
pnpm test:e2e                    # 运行 Playwright 真实浏览器回归测试
pnpm typecheck                   # 运行 vue-tsc 类型检查
pnpm docs:dev                    # 启动 VitePress 在线文档与交互演示
pnpm build:site                  # 构建并合并完整文档站 + /playground/ H5 演示
pnpm playground:dev:h5           # 启动 uni-app H5 演示工程
pnpm playground:build:mp-weixin  # 编译微信小程序产物至 playground/dist/build/mp-weixin
```

---

## 致谢与许可

- 本项目核心光学着色器、弹簧物理参数与交互设计移植自 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)（commit `240f035`，MIT 协议），特此向原作者 Bilal Abdullah Gürşen 致谢。
- 本项目基于 [MIT License](./LICENSE) 开源。
