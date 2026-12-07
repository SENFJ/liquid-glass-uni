# GlassDropdownMenu / GlassMenu 下拉菜单

支持 **拉伸（`stretch`）** 与 **形态变形（`morph`）** 两种液态展开模式，同时提供快捷 `items` 数组用法与完整组合式菜单体系（含多级子菜单、复选菜单项、单选分组与快捷键提示）。

## 在线演示

<DropdownMenuDemo />

## 基础用法

```vue
<template>
  <GlassDropdownMenu label="更多操作" :items="items" @select="onSelect" />
</template>

<script setup lang="ts">
import { GlassDropdownMenu, type GlassMenuEntry } from 'liquid-glass-uni'

const items: GlassMenuEntry[] = [
  { value: 'new', label: '新建页面', icon: 'plus', shortcut: '⌘N' },
  { value: 'sep', separator: true },
  { value: 'settings', label: '偏好设置', icon: 'settings', shortcut: '⌘,' },
]
const onSelect = (item: GlassMenuEntry) => console.log(item.value)
</script>
```

## Props & 组合子组件

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 触发按钮文案 |
| `items` | `GlassMenuEntry[]` | `[]` | 快捷菜单数组（支持 `separator`、`icon`、`shortcut`、`disabled`） |
| `modelValue` / `defaultOpen` | `boolean` | `false` | 展开状态 |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | 对齐方式 |
| `from` | `'top' \| 'bottom'` | `'top'` | 动效起始边 |
| `over` | `'center' \| 'edge'` | — | 传入后切换为 `morph` 形态变形展开 |
| `width` | `number` | `218` | 菜单面板宽度（px） |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开/关闭动画节奏 |

- **组合子组件**：`GlassMenu`、`GlassMenuGroup`、`GlassMenuLabel`、`GlassMenuItem`、`GlassMenuCheckboxItem`、`GlassMenuRadioGroup`、`GlassMenuRadioItem`、`GlassMenuSub`、`GlassMenuSubTrigger`、`GlassMenuSubContent`、`GlassMenuSeparator`、`GlassMenuShortcut`
