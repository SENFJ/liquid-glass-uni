---
layout: home

hero:
  name: Liquid Glass Uni
  text: Cross-Platform WebGL2 Liquid Glass UI
  tagline: Interactive optical refraction & spring-physics UI components for uni-app (H5, iOS/Android App, WeChat Mini Program) and pure Vue 3 Web.
  image:
    src: /logo.svg
    alt: Liquid Glass Uni
  actions:
    - theme: brand
      text: Chinese Docs (Complete)
      link: /guide/getting-started
    - theme: alt
      text: Live Demos
      link: /components/button

features:
  - icon: 🔮
    title: Shared WebGL2 Refraction Engine
    details: Ported from bilalgursen/liquid-glass (MIT) and extended for Vue 3 & uni-app multi-platform runtimes with idle-pause optimization.
  - icon: 🌐
    title: Built-in i18n (`zh-CN` & `en-US`)
    details: Switch all component labels to English globally with a single call — setGlassLocale('en-US') — or scope per subtree via provideGlassLocale.
  - icon: ⚡
    title: Dual Entrypoints
    details: Import from 'liquid-glass-uni' in uni-app projects or 'liquid-glass-uni/web' in standalone Vue 3 + Vite apps with zero uni-app dependencies.
---

## Quick Start (Pure Vue 3 Web)

```bash
pnpm add liquid-glass-uni
```

```ts
import { createApp } from 'vue'
import { createLiquidGlass } from 'liquid-glass-uni/web'
import 'liquid-glass-uni/web/style.css'
import App from './App.vue'

createApp(App)
  .use(createLiquidGlass({ locale: 'en-US' }))
  .mount('#app')
```

> Full component demos and multi-platform guides are currently maintained in [Simplified Chinese](/guide/getting-started); English page translations are planned and contributions are welcome.
