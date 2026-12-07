# 快速开始

`liquid-glass-uni` 通过 `package.json` 的双入口设计，同时支持 **uni-app（Vue 3 + Vite）** 与 **纯 Vue 3 Web** 项目。

## 环境要求

- **Vue**：`>= 3.3.0`（组件使用了 `defineOptions`）
- **Node.js**：`>= 20.0.0`
- **uni-app 项目**：Vue 3 + Vite 模式（**不支持 Vue 2、`.nvue` 与 `uni-app x`**）

## 安装与一键初始化 CLI

::: code-group

```bash [pnpm]
pnpm add liquid-glass-uni
npx liquid-glass-uni init
```

```bash [npm]
npm install liquid-glass-uni
npx liquid-glass-uni init
```

:::

`npx liquid-glass-uni init` 会自动识别当前项目是 **uni-app (Vue 3)** 还是 **纯 Vue 3 Web**：

- **uni-app 项目**：自动补齐 `vite.config.ts` 的 `optimizeDeps.exclude` / `ssr.noExternal`，并复制微信小程序原生 `wxcomponents/glass-tabs` 至 `src/wxcomponents/glass-tabs`。
- **纯 Vue 3 Web 项目**：自动在 `src/main.ts` 顶部注入 `import 'liquid-glass-uni/web/style.css'`。
- 随时可运行 `npx liquid-glass-uni doctor` 体检跨端配置是否遗漏。

---

## 方式一：uni-app 项目接入（H5 / iOS / Android / 微信小程序）

### 1. 配置 `vite.config.ts`

由于 uni-app 需要在编译期处理源码内的 `#ifdef H5 / APP-PLUS / MP-WEIXIN` 条件编译，请在 `vite.config.ts` 中排除对 `liquid-glass-uni` 的预构建：

```ts
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
  plugins: [uni()],
  optimizeDeps: {
    exclude: ['liquid-glass-uni'],
  },
  ssr: {
    noExternal: ['liquid-glass-uni'],
  },
})
```

### 2. 在页面中引入并使用

```vue
<template>
  <view class="page">
    <!-- 全局样式、水波转场宿主与通知容器 -->
    <GlassStyles />
    <GlassSweepHost />
    <GlassToaster />

    <!-- 背景装饰层（微信小程序需标记 .lg-paint 以便玻璃折射采样） -->
    <view class="bg lg-paint" data-lg-order="0" data-lg-fill="#dbeafe" />

    <GlassCard :tint="0.76" :blur="6">
      <view style="padding: 20px; display: flex; gap: 12px;">
        <GlassButton label="透明玻璃" @click="toast.show('Hello Liquid Glass!')" />
        <GlassButton label="着色玻璃" material="tinted" color="#2563eb" />
      </view>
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

// App 端自动接管 Android 返回键关闭弹窗/浮层；非 App 端自动空操作
useGlassAndroidBack()
// 微信小程序端注册当前页为背景折射采样作用域；非微信端自动空操作
useGlassBackdrop()
</script>
```

> 微信小程序端若要获得 `GlassTabs` 的原生 WebGL2 透镜效果，请继续阅读 [微信小程序深度适配](/platforms/mp-weixin)。

---

## 方式二：纯 Vue 3 Web 项目接入（Vite / Nuxt / VitePress）

纯 Vue 3 Web 项目请从 **`liquid-glass-uni/web`** 导入，它已经完成了 uni-app 条件编译裁剪与标准 HTML 标签转换，**完全不依赖 `@dcloudio/uni-app`**。

### 1. 注册样式与可选插件（`main.ts`）

```ts
import { createApp } from 'vue'
import { createLiquidGlass } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import App from './App.vue'

const app = createApp(App)
app.use(createLiquidGlass({ locale: 'zh-CN', tempo: 'default' }))
app.mount('#app')
```

### 2. 在任意 `.vue` 组件中使用

```vue
<template>
  <GlassStyles />
  <GlassToaster />

  <GlassCard :tint="0.75" :blur="5">
    <div style="padding: 20px;">
      <GlassButton label="立即体验" material="tinted" @click="toast.success('WebGL2 已就绪')" />
    </div>
  </GlassCard>
</template>

<script setup lang="ts">
import { GlassButton, GlassCard, GlassStyles, GlassToaster, toast } from 'liquid-glass-uni/web'
</script>
```

---

## 按需自动导入与 Volar 全局类型提示（DX 增强）

### 1. 自动按需导入（`unplugin-vue-components`）

内置零依赖的 `LiquidGlassResolver`（`liquid-glass-uni/resolver`），可直接用于 Vite / Nuxt / uni-app Vite，模板里无需手动 `import` 组件：

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { LiquidGlassResolver } from 'liquid-glass-uni/resolver'

export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [
        // 纯 Vue 3 Web（默认 target: 'web'，自动附带 liquid-glass-uni/web/style.css）
        LiquidGlassResolver(),
        // 若为 uni-app 项目请改为：LiquidGlassResolver({ target: 'uni' })
      ],
    }),
  ],
})
```

### 2. Volar / IDE 全局组件类型声明

当使用 uni-app `easycom` 或全局注册组件时，在 `tsconfig.json` 中引入 `liquid-glass-uni/global`，即可在 `<template>` 中获得全部 77 个 `Glass*` 组件的 Props / Events / Slots 智能提示与类型校验：

```json
{
  "compilerOptions": {
    "types": ["liquid-glass-uni/global"]
  }
}
```
