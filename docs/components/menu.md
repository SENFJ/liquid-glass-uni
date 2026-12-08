# GlassMenu 生长式菜单

与 `GlassDropdownMenu`（拉伸/变形展开）不同，`GlassMenu` 使用 **`opening="grow"`** 动效——触发按钮本身的玻璃材质会直接向下“倾倒生长”为完整菜单面板，并在关闭时回缩进原按钮。

内置完整菜单原语：多级嵌套子菜单（`GlassMenuSub`）、复选菜单项（`GlassMenuCheckboxItem`）、单选菜单组（`GlassMenuRadioGroup`）、分组标题（`GlassMenuGroup` / `GlassMenuLabel`）、快捷键提示（`GlassMenuShortcut`）与危险操作项（`destructive`）。

## 在线演示

点击正中的纯图标圆形玻璃按钮（`round` + `icon="ellipsis"`），按钮本身的液态玻璃会直接向下生长为居中菜单，并支持多级子菜单与危险操作项：

<MenuBasicDemo />

## 复选、单选组与画布联动

<MenuDemo />

## 组合式用法

```vue
<template>
  <GlassMenu label="文档菜单" align="center">
    <GlassMenuGroup>
      <GlassMenuLabel text="视图显示" />
      <GlassMenuCheckboxItem v-model="showGrid" value="grid" label="显示网格线" />
    </GlassMenuGroup>
    <GlassMenuSeparator />
    <GlassMenuRadioGroup v-model="quality" label="渲染质量">
      <GlassMenuRadioItem value="high" label="高精 WebGL2" />
      <GlassMenuRadioItem value="eco" label="节能模式" />
    </GlassMenuRadioGroup>
    <GlassMenuSeparator />
    <GlassMenuSub>
      <GlassMenuSubTrigger label="移动到" />
      <GlassMenuSubContent label="移动到">
        <GlassMenuItem value="fav" label="收藏夹" />
        <GlassMenuItem value="archive" label="归档" />
      </GlassMenuSubContent>
    </GlassMenuSub>
    <GlassMenuSeparator />
    <GlassMenuItem value="delete" label="删除文件" destructive shortcut="⌘⌫" />
  </GlassMenu>
</template>
```

## GlassMenu Props / Events / Slots

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 触发按钮文案与无障碍名称 |
| `icon` | `IconName` | — | 触发按钮内置矢量图标（搭配 `round` 即可实现纯圆图标触发） |
| `round` | `boolean` | `false` | 渲染为 `48px × 48px` 纯图标圆形触发按钮（自动隐藏下箭头） |
| `chevron` | `boolean` | `true` | 是否在触发按钮右侧显示下箭头图标 |
| `items` | `GlassMenuEntry[]` | `[]` | 快捷菜单数组（留空则使用默认插槽组合） |
| `modelValue` / `defaultOpen` | `boolean` | `false` | 展开状态（受控 `v-model` / 非受控默认值） |
| `align` | `'start' \| 'center' \| 'end'` | `'start'` | 水平对齐方式 |
| `width` | `number` | `235` | 菜单面板宽度（px） |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 生长与回缩动画节奏 |
| `disabled` | `boolean` | `false` | 禁用状态 |

- **Events**: `@update:modelValue(open: boolean)`、`@select(item: GlassMenuEntry)`、`@check(value: string, checked: boolean)`
- **Slots**: `#default`、`#trigger`、`#anchor`、`#surface`

## 组合子组件清单

| 子组件 | Props / 默认值 | Events / Slots | 说明 |
| --- | --- | --- | --- |
| `GlassMenuTrigger` / `GlassMenuContent` | `label?`（`GlassPopupTrigger` / `GlassPopupContent` 别名） | `#default` | 菜单触发按钮与生长面板 |
| `GlassMenuItem` | `value`* (`string`), `label?`, `description?`, `icon?` (`IconName`), `shortcut?`, `destructive?`, `checked?`, `disabled?`, `role?` (`'menuitem' \| 'menuitemcheckbox' \| 'menuitemradio' \| 'option'`) | `@select(value)`；`#default`、`#end` | 通用菜单操作项 |
| `GlassMenuCheckboxItem` | `value`* (`string`), `label`* (`string`), `modelValue?` (`boolean`), `defaultChecked?` (`boolean`), `disabled?` | `@update:modelValue(checked)`；`#default` | 多选勾选菜单项 |
| `GlassMenuRadioGroup` | `modelValue?` (`string`), `defaultValue?` (`''`), `label?`, `name?` | `@update:modelValue(value)`；`#default` | 单选菜单分组容器 |
| `GlassMenuRadioItem` | `value`* (`string`), `label`* (`string`), `disabled?` | `#default` | 单选菜单项 |
| `GlassMenuSub` | `modelValue?` (`boolean`), `defaultOpen?`, `disabled?` | `@update:modelValue(open)`；`#default` | 多级嵌套子菜单根容器 |
| `GlassMenuSubTrigger` | `label`* (`string`), `icon?` (`IconName`), `disabled?` | `#default` | 子菜单触发项（悬停或方向键展开） |
| `GlassMenuSubContent` | `label?`, `width?` (`216`), `sideOffset?` (`14`), `alignOffset?` (`-6`) | `#default` | 侧边玻璃子菜单面板（自动屏幕边缘避让） |
| `GlassMenuGroup` / `GlassMenuLabel` | `text?` (`string`) | `#default` | 语义化分组与分组小标题 |
| `GlassMenuSeparator` | — | — | 分割线 |
| `GlassMenuShortcut` | `text?` (`string`) | `#default` | 右侧快捷键提示文字 |
