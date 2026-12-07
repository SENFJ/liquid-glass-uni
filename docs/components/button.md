# GlassButton 按钮（Press）

透明或着色液态玻璃按钮。按压时玻璃主体轻度膨胀并沿手指/指针方向产生弹性牵引，边缘实时反射周围环境色彩。

## 在线演示

<ButtonDemo />

## 基础用法

::: code-group
```vue [uni-app]
<template>
  <GlassButton label="透明玻璃" @click="onTap" />
  <GlassButton label="着色玻璃" material="tinted" color="#2563eb" size="lg" />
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
| `tint` | `number` | `0.6` | 材质覆盖强度（`0–1`） |
| `color` | `string` | — | 着色玻璃主色调（如 `#2563eb`） |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 尺寸（对应 32 / 40 / 48 / 56px 高度） |
| `icon` / `iconPosition` | `IconName` / `'start' \| 'end'` | — / `'end'` | 内置图标与位置 |
| `radius` | `number` | 胶囊全圆角 | 自定义圆角半径（px，如 `12` 实现方形圆角） |
| `swap` / `tempo` | `boolean` / `'default' \| 'quick'` | `true` / 全局节奏 | `label` 变更时启用 `GlassSwap` 逐字模糊过渡与动画节奏 |
| `pull` | `boolean` | `true` | 按住拖动时是否跟随指针轻微牵引 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `pressed` | `boolean` | — | 无障碍 `aria-pressed` 状态 |
| `formType` | `'submit' \| 'reset'` | — | 表单提交/重置类型 |

## Events & Slots

- `@click(event)`：非禁用状态下触发
- `#start` / `#default` / `#end`：自定义前置图标、内容与后置图标
