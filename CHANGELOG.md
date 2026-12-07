# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-12-07

### Added
- Initial open-source Monorepo release of `liquid-glass-uni` (ported from `bilalgursen/liquid-glass@240f035`, MIT).
- Full uni-app Vue 3 multi-platform support: H5 (WebGL2), iOS & Android App (`renderjs` WebGL2 + `useGlassAndroidBack`), and WeChat Mini Program (offscreen WebGL2 / Canvas2D / WXSS fallback + `useGlassBackdrop` + self-contained `wxcomponents/glass-tabs`).
- Pure Vue 3 Web prebuilt ESM target (`liquid-glass-uni/web` + `liquid-glass-uni/web/style.css` + `.d.ts`) with zero `@dcloudio/uni-app` runtime dependency and SSR safety.
- Reactive i18n locale system (`zh-CN` default, `en-US` preset, `setGlassLocale`, `provideGlassLocale`, `useGlassLocale`, `createLiquidGlass`).
- Exported `GlassSweepHost` and cross-platform `useGlassBackdrop` / `useGlassPicture` / `onGlassWindowResize`.
- Complete runnable uni-app multi-end `playground/` verified for H5 and `mp-weixin`.
- VitePress documentation site with live interactive WebGL2 demos, switchable refraction wallpapers, multi-platform guides, and `llms.txt` generation.
- Standard Agent Skill (`skills/liquid-glass-uni/`) with `SKILL.md`, API/platform references, and automated project setup validator (`scripts/check-setup.mjs`).
- Vitest test suite covering Web preprocessor, locale reactivity, toast queue, spring physics, and pure Vue 3 Web component integration.

### Fixed
- Converted shared `<style src="../static/menu.css">` to `@import` across menu/search components to prevent `@vitejs/plugin-vue` descriptor crashes in both `mp-weixin` and pure Vue 3 builds.
- Made `GlassCheckbox` default to `defaultChecked: false` to match `GlassSwitch` and standard form semantics.
- Guarded `getCurrentPages`, `window`, `document`, and `uni` globals for pure Vue 3 Web & SSR/SSG environments.
