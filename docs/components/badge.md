# GlassBadge 流光徽章（Flow）

紧凑型光学玻璃胶囊徽章，简短单词在折射玻璃柱体内无缝循环流动。

## 在线演示

<BadgeDemo />

## 基础用法

```vue
<template>
  <GlassBadge label="LIVE" color="#2563eb" />
  <GlassBadge label="NEW" color="#0d9488" dot-color="#a7f3d0" :speed="0.5" />
</template>

<script setup lang="ts">
import { GlassBadge } from 'liquid-glass-uni'
</script>
```

## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 循环流动的短标签文本 |
| `color` | `string` | `'#3291ff'` | 胶囊底色与着色光晕 |
| `dotColor` | `string` | — | 分隔圆点颜色（默认跟随文字色） |
| `speed` | `number` | `0.4` | 滚动速度倍率 |
| `tint` | `number` | `0.82` | 玻璃表面着色强度（`0–1`） |
