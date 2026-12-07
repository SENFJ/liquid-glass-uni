# Liquid Glass Uni

> 基于 WebGL2 光学折射与弹簧物理引擎的跨端液态玻璃组件库 —— 一套源码覆盖 **uni-app（H5 / iOS App / Android App / 微信小程序）** 与 **纯 Vue 3 Web**。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Vue 3](https://img.shields.io/badge/Vue-3.3%2B-42b883.svg)](https://vuejs.org/)
[![uni-app](https://img.shields.io/badge/uni--app-Vue%203-2b9939.svg)](https://uniapp.dcloud.net.cn/)

*(English summary: **Liquid Glass Uni** is a Vue 3 & uni-app cross-platform port and extension of [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass) (MIT). It renders interactive refracting glass lenses with WebGL2 and closed-form spring physics across H5, iOS/Android App via `renderjs`, WeChat Mini Program via offscreen WebGL2/Canvas2D fallback, and standalone pure Vue 3 Web projects via `liquid-glass-uni/web`. Built-in `zh-CN` & `en-US` locale support.)*

---

## 核心特性

- **真实 WebGL2 光学折射**：共享单 WebGL2 上下文 + DOM / 背景采样，提供折射、色散、边缘镜像与磨砂模糊；静止及滚出视口时自动停帧，零后台功耗。
- **全端一套源码**：
  - **uni-app H5**：共享 WebGL2 + CSS 自动降级
  - **iOS / Android App**：`renderjs` 视图层原生帧率渲染 + Android 返回键浮层栈（`useGlassAndroidBack`）
  - **微信小程序**：离屏 WebGL2 → Canvas2D → WXSS 三级自动降级 + `.lg-paint` 背景采样器（`useGlassBackdrop`）+ 自包含原生 `wxcomponents/glass-tabs`
  - **纯 Vue 3 Web**：预编译 ESM + CSS + `.d.ts`（`liquid-glass-uni/web`），**零 `@dcloudio/uni-app` 依赖**
- **20+ 交互组件家族（70+ 组合子组件）**：覆盖 Button、ActionButton（水滴融合）、Tabs（透镜追踪）、Badge、SlideToConfirm、Card、ButtonGroup、Switch、Checkbox、RangeSlider、Input、Search、Select、Dialog、Popover、DropdownMenu、Menu、Accordion、Toast、Sweep（全屏光学水波转场）。
- **轻量国际化 & 动画节奏**：默认简体中文（`zh-CN`），内置英文（`en-US`）词典与全局/子树动态切换；支持 `default` / `quick` 动画节奏。
- **原生 AI Agent Skill**：内置 `skills/liquid-glass-uni/`（`SKILL.md` + API 速查 + 一键配置体检脚本），方便 Claude Code / Cursor / Codex / Antigravity 直接协助接入。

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
```

### 1. uni-app（Vue 3 + Vite）

在 `vite.config.ts` 中排除预构建以保留条件编译：

```ts
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
  plugins: [uni()],
  optimizeDeps: { exclude: ['liquid-glass-uni'] },
  ssr: { noExternal: ['liquid-glass-uni'] },
})
```

页面中使用：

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

```vue
<template>
  <GlassStyles />
  <GlassToaster />
  <GlassButton label="着色玻璃" material="tinted" @click="toast.success('WebGL2 Ready')" />
</template>

<script setup lang="ts">
import { GlassButton, GlassStyles, GlassToaster, toast } from 'liquid-glass-uni/web'
</script>
```

---

## AI Agent Skill 接入

```bash
# 使用 Agent Skills CLI 安装
npx skills add SENFJ/liquid-glass-uni

# 或运行项目配置体检脚本
node skills/liquid-glass-uni/scripts/check-setup.mjs /path/to/your-project
```

---

## 仓库结构（Monorepo）

```text
liquid-glass-uni/
├── packages/liquid-glass/     # 核心组件库（uni-app 源码入口 + Web 预编译产物 + wxcomponents）
├── playground/                # uni-app (Vue 3 + TS) 多端演示工程（H5 / 微信 / App）
├── docs/                      # VitePress 开源文档站（内含真实 WebGL2 交互演示）
├── skills/liquid-glass-uni/   # 标准 Agent Skill（SKILL.md + references + 诊断脚本）
└── scripts/                   # llms.txt 生成等工程脚本
```

## 本地开发命令

```bash
pnpm install                     # 安装所有 workspace 依赖
pnpm build                       # 构建纯 Vue 3 Web 产物与 .d.ts
pnpm test                        # 运行 Vitest 单元测试
pnpm typecheck                   # 运行 vue-tsc 类型检查
pnpm docs:dev                    # 启动 VitePress 在线文档与交互演示
pnpm playground:dev:h5           # 启动 uni-app H5 演示工程
pnpm playground:build:mp-weixin  # 编译微信小程序产物至 playground/dist/build/mp-weixin
```

---

## 致谢与许可

- 本项目核心光学着色器、弹簧物理参数与交互设计移植自 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)（commit `240f035`，MIT 协议），特此向原作者 Bilal Abdullah Gürşen 致谢。
- 本项目基于 [MIT License](./LICENSE) 开源。
