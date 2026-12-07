# iOS / Android App 适配指南

在 uni-app 的 `APP-PLUS` 端（iOS & Android `.vue` 页面），`liquid-glass-uni` 通过 **`renderjs`** 将整个 WebGL2 光学渲染与弹簧物理引擎直接运行在 WebView 视图层，避免逻辑层与视图层之间的高频跨桥通信，从而获得接近 60–120fps 的原生级跟手体验。

## 1. Android 物理返回键接管

在 Android 设备上，用户点击系统返回键时期望优先关闭当前打开的 `GlassDialog`、`GlassPopover`、`GlassDropdownMenu`、`GlassSelect` 或 `GlassSearch`，而不是直接退出页面。

只需在页面顶层调用一次 `useGlassAndroidBack()`：

```vue
<script setup lang="ts">
import { useGlassAndroidBack } from 'liquid-glass-uni'

// 每个页面独立维护浮层栈；iOS / H5 / 小程序端自动为空操作
useGlassAndroidBack()
</script>
```

所有浮层组件内部都已自动对接 `useGlassDismiss`，按后进先出（LIFO）顺序依次响应返回键。

## 2. 全屏光学水波转场（`GlassSweepHost`）

在 App 端使用 `glassSweep` 或带 `:sweep` 配置的 `GlassActionButton` / `GlassSlideToConfirm` 时，请在页面中挂载 `<GlassSweepHost />`。当设备 WKWebView / Chromium WebView 支持 View Transitions 时呈现真实水波折射，旧版 WebView 会自动切换为 `app-wave` 视图层过渡动效。

## 3. 注意事项

- **仅支持 `.vue` 页面**：`renderjs` 是 uni-app WebView 页面特性，无法在 `.nvue` 页面中运行。
- **图片跨域（CORS）**：WebGL2 折射采样远程图片时，若图片服务器未返回 `Access-Control-Allow-Origin` 响应头，`dom-snapshot` 会自动跳过该图片以防止污染 Canvas 导致整个 WebGL 纹理不可读。请尽量使用本地静态图或开启 CORS 的 CDN 资源。
- **页面切换回收**：`bindAppView` 会通过 `MutationObserver` 自动监听视图层挂载与卸载，及时释放 WebGL 句柄与动画帧，防止长列表或频繁跳转导致的内存泄漏。
