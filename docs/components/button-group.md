# GlassButtonGroup 按钮组（Share）

将一组关联操作合并进同一块共享的液态玻璃中：所有按钮共享同一枚透镜，指向其中任意一项整块玻璃便轻盈膨胀，按住拖动还可产生弹性牵引（`pull`）。

## 在线演示

<ButtonGroupDemo />

<UseWhen
  :use="[
    '针对同一对象的 2–5 个关联操作：消息工具栏、地图缩放控件、带下拉选项的分离按钮。',
    '主操作与辅助选项并列展示，中间通过分割线（GlassButtonGroupSeparator）轻柔分隔。',
  ]"
  :avoid="[
    '需要始终保留一项选中态的互斥选项切换：请使用 GlassTabs。',
    '孤立的单一主操作按钮：请直接使用 GlassButton。',
    '彼此毫无关联的动作：同一块玻璃意味着它们在语义上属于同一组。',
  ]"
/>

## 基础用法

`GlassButtonGroup` 本身承载液态玻璃，内部子项（`GlassButtonGroupItem`）是不自带玻璃的普通按钮；请勿在按钮组内嵌套 `GlassButton`。默认 `material="tinted"` 无论在浅色或深色页面上都呈纯净瓷白色，传入 `color` 可着色，传入 `material="clear"` 则实时折射背景画面。

```vue
<template>
  <GlassButtonGroup label="消息操作">
    <GlassButtonGroupItem label="归档" @click="archive" />
    <GlassButtonGroupItem label="举报" @click="report" />
    <GlassButtonGroupSeparator />
    <GlassButtonGroupItem icon="ellipsis" label="更多" icon-only @click="openMore" />
  </GlassButtonGroup>
</template>
```

## 嵌套分组（Together and apart）

将多个 `GlassButtonGroup` 嵌套在同一个外层 `GlassButtonGroup` 内：外层容器不绘制玻璃，仅负责以 `8px` 间距排布并共享统一的 `toolbar` 键盘导航；单子项的内层分组即成为一颗独立悬浮的圆胶囊按钮。

```vue
<template>
  <GlassButtonGroup label="消息操作">
    <GlassButtonGroup color="#171717">
      <GlassButtonGroupItem icon="arrow-left" reveal="返回" @click="back" />
    </GlassButtonGroup>
    <GlassButtonGroup>
      <GlassButtonGroupItem icon="archive" label="归档" />
      <GlassButtonGroupItem icon="flag" label="举报" />
    </GlassButtonGroup>
  </GlassButtonGroup>
</template>
```

## 图标悬停展开文案（Reveal 与 `--glass-open`）

为纯图标项传入 `reveal="返回"` 后，默认呈正方形圆角胶囊；当指针悬停或键盘聚焦时，文案以 `320ms cubic-bezier(0.4, 0, 0.6, 1)` 在图标右侧平滑滑出，相邻玻璃组也会由 `followGlass` 实时同步追踪位移动画；在触屏抬起后文案还会停留 `1200ms` 便于阅读。

在元素或响应式断点（如 `@container (min-width: 440px)`）上设置 `--glass-open: 1`（或传入 `:open="true"`）即可让文案在宽屏下常驻展开、窄屏下自动折叠为悬停展开图标。上方演示中的「归档」与「举报」正是采用该方式。

## 与菜单结合（With a menu）

将一组按钮放入 `<GlassMenu>` 或 `<GlassDropdownMenu>` 的 `#anchor` 插槽中，并在触发项上标记 `popup-trigger`：点击时该按钮组自身的玻璃体将直接向下生长为菜单面板，关闭时再沿原路收回。上方演示最右侧的 `•••` 按钮即为此模式。

```vue
<template>
  <GlassMenu align="end" label="更多操作" :items="moreItems" @select="onSelect">
    <template #anchor>
      <GlassButtonGroup>
        <GlassButtonGroupItem icon="ellipsis" label="更多" icon-only popup-trigger />
      </GlassButtonGroup>
    </template>
  </GlassMenu>
</template>
```

## 着色、分离按钮、静态文本与尺寸

通过 `color` 为整块玻璃着色，使用 `GlassButtonGroupSeparator` 构建分离式主操作 + 下拉选项按钮，或通过 `GlassButtonGroupText` 放置分支名、计数、单位等只读标签：

<ButtonGroupVariantsDemo />

## 纵向排布（Vertical）

设置 `orientation="vertical"` 后子项纵向堆叠，分割线自动旋转为水平细线，外框圆角自动切换为与内部按钮同心的 `16px / 20px / 24px`，并自动收紧纵向阴影深度：

<ButtonGroupVerticalDemo />

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 无障碍 `toolbar` / `group` 标签（`aria-label`） |
| `items` | `Array<{ value: string; label: string; icon?: IconName; reveal?: boolean \| string; disabled?: boolean }>` | `[]` | 数组快捷配置（留空则使用默认插槽组合，支持嵌套 `GlassButtonGroup`） |
| `modelValue` / `defaultValue` | `string` | `''` | 可选的受控/非受控选中值（传入 `v-model` 时自动启用选中高亮） |
| `selectable` | `boolean` | 传入 `modelValue` 时为 `true`，否则 `false` | 是否保留点击后的选中态高亮 |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向（水平胶囊 / 纵向同心圆角） |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 水平总高分别为 `32px / 40px / 48px`，内部子项自动跟随 |
| `material` | `'tinted' \| 'clear'` | `'tinted'` | `tinted` 默认瓷白（或跟随 `color`）；`clear` 实时折射背景 |
| `tint` / `color` | `number` / `string` | — | `clear` 遮罩强度，或 `tinted` 自定义主色（自动根据明度切换深浅文字） |
| `pull` | `boolean` | `true` | 按住拖拽时的弹性凝胶牵引效果 |
| `iconOnly` | `boolean` | `false` | 数组模式下是否仅展示图标 |
| `disabled` | `boolean` | `false` | 禁用整组按钮（仍保留键盘方向键可达性） |
| `loop` | `boolean` | `true` | 键盘方向键切换焦点时是否首尾循环（设在最外层组上） |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 动画与标签切换节奏 |

- **Events**: `@update:modelValue(value: string)`、`@action(value: string)`
- **Slots**: `#default`（放入子组件、嵌套 `GlassButtonGroup` 或包裹 `GlassMenu`）

## 组合子组件

| 子组件 | Props | Events / Slots | 说明 |
| --- | --- | --- | --- |
| `GlassButtonGroupItem` | `label?` (`string`), `icon?` (`IconName`), `iconOnly?` (`boolean`), `reveal?` (`boolean \| string`), `open?` (`boolean`), `popupTrigger?` (`boolean`), `selected?` (`boolean`), `tabindex?` (`number`, 默认 `0`), `disabled?` (`boolean`) | `@click`、`@focus`；`#default` | 单个按钮项；`reveal` 启用悬停/聚焦展开文案，`popupTrigger` 绑定外层菜单触发 |
| `GlassButtonGroupSeparator` | `vertical?` (`boolean \| null`, 默认自动跟随父组方向) | — | 按钮组内部分割细线 |
| `GlassButtonGroupText` | `text?` (`string`), `icon?` (`IconName`) | `#default` | 按钮组内只读标签或静态信息段（如分支名、单位） |

## 无障碍（Accessibility）

- 最外层容器提供 `role="toolbar"`，嵌套子组提供 `role="group"`；Tab 仅停驻一次，方向键（横向 `←/→`、纵向 `↑/↓`）与 `Home`/`End` 在全部子项间循环移动焦点。
- 禁用项通过 `aria-disabled="true"` 保持方向键与读屏可达性，且阻断点击与回车/空格触发。
- 纯图标项自动以 `label` 或 `reveal` 填充 `aria-label`；分割线带 `role="separator"` 与自适应 `aria-orientation`。
