# 多端能力与降级矩阵

Liquid Glass Uni 针对不同运行环境实现了定制的光学渲染管线，并在受限设备上自动平滑降级。

## 平台支持总览

| 目标端 | 引入入口 | 光学渲染管线 | 降级链路 | 关键要求 |
| --- | --- | --- | --- | --- |
| **纯 Vue 3 Web** | `liquid-glass-uni/web` | 共享 WebGL2 上下文 + DOM 快照 | CSS 玻璃态 | Vue `>= 3.3`，零 uni-app 依赖 |
| **uni-app H5** | `liquid-glass-uni` | 共享 WebGL2 上下文 + DOM 快照 | CSS 玻璃态 | Vite `optimizeDeps.exclude` |
| **iOS App** | `liquid-glass-uni` | `renderjs` 视图层 WebGL2 | CSS 玻璃态 | 仅 `.vue` 页面（不支持 `.nvue`） |
| **Android App** | `liquid-glass-uni` | `renderjs` 视图层 WebGL2 | CSS 玻璃态 | 页面调 `useGlassAndroidBack()` |
| **微信小程序** | `liquid-glass-uni` | 离屏 WebGL2 + `.lg-paint` 采样 | Canvas2D → WXSS | 页面调 `useGlassBackdrop()` |
| **支付宝 / 抖音 / 其他小程序** | `liquid-glass-uni` | 自动编译至 CSS 降级分支 | CSS 玻璃态 | 完整交互逻辑可用，无 WebGL2 折射 |

## 核心差异说明

### 1. 为什么微信小程序需要 `useGlassBackdrop()`？

浏览器 DOM（H5 / App WebView）允许通过 `dom-snapshot` 遍历 DOM 树绘制背景纹理，而微信小程序的 WXML 运行在逻辑层/视图层隔离架构中，无法直接读取 DOM 像素。因此微信小程序端需要通过：
- 页面调用 `useGlassBackdrop()`
- 背景节点添加 `.lg-paint` 类名及 `data-lg-order` / `data-lg-fill` / `data-lg-image`

详细配置见 [微信小程序深度适配](/platforms/mp-weixin)。

### 2. 包体积参考（实测数据）

- **纯 Vue 3 Web 产物**（全量组件 + WebGL2 引擎）：`dist/web/index.js` gzip 后约 **158 kB**，`style.css` gzip 后约 **7.3 kB**（支持 ESM Tree-Shaking）。
- **微信小程序演示工程**（导入全部核心组件 + `wxcomponents/glass-tabs`）：完整编译产物约 **1.1 MB**，远低于微信 2 MB 主包限制；若业务页面按需导入少量组件，实际占用体积更小。

### 3. 不支持的运行环境

- **uni-app Vue 2**：组件基于 Vue 3 `<script setup>` 与 `defineOptions` 编写。
- **`.nvue`（Weex）与 `uni-app x（uvue）`**：`APP-PLUS` 光学层依赖 WebView 下的 `renderjs` 和标准 WebGL2。
