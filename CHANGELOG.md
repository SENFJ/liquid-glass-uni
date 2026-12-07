# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-12-07

### Added
- Initial open-source Monorepo release of `liquid-glass-uni` (ported from `bilalgursen/liquid-glass@240f035`, MIT).
- Full uni-app Vue 3 multi-platform support: H5 (WebGL2), iOS & Android App (`renderjs` WebGL2 + `useGlassAndroidBack`), and WeChat Mini Program (offscreen WebGL2 / Canvas2D / WXSS fallback + `useGlassBackdrop` + self-contained `wxcomponents/glass-tabs`).
- Pure Vue 3 Web tree-shakeable multi-module ESM target (`preserveModules`, `liquid-glass-uni/web` + `liquid-glass-uni/web/style.css` + `.d.ts`) with zero `@dcloudio/uni-app` runtime dependency and SSR safety.
- Unified Dark Mode & CSS Design Tokens (`src/static/theme.css`, responsive to `.dark`, `[data-theme="dark"]`, and `.lg-theme-dark`).
- Built-in CLI (`npx liquid-glass-uni init` & `npx liquid-glass-uni doctor`) for zero-friction uni-app & pure Vue 3 Web onboarding.
- Shortcut `title`, `description`, and `showClose` props on `GlassPopover` alongside full slot composition.
- Reactive i18n locale system (`zh-CN` default, `en-US` preset, `setGlassLocale`, `provideGlassLocale`, `useGlassLocale`, `createLiquidGlass`) and `tempo` prop on `GlassActionButton` & `GlassSwap`.
- Exported `GlassSweepHost` and cross-platform `useGlassBackdrop` / `useGlassPicture` / `onGlassWindowResize`.
- Complete runnable uni-app multi-end `playground/` verified for H5 and `mp-weixin`, co-deployed to `/playground/` alongside VitePress docs.
- Bilingual (Chinese + English) VitePress documentation site with 19 dedicated component pages, live optical parameter controls, collapsible source code viewer, dark mode sync, automated/real-device verification matrix, and `llms.txt` generation.
- Standard Agent Skill (`skills/liquid-glass-uni/`) with `SKILL.md`, API/platform references, and automated setup validator.
- Vitest unit test suite (14 tests), Playwright browser E2E suite (5 specs covering 19+ live routes + `/playground/`), Prettier config, and GitHub Actions CI/CD + npm `release.yml` workflow.

### Fixed
- Converted shared `<style src="../static/menu.css">` to `@import` across menu/search components to prevent `@vitejs/plugin-vue` descriptor crashes in both `mp-weixin` and pure Vue 3 builds.
- Made `GlassCheckbox` default to `defaultChecked: false` to match `GlassSwitch` and standard form semantics.
- Guarded `getCurrentPages`, `window`, `document`, and `uni` globals for pure Vue 3 Web & SSR/SSG environments.
