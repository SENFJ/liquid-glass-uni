# Dialog / Popover / DropdownMenu / Menu 浮层体系

基于统一的光学变形浮层底座（`GlassPopup` / `createMorph`）构建，支持拉伸展开（`stretch`）与形态变形（`morph`），内置键盘导航、焦点管理与 Android 物理返回键关闭栈。

## 在线演示

<OverlaysDemo />

## 基础用法

```vue
<template>
  <!-- 对话框 -->
  <GlassDialog
    title="确认删除？"
    description="此操作不可恢复。"
    variant="alert"
    trigger-label="删除"
    @confirm="onDelete"
  />

  <!-- 气泡提示 -->
  <GlassPopover label="查看详情">
    <GlassPopoverTitle text="折射原理" />
    <GlassPopoverDescription text="玻璃表面通过共享 WebGL2 着色器计算法线折射与菲涅尔边缘高光。" />
    <GlassPopoverClose size="sm" />
  </GlassPopover>

  <!-- 下拉菜单 -->
  <GlassDropdownMenu label="操作" :items="items" @select="onSelect" />
</template>

<script setup lang="ts">
import {
  GlassDialog,
  GlassDropdownMenu,
  GlassPopover,
  GlassPopoverClose,
  GlassPopoverDescription,
  GlassPopoverTitle,
  type GlassMenuEntry,
} from 'liquid-glass-uni'

const items: GlassMenuEntry[] = [
  { value: 'edit', label: '编辑', icon: 'sparkle', shortcut: '⌘E' },
  { value: 'sep', separator: true },
  { value: 'del', label: '删除', destructive: true },
]
const onDelete = () => {}
const onSelect = (item: GlassMenuEntry) => console.log(item.value)
</script>
```

## 常用浮层 Props 速查

- **GlassDialog**：`modelValue`、`title`、`description`、`triggerLabel`、`variant`（`'modal' | 'alert'`）、`confirmLabel`、`cancelLabel`、`dim`、`tint`、`blur`；事件 `@confirm` / `@cancel`
- **GlassPopover**：`label`*、`modelValue`、`align`、`width`、`from`、`over`、`side`、`tempo`（`'default' | 'quick'`，默认跟随全局 `setGlassTempo`）
- **GlassDropdownMenu / GlassMenu**：`label`*、`items`、`modelValue`、`align`、`width`、`from`、`over`、`tempo`（`'default' | 'quick'`，默认跟随全局 `setGlassTempo`）；事件 `@select`

## 组合式子组件（Composable Parts）

除数组快捷用法外，所有浮层组件同样导出完整的命名子组件以支持完全自定义布局：

- **Dialog**：`GlassDialogTrigger`、`GlassDialogContent`、`GlassDialogIcon`、`GlassDialogTitle`、`GlassDialogDescription`、`GlassDialogFooter`、`GlassDialogClose`
- **Popover**：`GlassPopoverTrigger`、`GlassPopoverContent`、`GlassPopoverTitle`、`GlassPopoverDescription`、`GlassPopoverClose`
- **Menu / DropdownMenu**：`GlassMenu`、`GlassMenuGroup`、`GlassMenuLabel`、`GlassMenuItem`、`GlassMenuCheckboxItem`、`GlassMenuRadioGroup`、`GlassMenuRadioItem`、`GlassMenuSub`、`GlassMenuSubTrigger`、`GlassMenuSubContent`、`GlassMenuSeparator`、`GlassMenuShortcut`
