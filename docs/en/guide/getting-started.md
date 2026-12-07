# Getting Started

`liquid-glass-uni` provides dual entrypoints for **uni-app (Vue 3 + Vite)** and **pure Vue 3 Web** projects.

## Requirements

- **Vue**: `>= 3.3.0` (`defineOptions`)
- **Node.js**: `>= 20.0.0`
- **uni-app**: Vue 3 + Vite mode (Vue 2, `.nvue`, and `uni-app x` are not supported)

## Installation & One-Command Setup

```bash
pnpm add liquid-glass-uni

# Auto-detect project mode and configure Vite / WeChat wxcomponents / Web CSS
npx liquid-glass-uni init

# Audit setup anytime
npx liquid-glass-uni doctor
```

---

## Pure Vue 3 Web (Vite / Nuxt / VitePress)

Import components from **`liquid-glass-uni/web`** (tree-shakeable ESM, zero uni-app runtime dependency):

```ts
// main.ts
import { createApp } from 'vue'
import { createLiquidGlass } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import App from './App.vue'

createApp(App)
  .use(createLiquidGlass({ locale: 'en-US', tempo: 'default' }))
  .mount('#app')
```

```vue
<template>
  <GlassStyles />
  <GlassToaster />
  <GlassButton label="Liquid Glass" material="tinted" @click="toast.success('WebGL2 Ready')" />
</template>

<script setup lang="ts">
import { GlassButton, GlassStyles, GlassToaster, toast } from 'liquid-glass-uni/web'
</script>
```

---

## uni-app Vue 3 (H5 / iOS / Android / WeChat Mini Program)

Ensure `vite.config.ts` excludes `liquid-glass-uni` from Vite pre-bundling so `#ifdef` conditional compilation stays intact (automated by `npx liquid-glass-uni init`):

```ts
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig({
  plugins: [uni()],
  optimizeDeps: { exclude: ['liquid-glass-uni'] },
  ssr: { noExternal: ['liquid-glass-uni'] },
})
```

```vue
<template>
  <view class="page">
    <GlassStyles />
    <GlassSweepHost />
    <GlassToaster />
    <view class="bg lg-paint" data-lg-order="0" data-lg-fill="#dbeafe" />
    <GlassCard :tint="0.76" :blur="6">
      <GlassButton label="Refract" />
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
  useGlassAndroidBack,
  useGlassBackdrop,
} from 'liquid-glass-uni'

useGlassAndroidBack()
useGlassBackdrop()
</script>
```

---

## Auto-Import Resolver & Volar Global Types

### 1. `unplugin-vue-components` Resolver

Use the zero-dependency `LiquidGlassResolver` (`liquid-glass-uni/resolver`) to auto-import all `Glass*` components on demand in Vite / Nuxt / uni-app:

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
        // Pure Vue 3 Web (defaults to target: 'web' and auto-imports liquid-glass-uni/web/style.css)
        LiquidGlassResolver(),
        // For uni-app projects: LiquidGlassResolver({ target: 'uni' })
      ],
    }),
  ],
})
```

### 2. Volar Global Component Types

Add `liquid-glass-uni/global` to `tsconfig.json` to get full IDE autocomplete and template type-checking for all 77 `Glass*` components (ideal for uni-app `easycom` or auto-import setups):

```json
{
  "compilerOptions": {
    "types": ["liquid-glass-uni/global"]
  }
}
```
