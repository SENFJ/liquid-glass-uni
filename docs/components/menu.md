# GlassMenu 生长式菜单

与 `GlassDropdownMenu`（拉伸/变形展开）不同，`GlassMenu` 使用 **`opening="grow"`** 动效——触发按钮本身的玻璃材质会直接向下“倾倒生长”为完整菜单面板，并在关闭时回缩进原按钮。

内置完整菜单原语：多级嵌套子菜单（`GlassMenuSub`）、复选菜单项（`GlassMenuCheckboxItem`）、单选菜单组（`GlassMenuRadioGroup`）、分组标题（`GlassMenuGroup` / `GlassMenuLabel`）、快捷键提示（`GlassMenuShortcut`）与危险操作项（`destructive`）。

## 在线演示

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

## Props & 子组件清单

| 组件 | 关键 Props / 说明 |
| --- | --- |
| `GlassMenu` | `label`*、`items`（快捷数组）、`modelValue`、`align`、`width`（`235`）、`tempo`、`disabled`；事件 `@select` / `@check` |
| `GlassMenuItem` | `value`*、`label`、`description`、`icon`、`shortcut`、`destructive`、`disabled` |
| `GlassMenuCheckboxItem` | `value`*、`label`*、`modelValue`（`v-model`）、`defaultChecked`、`disabled` |
| `GlassMenuRadioGroup` / `GlassMenuRadioItem` | `modelValue`（`v-model`）、`value`*、`label`* |
| `GlassMenuSub` / `SubTrigger` / `SubContent` | 支持鼠标悬浮与方向键展开多级侧边子菜单，自动计算屏幕边缘避让 |
| `GlassMenuGroup` / `Label` / `Separator` / `Shortcut` | 语义化分组、分割线与快捷键展示 |
