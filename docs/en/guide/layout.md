# Building a Screen

Liquid glass shines through **contrast and restraint**: every glass rim bends what sits behind it, so pairing clean content layers with purposeful floating glass controls delivers the crispest look.

## 1. Give Glass Something to Refract

- Over flat white backgrounds, prefer `material="tinted"` or higher `tint` (`0.75–0.85`).
- Over gradients, photography, grids, or scrolling content, `material="clear"` naturally refracts and mirrors surrounding color.
- On WeChat Mini Program (`MP-WEIXIN`), call `useGlassBackdrop()` and tag background layers with `.lg-paint` + `data-lg-order`.

## 2. Share Surfaces in Toolbars

Group related controls into a single `GlassButtonGroup` or `GlassTabs` rather than scattering separate floating pills:

```vue
<div class="toolbar">
  <GlassTabs v-model="tab" :options="tabs" label="Navigation" />
  <GlassButtonGroup v-model="tool" :items="tools" label="Tools" icon-only />
  <GlassActionButton label="Publish" :action="publish" material="tinted" />
</div>
```

## 3. Frosted Input & Search Parity

`GlassInput` and `GlassSearch` share the exact same frosted field optics (`tint: 0.74`, `blur: 3.5`), so placing forms and search bars side by side maintains a seamless material language.

## 4. Page-Level Hosts

Mount `<GlassStyles />`, `<GlassSweepHost />` (for App / WeChat sweep waves), and `<GlassToaster />` once at the page or app root, and call `useGlassAndroidBack()` + `useGlassBackdrop()` in uni-app pages.
