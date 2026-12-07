# Platform Adaptation & Troubleshooting Checklist

## 1. WeChat Mini Program (`MP-WEIXIN`)

### Background Refraction Not Showing
- Verify the page calls `useGlassBackdrop()` inside `<script setup>`.
- Verify background containers/images have class `lg-paint` AND `data-lg-order` (`0` for base background, `1` for blobs/images, etc.).
- Supported dataset hints:
  - `data-lg-fill="#hex"` (explicit solid fill)
  - `data-lg-image="https://... or /static/..."` (bitmap image drawn with cover fit)
  - `data-lg-shade="#start|#end"` (horizontal linear gradient)
  - `data-lg-text="caption"` (text sampled behind glass)
  - `data-lg-radius="24"` (rounded clip radius in px)
- For static single-image backgrounds under `GlassCard`, pass `:backdrop-image="imgUrl"` directly.

### Native `glass-tabs` Registration
- Copy `node_modules/liquid-glass-uni/wxcomponents/glass-tabs` → `src/wxcomponents/glass-tabs`.
- Add `"usingComponents": { "glass-tabs": "/wxcomponents/glass-tabs/index" }` inside the page's `style` object in `src/pages.json` (prefer per-page registration over `globalStyle` to avoid noisy warnings on library subcomponents).

### Rendering Engine & Fallbacks
- Base library `>= 2.25.0` recommended for `canvas type="webgl2"` and `wx.createOffscreenCanvas`.
- If WebGL2 context fails or is lost, controls automatically fall back to `type="2d"` Canvas2D and finally to WXSS styles.

## 2. iOS & Android App (`APP-PLUS`)
- Only `.vue` (WebView) pages are supported; `.nvue` cannot run `renderjs` or WebGL2.
- Always call `useGlassAndroidBack()` once per page so Android hardware back closes the topmost open dialog/menu/popover instead of popping the route.
- Mount `<GlassSweepHost />` on pages that use `glassSweep` / `:sweep`.

## 3. H5 & Pure Vue 3 Web
- **Cross-Origin Images (CORS)**: `dom-snapshot` skips images served without `Access-Control-Allow-Origin` headers to avoid tainting the WebGL texture canvas. Serve backdrop images from the same origin or enable CORS (`crossorigin="anonymous"`).
- **Missing CSS in Pure Vue 3 Web**: Always import `'liquid-glass-uni/web/style.css'` in `main.ts` and mount `<GlassStyles />` once.
- **Wrong Entrypoint Error (`renderjs` or `@dcloudio/uni-app` not found)**: Pure Vue 3 Web projects MUST import from `'liquid-glass-uni/web'`, NOT `'liquid-glass-uni'`.
- **uni-app Vite Pre-bundling Error**: Ensure `vite.config.ts` includes `optimizeDeps: { exclude: ['liquid-glass-uni'] }` and `ssr: { noExternal: ['liquid-glass-uni'] }`.
