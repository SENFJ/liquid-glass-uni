# GlassSlideToConfirm 滑动确认（Drag）

适合高危操作、支付确认、提交发布等场景的液态滑动确认轨道。拖拽时液态滑块随速度产生弹性拉伸，未达阈值松手会自动回弹，达标后进入异步确认与成功对勾状态。

## 在线演示

<SlideToConfirmDemo />

<UseWhen
  :use="[
    '不能被误触的慎重操作：支付结算、生产发布、清空缓存、闹钟关闭。',
    '首屏或引导页里富有仪式感的探索入口（可搭配 sweep 触发全屏水波转场）。',
  ]"
  :avoid="[
    '可轻易撤销的常规按钮操作：请使用 GlassButton 或 GlassActionButton。',
    '需要选择连续数值的场景：请使用 GlassRangeSlider。',
  ]"
/>

## 基础用法

```vue
<template>
  <GlassSlideToConfirm
    label="滑动以确认提交"
    :action="submit"
    :reset-after="2000"
    @confirm="onConfirm"
    @error="onError"
  />
</template>

<script setup lang="ts">
import { GlassSlideToConfirm } from 'liquid-glass-uni'

const submit = () => new Promise((r) => setTimeout(r, 900))
const onConfirm = () => console.log('confirmed')
const onError = (e: unknown) => console.error(e)
</script>
```

## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `action` | `() => unknown` | 必填 | 拖过阈值后触发的同步或异步回调 |
| `label` | `string` | i18n（`滑动以确认`） | 轨道引导文字 |
| `pendingLabel` / `successLabel` / `errorLabel` | `string` | i18n | 进行中 / 成功 / 失败重试文案 |
| `threshold` | `number` | `0.9` | 触发确认的滑动比例阈值（`0–1`） |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 轨道高度规格 |
| `color` | `string` | `'#3291ff'` | 轨道填充与确认主题色 |
| `fill` | `boolean` | `true` | 是否在滑块左侧显示跟手彩色填充 |
| `mirror` | `boolean` | `false` | 按住滑块拖动时是否开启边缘环境反射（反射轨道周围页面内容） |
| `hint` | `boolean` | `true` | 静止时定期轻推滑块提示用户向右滑动 |
| `shimmer` | `boolean` | `true` | 文字流光扫过提示 |
| `resetAfter` | `number` | `0` | 完成后自动复位的毫秒数 |
| `resetKey` | `unknown` | — | 值变化时主动将滑块复位到初始状态 |
| `sweep` | `GlassActionSweep` | — | 确认成功后触发全屏水波转场 |
| `disabled` | `boolean` | `false` | 禁用交互 |

## Events / Expose / Slots

- `@confirm` / `@error(err)`
- `Expose`: `{ state, reset }`
- `#icon`：自定义滑块内箭头图标

## 无障碍（Accessibility）

- 轨道使用 `role="slider"` 语义并实时同步 `aria-valuenow`、`aria-valuetext` 与 `aria-busy`。
- 支持键盘方向键与 `End` / `Enter` 快捷完成确认，兼顾非拖拽设备用户。
