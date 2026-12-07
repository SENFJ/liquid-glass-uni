# iOS & Android App (`APP-PLUS`) Guide

On `APP-PLUS` `.vue` pages, `liquid-glass-uni` executes the WebGL2 renderer inside the WebView view layer via `renderjs`, avoiding bridge overhead for smooth 60–120fps physics.

## Android Hardware Back Stack

Call `useGlassAndroidBack()` once in `<script setup>` on any page with dialogs, popovers, dropdown menus, selects, or search overlays:

```ts
import { useGlassAndroidBack } from 'liquid-glass-uni'
useGlassAndroidBack()
```

## Full-Screen Sweep Waves

Mount `<GlassSweepHost />` on any App page that uses `glassSweep` or `:sweep` on `GlassActionButton` / `GlassSlideToConfirm`.

> `.nvue` (Weex) and `uni-app x` pages are not supported because they lack WebView `renderjs` and WebGL2.
