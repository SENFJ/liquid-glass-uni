# GlassPopover 气泡浮层

由光学形态变形（`morph`）驱动的气泡卡片。既支持 `title` / `description` 一行快捷用法，也支持通过默认插槽自由拼装子组件。

## 在线演示

<PopoverDemo />

## 基础用法

```vue
<template>
  <!-- 方式一：快捷 Props -->
  <GlassPopover label="查看说明" title="光学浮层" description="支持平滑形态变形展开。" />

  <!-- 方式二：插槽自由组合 -->
  <GlassPopover label="自定义气泡">
    <GlassPopoverTitle text="自定义内容" />
    <GlassPopoverDescription text="可嵌入表单、操作按钮等任意内容。" />
    <GlassPopoverClose size="sm" variant="solid" label="知道了" />
  </GlassPopover>
</template>

<script setup lang="ts">
import {
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverDescription,
  GlassPopoverTitle,
} from 'liquid-glass-uni'
</script>
```

## Props & Expose

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 触发按钮文案 |
| `title` / `description` | `string` | — | 快捷标题与说明文案（无默认插槽时生效） |
| `showClose` | `boolean` | `true` | 快捷模式下是否显示关闭按钮 |
| `side` | `'top' \| 'bottom'` | `'bottom'` | 首选弹出方向（空间不足自动翻转） |
| `align` | `'start' \| 'center' \| 'end'` | `'center'` | 水平对齐方式 |
| `width` | `number` | `252` | 气泡宽度（px） |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开/回缩动画节奏 |

- **Expose**: `{ open, close }`
