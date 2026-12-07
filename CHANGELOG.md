# Changelog

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-12-07

### Added
- Initial open-source Monorepo release of `liquid-glass-uni` (ported & synced with upstream `bilalgursen/liquid-glass@6dedc5d`, MIT).
- Complete 1-to-1 upstream parity across all 20+ component families, including dedicated `GlassMenu` (grow opening, `GlassMenuSub` nested submenus, `GlassMenuCheckboxItem`, `GlassMenuRadioGroup`, `destructive` red state) and `GlassLens` custom building-block docs & demos.
- Upstream PR #88 frosted `GlassInput` field optics (`tint: 0.74`, `blur: 3.5`, `optics` prop, `start`/`end` affix props), `GlassButton` `xl` size / `icon` / `iconPosition` / custom `radius` / `GlassSwap` smooth label transitions, `GlassDialog` `alert` & `destructive` variants, `GlassSearch` `arrive` & `tempo`, `GlassToaster` expanded header bar (`title`, `labels`, `optics`), and upstream helper re-exports (`Icon`, `SPRINGS`, `PALETTES`, `SWEEP`, `lightGlass`, `warmSweep`, `pullPage`, `WaveRenderer`).
- Full uni-app Vue 3 multi-platform support: H5 (WebGL2), iOS & Android App (`renderjs` WebGL2 + `useGlassAndroidBack`), and WeChat Mini Program (offscreen WebGL2 / Canvas2D / WXSS fallback + `useGlassBackdrop` + self-contained `wxcomponents/glass-tabs`).
- Pure Vue 3 Web tree-shakeable multi-module ESM target (`preserveModules`, `liquid-glass-uni/web` + `liquid-glass-uni/web/style.css` + `.d.ts`) with zero `@dcloudio/uni-app` runtime dependency and SSR safety.
- Unified Dark Mode & CSS Design Tokens (`src/static/theme.css`, responsive to `.dark`, `[data-theme="dark"]`, and `.lg-theme-dark`).
- Built-in CLI (`npx liquid-glass-uni init` & `npx liquid-glass-uni doctor`) for zero-friction uni-app & pure Vue 3 Web onboarding.
- Shortcut `title`, `description`, and `showClose` props on `GlassPopover` alongside full slot composition.
- Reactive i18n locale system (`zh-CN` default, `en-US` preset, `setGlassLocale`, `provideGlassLocale`, `useGlassLocale`, `createLiquidGlass`) and `tempo` prop on `GlassActionButton` & `GlassSwap`.
- Exported `GlassSweepHost` and cross-platform `useGlassBackdrop` / `useGlassPicture` / `onGlassWindowResize`.
- Complete runnable uni-app multi-end `playground/` verified for H5 and `mp-weixin`, co-deployed to `/playground/` alongside VitePress docs.
- Bilingual (Chinese + English) VitePress documentation site with 21+ dedicated component pages, Building a Screen (`layout`) guide, live optical parameter controls, collapsible source code viewer, dark mode sync, automated/real-device verification matrix, and `llms.txt` generation.
- Standard Agent Skill (`skills/liquid-glass-uni/`) with `SKILL.md`, API/platform references, and automated setup validator.
- Vitest unit test suite (20 tests), Playwright browser E2E suite (7 specs covering 22+ live routes + `/playground/`), Prettier config, and GitHub Actions CI/CD + npm `release.yml` workflow.

### Fixed
- Converted shared `<style src="../static/menu.css">` to `@import` across menu/search components to prevent `@vitejs/plugin-vue` descriptor crashes in both `mp-weixin` and pure Vue 3 builds.
- Made `GlassCheckbox` default to `defaultChecked: false` to match `GlassSwitch` and standard form semantics.
- Guarded `getCurrentPages`, `window`, `document`, and `uni` globals for pure Vue 3 Web & SSR/SSG environments.
