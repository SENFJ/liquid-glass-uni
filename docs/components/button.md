# GlassButton 按钮（Press）

透明或着色液态玻璃按钮。按压时玻璃主体轻度膨胀并沿手指/指针方向产生弹性牵引，边缘实时折射背后的线条与色彩。

## 在线演示（透明玻璃折射网格）

透明玻璃（`tint: 0`）直接弯曲背后的精密参考网格，点击「播放」同时可体验 `GlassSwap` 逐字模糊切换；下方滑块支持实时调试材质、尺寸、透明度、方形圆角与拖拽牵引：

<ButtonDemo />

## 全属性并排对比

按 `material`、`tint`（`0 → 1` 五档覆盖橙色底盘）、`size`、`icon` 与 `pull` 逐行展示；同一行按钮间隔 10px，按住并拖向相邻按钮即可体验液态融合效果：

<ButtonPropsDemo />

## 深色彩色遮罩场景

透明玻璃会自动感知背后底色亮度（`data-glass-tone="dark"`），在深色视觉海报与彩色光斑之上自动切换为高对比白色文字与图标：

<ButtonScrimDemo />

## 自定义方形圆角

通过 `:radius="16"` 可将默认胶囊按钮变为方形圆角按钮；玻璃透镜、边缘高光、弯曲折射与阴影都会沿着直边与圆角自然贴合：

<ButtonCornersDemo />

## 按住拖动与液滴融合（`pull`）

按住按钮向外拖拽时，玻璃主体会像凝胶一样沿拖拽方向拉长、垂直方向收窄，松手后通过弹簧物理回弹；当两个按钮边缘距离小于 6px 时还会出现液滴桥接融合：

<ButtonPullDemo />

## 基础用法

::: code-group
```vue [uni-app]
<template>
  <GlassButton label="透明玻璃" @click="onTap" />
  <GlassButton label="着色玻璃" material="tinted" color="#2563eb" size="lg" />
  <GlassButton label="方形圆角" :radius="16" size="xl" :tint="0.3" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni'
const onTap = () => console.log('clicked')
</script>
```
```vue [Vue 3 Web]
<template>
  <GlassButton label="透明玻璃" @click="onTap" />
  <GlassButton label="着色玻璃" material="tinted" color="#2563eb" size="lg" />
  <GlassButton label="方形圆角" :radius="16" size="xl" :tint="0.3" />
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
| `radius` | `number` | 胶囊全圆角 | 自定义圆角半径（px，如 `16` 实现方形圆角） |
| `round` | `boolean` | `false` | 圆形等宽按钮（适合纯图标按钮） |
| `swap` / `tempo` | `boolean` / `'default' \| 'quick'` | `true` / 全局节奏 | `label` 变更时启用 `GlassSwap` 逐字模糊过渡与动画节奏 |
| `pull` | `boolean` | `true` | 按住拖动时是否跟随指针弹性牵引并支持液滴融合 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `pressed` | `boolean` | — | 无障碍 `aria-pressed` 状态 |
| `formType` | `'submit' \| 'reset'` | — | 表单提交/重置类型 |

## Events & Slots

- `@click(event)`：非禁用状态下触发
- `#start` / `#default` / `#end`：自定义前置图标、内容与后置图标
