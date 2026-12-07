# GlassBadge 流光徽章（Flow）

紧凑型光学玻璃胶囊徽章，简短单词在折射玻璃柱体内无缝循环流动。

## 在线演示

<BadgeDemo />

<UseWhen
  :use="[
    '贴在卡片角落、应用图标或导航标签旁的简短提示词：New、Beta、Live、Pro。',
    '需要用轻微流动光感吸引目光、但不阻断主流程的轻量标记。',
  ]"
  :avoid="[
    '需要一眼精确读出的未读数字或状态计数：文字持续流动不利于快速读数。',
    '超过 8 个字符的长句子：请改用普通标签或说明文案。',
  ]"
/>

## 多场景应用（图标角标、行内混排与透光阶梯）

<BadgeScenesDemo />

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

## 无障碍（Accessibility）

- 根节点携带 `aria-label="label"`，循环滚动的内部轨道全部标记 `aria-hidden="true"`，避免屏幕阅读器重复念出多遍文字。
- 开启 `prefers-reduced-motion` 时自动暂停文字滚动，保持静态可读。
