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

## Props / Events / Slots

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 触发按钮文案 |
| `items` | `GlassMenuEntry[]` | `[]` | 快捷菜单数组（留空时可直接使用默认插槽组合） |
| `modelValue` / `defaultOpen` | `boolean` | `false` | 展开状态（受控 `v-model` / 非受控默认值） |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | 水平对齐方式 |
| `from` | `'top' \| 'bottom'` | `'top'` | 动效起始边 |
| `over` | `'center' \| 'edge'` | — | 传入后由 `stretch` 拉伸切换为 `morph` 形态变形展开 |
| `width` | `number` | `218` | 菜单面板宽度（px） |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开/关闭动画节奏 |
| `disabled` | `boolean` | `false` | 禁用状态 |

- **Events**: `@update:modelValue(open: boolean)`、`@select(item: GlassMenuEntry)`
- **Slots**: `#default`（自定义菜单项组合）、`#trigger`、`#anchor`、`#surface`

## `GlassMenuEntry` 数据项 & 别名子组件

| 字段 / 子组件 | 类型 / 说明 |
| --- | --- |
| `value` / `label?` / `description?` | 条目唯一值、主文案与辅助描述 |
| `type?` | `'item' \| 'checkbox' \| 'radio' \| 'separator' \| 'label'` |
| `icon?` / `shortcut?` | 内置 `IconName` 图标与右侧快捷键提示 |
| `separator?` / `destructive?` / `disabled?` | 分割线、危险红字态与禁用态 |
| `checked?` / `group?` / `children?` | 复选状态、单选分组键与多级子菜单项数组 |
| 专属别名子组件 | `GlassDropdownMenuTrigger`、`GlassDropdownMenuContent`、`GlassDropdownMenuItem`、`GlassDropdownMenuSeparator`（并与 [GlassMenu 完整子组件表](/components/menu#组合子组件清单) 互通） |
