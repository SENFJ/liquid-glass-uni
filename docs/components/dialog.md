# GlassDialog 对话框

高磨砂折射玻璃对话框，支持普通模态（`modal`）与强制确认（`alert`）两种模式，内置 H5 焦点陷阱、Esc 关闭以及 Android 物理返回键退栈。

## 在线演示

<DialogDemo />

## 基础用法

```vue
<template>
  <GlassDialog
    title="确认发布？"
    description="此操作将触发多端构建。"
    trigger-label="打开弹窗"
    @confirm="onConfirm"
    @cancel="onCancel"
  />
</template>

<script setup lang="ts">
import { GlassDialog } from 'liquid-glass-uni'

const onConfirm = () => console.log('confirm')
const onCancel = () => console.log('cancel')
</script>
```

## Props / Events / Expose

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultOpen` | `boolean` | `false` | 控制显示状态（支持 `v-model`） |
| `title` / `description` | `string` | — | 标题与正文说明 |
| `triggerLabel` | `string` | — | 快捷内置触发按钮文案 |
| `variant` / `alert` | `'modal' \| 'alert'` / `boolean` | `'modal'` / `false` | `alert` 模式下点击遮罩不关闭 |
| `destructive` | `boolean` | `false` | 将默认确认按钮设为红色危险态（`GlassDialogClose` 亦支持 `variant="destructive"`） |
| `confirmLabel` / `cancelLabel` | `string` | i18n（`确定` / `取消`） | 按钮文案 |
| `dim` / `tint` / `blur` | `number` | `0.22` / `0.83` / `12` | 遮罩暗度与玻璃表面参数 |

- **Events**: `@update:modelValue`, `@confirm`, `@cancel`
- **Expose**: `{ open, close }`
- **组合子组件**：`GlassDialogTrigger`、`GlassDialogContent`、`GlassDialogIcon`、`GlassDialogTitle`、`GlassDialogDescription`、`GlassDialogFooter`、`GlassDialogClose`
