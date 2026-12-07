# WeChat Mini Program (`MP-WEIXIN`) Guide

WeChat Mini Program isolates WXML from DOM pixel access, so `liquid-glass-uni` includes dedicated native offscreen rendering (`GlassMaterialNative`, `GlassControlNative`, `GlassSlideNative`, `wx-backdrop`, and self-contained `wxcomponents/glass-tabs`) with automatic **WebGL2 → Canvas2D → WXSS** fallback.

## 1. Backdrop Refraction (`useGlassBackdrop` + `.lg-paint`)

Call `useGlassBackdrop()` in your page `<script setup>` and mark background layers with class `lg-paint` and `data-lg-order`:

```vue
<template>
  <view class="page">
    <view class="bg lg-paint" data-lg-order="0" data-lg-fill="#dbeafe" />
    <GlassCard :tint="0.72" :blur="6">
      <GlassButton label="Refracting Button" />
    </GlassCard>
  </view>
</template>

<script setup lang="ts">
import { GlassButton, GlassCard, useGlassBackdrop } from 'liquid-glass-uni'
useGlassBackdrop()
</script>
```

## 2. Native WebGL2 `glass-tabs`

Run `npx liquid-glass-uni init` to automatically copy `wxcomponents/glass-tabs` into `src/wxcomponents/glass-tabs`, then register it in your page's `style.usingComponents` inside `src/pages.json`:

```json
{
  "usingComponents": {
    "glass-tabs": "/wxcomponents/glass-tabs/index"
  }
}
```
