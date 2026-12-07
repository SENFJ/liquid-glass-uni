# 更新日志

记录 `liquid-glass-uni` 每个版本的核心光学特性、多端适配进展与文档体验升级。

## v0.1.0 — 2026-12-07

### 新增特性
- **全套 21 个液态玻璃组件家族**：完整移植并同步上游 `bilalgursen/liquid-glass`（MIT），覆盖核心交互（`GlassButton`、`GlassActionButton`、`GlassTabs`、`GlassBadge`、`GlassSlideToConfirm`、`GlassCard`、`GlassButtonGroup`、`GlassLens`）、物理控件与表单（`GlassSwitch`、`GlassCheckbox`、`GlassRangeSlider`、`GlassInput`、`GlassSearch`、`GlassSelect`）以及浮层与反馈（`GlassDialog`、`GlassPopover`、`GlassDropdownMenu`、`GlassMenu`、`GlassAccordion`、`GlassToast`、`GlassSweep`）。
- **同步上游最新 `v3.1.5` 细节**：`GlassInput` 恢复 `tint: 0.74` + `blur: 3.5` 磨砂光学玻璃与 `start`/`end` 插槽，支持 `GlassInputError` 弹性抖动与浮动报错胶囊；`GlassDialog` 支持 `modal` / `alert` 与 `destructive` 语义态。
- **一套代码全端覆盖**：原生支持 uni-app H5（WebGL2）、iOS / Android App（`renderjs` + `useGlassAndroidBack`）、微信小程序（离屏 WebGL2 / Canvas2D 降级 + `useGlassBackdrop` + 原生 `wxcomponents/glass-tabs`），以及零 uni-app 依赖的纯 Vue 3 Web 产物（`liquid-glass-uni/web`）。
- **CLI 与 Agent Skill**：内置 `npx liquid-glass-uni init` / `doctor` 与标准 `SKILL.md`，自动完成多端配置诊断。

### 文档与视觉体验升级
- **清透画廊重设计**：全新极简首屏（内置可滑动触发水波转场的 `GlassSlideToConfirm`）、统一纯净同色系画布预设（清透瓷白 / 极简细格 / 晴空冰蓝 / 静海暮蓝 / 墨夜纯黑）与全站昼夜切换 **`GlassSweep` 光学水波转场**。
- **开发者体验增强**：每个文档页顶部集成「复制本页 / `llms.txt` / 源码」快捷入口，核心组件补齐「适用场景 / 不适用场景」选型对照卡与无障碍交互规范。

### 问题修复
- 修复切换深色画布预设时透明玻璃未即时重新采样表面亮度的问题。
- 修复 `GlassCheckbox` 默认态对齐 `defaultChecked: false` 与纯 Vue 3 SSR / SSG 全局对象安全守卫。
