# GlassButton 按钮（Press）

透明或着色液态玻璃按钮。按压时玻璃主体轻度膨胀并沿手指/指针方向产生弹性牵引，边缘实时折射背后的几何线条与环境色彩。

## 光学同心波纹折射场

将默认 `tint: 0.8` 的透明玻璃置于同心圆环与十字光轴上方，可清晰观察圆弧边缘对直线的弯曲折射；点击「播放 / 暂停」同步体验 `GlassSwap` 逐字模糊切换，下方支持实时调参：

<ButtonDemo />

## 材质、透光光谱与图标矩阵

集中展示语义材质（含瓷白自动描边）、连续光谱彩带上的 `tint`（`0 → 1`）渐进覆盖、四档标准高度（`32 / 40 / 48 / 64px`）以及图文/圆形可切换图标按钮：

<ButtonPropsDemo />

## 暮色山脊深色海报场景

透明玻璃会自动检测背后画面的亮度并切入 `data-glass-tone="dark"`，在暮色山峦与暖橙霞光之上自动切换高对比白色文字与图标，并在玻璃边缘折射出暖色光晕：

<ButtonScrimDemo />

## 45° 斜纹光栅与自定义圆角

通过 `:radius` 可切换微方角、现代方角、柔方角或全胶囊形态；背后 45° 制图斜线穿过直边与圆角时的光学折移一目了然：

<ButtonCornersDemo />

## 二维靶场牵引与液滴融合（`pull`）

按住上排任意按钮在点阵靶场上向 360° 方向拖动，可感受凝胶般的弹性拉扯；将两个相邻按钮拉近至 6px 以内时还会产生液滴桥接融合，下方附带 `pull=false` 锁定对照：

<ButtonPullDemo />

## 基础用法

::: code-group
```vue [uni-app]
<template>
  <GlassButton label="纯透玻璃" @click="onTap" />
  <GlassButton label="品牌主色" material="tinted" color="#2563eb" size="lg" />
  <GlassButton label="创建应用" :radius="14" size="xl" :tint="0.25" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni'
const onTap = () => console.log('clicked')
</script>
```
```vue [Vue 3 Web]
<template>
  <GlassButton label="纯透玻璃" @click="onTap" />
  <GlassButton label="品牌主色" material="tinted" color="#2563eb" size="lg" />
  <GlassButton label="创建应用" :radius="14" size="xl" :tint="0.25" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni/web'
const onTap = () => console.log('clicked')
</script>
```
:::

## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 按钮文案及无障碍 `aria-label` |
| `material` | `'clear' \| 'tinted'` | `'clear'` | 玻璃材质：透明折射或着色玻璃 |
| `tint` | `number` | `0.6` | 透明玻璃覆盖强度（`0–1`） |
| `color` | `string` | — | 着色玻璃主色调（浅色如 `#ffffff` 自动匹配深色文字与描边） |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 尺寸（对应 32 / 40 / 48 / 64px 高度） |
| `icon` / `iconPosition` | `IconName` / `'start' \| 'end'` | — / `'end'` | 内置图标与位置（亦可通过 `#start`/`#end` 插槽传入任意 SVG） |
| `radius` | `number` | 胶囊全圆角 | 自定义圆角半径（px，如 `14` 实现现代方角） |
| `round` | `boolean` | `false` | 圆形等宽按钮（适合纯图标按钮） |
| `swap` / `tempo` | `boolean` / `'default' \| 'quick'` | `true` / 全局节奏 | `label` 变更时启用 `GlassSwap` 逐字模糊过渡与动画节奏 |
| `pull` | `boolean` | `true` | 按住拖动时是否跟随指针弹性牵引并支持液滴融合 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `pressed` | `boolean` | — | 无障碍 `aria-pressed` 状态 |
| `formType` | `'submit' \| 'reset'` | — | 表单提交/重置类型 |

## Events & Slots

- `@click(event)`：非禁用状态下触发
- `#start` / `#default` / `#end`：自定义前置图标、内容与后置图标
