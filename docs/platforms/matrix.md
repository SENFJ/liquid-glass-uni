# 多端能力与兼容报告

Liquid Glass Uni 针对不同运行环境实现了定制的光学渲染管线，并在受限设备上自动平滑降级。

## 平台支持总览

| 目标端 | 引入入口 | 光学渲染管线 | 降级链路 | 关键要求 |
| --- | --- | --- | --- | --- |
| **纯 Vue 3 Web** | `liquid-glass-uni/web` | 共享 WebGL2 上下文 + DOM 快照 | CSS 玻璃态 | Vue `>= 3.3`，按模块拆分 Tree-Shaking |
| **uni-app H5** | `liquid-glass-uni` | 共享 WebGL2 上下文 + DOM 快照 | CSS 玻璃态 | Vite `optimizeDeps.exclude` |
| **iOS App** | `liquid-glass-uni` | `renderjs` 视图层 WebGL2 | CSS 玻璃态 | 仅 `.vue` 页面（不支持 `.nvue`） |
| **Android App** | `liquid-glass-uni` | `renderjs` 视图层 WebGL2 | CSS 玻璃态 | 页面调 `useGlassAndroidBack()` |
| **微信小程序** | `liquid-glass-uni` | 离屏 WebGL2 + `.lg-paint` 采样 | Canvas2D → WXSS | 页面调 `useGlassBackdrop()`；基础库 `>= 2.25.0` |
| **支付宝 / 抖音 / 其他小程序** | `liquid-glass-uni` | 自动编译至 CSS 降级分支 | CSS 玻璃态 | 完整交互逻辑可用，无 WebGL2 折射 |

## 自动化验证矩阵（CI 每次提交自动跑）

| 验证项 | 命令 | 覆盖范围 |
| --- | --- | --- |
| TypeScript 校验 | `pnpm typecheck` | 纯 Web 预处理后全量 Vue SFC + 渲染引擎类型（0 Error） |
| Vitest 单元测试 | `pnpm test` | 预处理器、国际化、Toast 队列、弹簧物理、CLI、组件挂载 |
| Playwright 浏览器回归 | `pnpm test:e2e` | 真实 Chromium 下文档站全页渲染、WebGL2 交互与 `/playground/` H5 零报错 |
| uni-app H5 编译 | `pnpm playground:build:h5` | 真实 `@dcloudio/vite-plugin-uni` H5 产物校验 |
| 微信小程序编译 | `pnpm playground:build:mp-weixin` | 真实微信小程序产物校验（全量示例仅约 **1.1 MB**） |

## 产物按需体积参考

- **纯 Vue 3 Web（`preserveModules` 按模块拆分）**：入口 `index.js` 仅 **1.9 kB (gzip)**，单个组件约 **1.2–4 kB (gzip)**，共享 WebGL2 引擎 `engine.js` 约 **31.8 kB (gzip)**，统一主题样式 `style.css` 约 **7.3 kB (gzip)**。
- **微信小程序全量示例工程**：导入全部 20+ 组件及原生 `wxcomponents/glass-tabs` 后总大小约 **1.1 MB**，远低于微信 2 MB 主包上限。

## 真机实测兼容核对表（欢迎社区补充 PR）

| 运行环境 / 机型 | 渲染引擎 | 预期视觉与交互表现 | 当前验证状态 |
| --- | --- | --- | --- |
| 桌面 Chrome / Edge / Safari | WebGL2 | 完整折射、色散、水波转场、暗黑模式 | 已通过 Playwright Chromium 自动化验证 |
| iOS 真机 App（WKWebView） | `renderjs` WebGL2 | 视图层 60–120fps 折射与触控牵引 | 待提交真机机型记录 |
| Android 真机 App（WebView） | `renderjs` WebGL2 | 完整折射 + 物理返回键浮层栈 | 待提交真机机型记录 |
| 微信小程序（iOS / Android WebView） | 离屏 WebGL2 / Canvas2D | `.lg-paint` 背景折射 + 原生 `glass-tabs` | 已验证编译产物，待补充更多真机记录 |
| 微信小程序（Skyline 渲染模式） | Canvas2D / WXSS 降级 | 自动回退至纯样式态，无白屏 | 实验性兼容 |

> 不支持 **uni-app Vue 2**、**`.nvue`（Weex）** 与 **`uni-app x（uvue）`**。
