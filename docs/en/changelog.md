# Changelog

Notable updates across the `liquid-glass-uni` library, cross-platform adapters, and interactive documentation.

## v0.1.0 — 2026-12-07

### Added
- **21 Liquid Glass component families**: Complete Vue 3 & uni-app port synced with upstream `bilalgursen/liquid-glass` (MIT), covering core interactive verbs, physics controls, forms, popups, dialogs, toasts, and optical page sweeps.
- **Upstream `v3.1.5` optical parity**: Frosted `GlassInput` optics (`tint: 0.74`, `blur: 3.5`), `GlassInputError` Lué Studio shake & floating pill, `GlassDialog` `alert` / `destructive` modes, `GlassSlideToConfirm` `mirror` lens mode, and `GlassToaster` frosted stack bar.
- **True multi-platform reach**: Runs on uni-app H5, iOS/Android App (`renderjs`), WeChat Mini Program (offscreen WebGL2 / Canvas2D fallback + `wxcomponents/glass-tabs`), plus zero-dependency tree-shakeable `liquid-glass-uni/web`.
- **CLI & Agent Skill**: Ships with `npx liquid-glass-uni init` / `doctor` and bundled `SKILL.md` references.

### Documentation & Visual Polish
- **Crystal gallery redesign**: Minimalist interactive landing page with a `GlassSlideToConfirm` hero, unified pure tonal stage backdrops (Porcelain / Grid / Glacier / Deep Blue / Obsidian), and full-page **`GlassSweep` optical wave theme switching**.
- **Developer ergonomics**: Added per-page Copy / `llms.txt` / Source quick bar, `Use it for / Not for` decision cards, and Accessibility notes.

### Fixed
- Instant WebGL2 backdrop & tone re-sampling when switching demo stages between light and dark wallpapers.
- Unified `GlassCheckbox` `defaultChecked: false` default and SSR-safe browser global guards.
