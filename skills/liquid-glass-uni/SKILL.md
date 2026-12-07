---
name: liquid-glass-uni
description: Integrate, configure, and troubleshoot liquid-glass-uni (WebGL2 optical refraction and spring-physics Vue 3 UI components) in uni-app (H5, iOS/Android App, WeChat Mini Program) or pure Vue 3 Web projects. Use whenever a user installs liquid-glass-uni, adds Glass* components, configures WeChat Mini Program backdrop refraction or native glass-tabs, wires Android back-button dismissal, or debugs multi-platform rendering issues.
---

# Liquid Glass Uni Integration Skill

`liquid-glass-uni` provides WebGL2 liquid-glass UI components with spring physics across **uni-app Vue 3** (H5, iOS App, Android App, WeChat Mini Program) and **pure Vue 3 Web**.

## Step 1 — Detect Project Mode & Auto-Configure

Run the built-in CLI (or bundled diagnostic script) against the target project root:

```bash
# Auto-configure vite.config.ts, WeChat wxcomponents/glass-tabs, or Web CSS import
npx liquid-glass-uni init --dir /path/to/project

# Audit setup and verify zero missing platform hooks
npx liquid-glass-uni doctor --dir /path/to/project
# Fallback if CLI isn't installed yet:
node scripts/check-setup.mjs /path/to/project
```

Determine which mode applies:
- **uni-app Vue 3 mode**: `@dcloudio/uni-app` or `@dcloudio/vite-plugin-uni` is present.
- **Pure Vue 3 Web mode**: Standard Vue 3 + Vite / Nuxt / VitePress project without uni-app.
- **Unsupported**: Vue 2, `.nvue` pages, or `uni-app x (uvue)` — stop and inform the user clearly (only Vue 3 >= 3.3 `.vue` pages are supported).

## Step 2 — Choose the Exact Import Entrypoint

Never mix entrypoints:

| Project Type | Component & API Import | CSS Import |
| --- | --- | --- |
| **uni-app (H5 / App / WeChat)** | `import { GlassButton, ... } from 'liquid-glass-uni'` | Automatic via SFC |
| **Pure Vue 3 Web** | `import { GlassButton, ... } from 'liquid-glass-uni/web'` | `import 'liquid-glass-uni/web/style.css'` (required once in `main.ts`) |

## Step 3 — Mandatory Platform Configuration

### A. uni-app Projects (`vite.config.ts`)
Always exclude `liquid-glass-uni` from Vite dependency pre-bundling so `@dcloudio/vite-plugin-uni` processes `#ifdef H5 / APP-PLUS / MP-WEIXIN` conditional directives:

```ts
export default defineConfig({
  plugins: [uni()],
  optimizeDeps: { exclude: ['liquid-glass-uni'] },
  ssr: { noExternal: ['liquid-glass-uni'] },
})
```

### B. Required Page Hosts & Hooks
1. Mount `<GlassStyles />` once per page (or root layout on Web) to inject WebGL/popup CSS rules.
2. Mount `<GlassToaster />` if using `toast.show / success / error / promise`.
3. Mount `<GlassSweepHost />` on any uni-app page that triggers `glassSweep` or `:sweep` on `GlassActionButton` / `GlassSlideToConfirm`.
4. Call `useGlassAndroidBack()` at top-level `<script setup>` of uni-app pages containing modals/menus/popovers/search (handles Android hardware back button LIFO stack; no-op on other platforms).
5. Call `useGlassBackdrop()` at top-level `<script setup>` of uni-app pages targeting WeChat Mini Program (`MP-WEIXIN`), and mark refractive background elements with class `lg-paint` + `data-lg-order` (`0`, `1`, ...) + `data-lg-fill` or `data-lg-image`.

### C. Optional: Native WebGL2 `glass-tabs` on WeChat Mini Program
`GlassTabs` works zero-config on `MP-WEIXIN` with a CSS fallback. When the user wants the full WebGL2 draggable lens on WeChat Mini Program:
1. Copy `node_modules/liquid-glass-uni/wxcomponents/glass-tabs` into `src/wxcomponents/glass-tabs`.
2. Register `"glass-tabs": "/wxcomponents/glass-tabs/index"` in the page's `style.usingComponents` inside `src/pages.json`.
3. Render `<glass-tabs>` under `<!-- #ifdef MP-WEIXIN -->` and `<GlassTabs>` under `<!-- #ifndef MP-WEIXIN -->`.

### D. Locale & Animation Tempo
Default copy is Simplified Chinese (`zh-CN`). To switch to English or customize labels:
- Global: `app.use(createLiquidGlass({ locale: 'en-US', tempo: 'default' }))` or `setGlassLocale('en-US')`.
- Subtree: `provideGlassLocale('en-US')`.

## References

- Read `references/components-api.md` for exact component names, props, events, and composable sub-parts.
- Read `references/platform-checklist.md` for WeChat `.lg-paint` attributes, CORS constraints, and troubleshooting.
