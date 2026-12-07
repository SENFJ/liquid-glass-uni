# Platform Capability & Verification Matrix

## Rendering Pipeline Overview

| Target | Entrypoint | Optical Pipeline | Fallback Chain | Key Notes |
| --- | --- | --- | --- | --- |
| **Pure Vue 3 Web** | `liquid-glass-uni/web` | Shared WebGL2 + DOM snapshot | CSS Glass | Tree-shakeable ESM, zero uni-app dep |
| **uni-app H5** | `liquid-glass-uni` | Shared WebGL2 + DOM snapshot | CSS Glass | Add `optimizeDeps.exclude` in Vite |
| **iOS App** | `liquid-glass-uni` | `renderjs` WebGL2 | CSS Glass | `.vue` pages only (no `.nvue`) |
| **Android App** | `liquid-glass-uni` | `renderjs` WebGL2 | CSS Glass | Call `useGlassAndroidBack()` |
| **WeChat Mini Program** | `liquid-glass-uni` | Offscreen WebGL2 + `.lg-paint` | Canvas2D → WXSS | Call `useGlassBackdrop()`; base lib `>= 2.25.0` |
| **Other Mini Programs** | `liquid-glass-uni` | Conditional CSS fallback | CSS Glass | Full interactions & a11y preserved |

## Automated CI Verification Status

| Check | Status | Coverage |
| --- | --- | --- |
| `pnpm typecheck` (`vue-tsc`) | Automated in CI | Full Web SFC + render/logic TypeScript |
| `pnpm test` (`Vitest`) | Automated in CI | Preprocessor, i18n, toast, physics, CLI, Web integration |
| `pnpm test:e2e` (`Playwright`) | Automated in CI | Live Chromium WebGL2 docs, interactive demos, `/playground/` H5 |
| `pnpm playground:build:h5` | Automated in CI | Real uni-app Vue 3 H5 bundle |
| `pnpm playground:build:mp-weixin` | Automated in CI | Real WeChat Mini Program build (~1.1 MB full showcase) |

## Physical Device Testing Checklist (Community Reports Welcome)

| Device / Runtime | Rendering Mode | Expected Behavior | Report Status |
| --- | --- | --- | --- |
| Desktop Chrome / Safari / Edge | WebGL2 | Full refraction + spring physics | Verified (Playwright Chromium) |
| iOS WKWebView (`APP-PLUS`) | `renderjs` WebGL2 | Full refraction + touch pull | Community verification checklist |
| Android WebView (`APP-PLUS`) | `renderjs` WebGL2 | Full refraction + hardware back stack | Community verification checklist |
| WeChat iOS / Android (WebView) | Offscreen WebGL2 / Canvas2D | `.lg-paint` refraction + native `glass-tabs` | Community verification checklist |
| WeChat Skyline | WXSS / Canvas2D fallback | Automatic graceful fallback | Experimental |
