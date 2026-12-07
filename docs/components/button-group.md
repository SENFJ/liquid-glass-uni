# GlassButtonGroup 按钮组（Share）

将一组关联操作合并进同一块共享的玻璃胶囊容器，支持水平/垂直排列、纯图标模式、可选中态及组合式子组件（`GlassButtonGroupItem`、`GlassButtonGroupSeparator`、`GlassButtonGroupText`）。

## 在线演示

<ButtonGroupDemo />

<UseWhen
  :use="[
    '一组关系紧密的编辑工具或视图切换操作，共享同一块连续玻璃胶囊减少视觉碎裂。',
    '需要横向/纵向工具栏，或悬停平滑展开图标说明文案（reveal）的场景。',
  ]"
  :avoid="[
    '需要连续光学透镜滑行追踪选中项的分段导航：请使用 GlassTabs。',
    '孤立的单一主操作按钮：请直接使用 GlassButton。',
  ]"
/>

## 分离工具栏（Split）与纵向排布（Vertical）

<ButtonGroupVariantsDemo />

## 数组快捷用法

```vue
<template>
  <GlassButtonGroup v-model="mode" :items="items" label="工具栏" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassButtonGroup } from 'liquid-glass-uni'

const mode = ref('sun')
const items = [
  { value: 'sun', label: '浅色', icon: 'sun' as const },
  { value: 'moon', label: '深色', icon: 'moon' as const },
  { value: 'settings', label: '设置', icon: 'settings' as const },
]
</script>
```

## 组合式用法（支持嵌套分组与悬停展开文案）

```vue
<template>
  <GlassButtonGroup label="编辑工具栏">
    <GlassButtonGroup aria-label="视图切换" material="clear">
      <GlassButtonGroupItem icon="sun" label="浅色" reveal :selected="mode === 'sun'" @click="mode = 'sun'" />
      <GlassButtonGroupSeparator />
      <GlassButtonGroupItem icon="moon" label="深色" reveal :selected="mode === 'moon'" @click="mode = 'moon'" />
    </GlassButtonGroup>
    <GlassButtonGroup aria-label="状态">
      <GlassButtonGroupText text="WebGL2" />
    </GlassButtonGroup>
  </GlassButtonGroup>
</template>
```

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 无障碍 `toolbar` / `group` 标签（`aria-label`） |
| `items` | `Array<{ value: string; label: string; icon?: IconName; reveal?: boolean \| string; disabled?: boolean }>` | `[]` | 快捷配置数组（留空则使用默认插槽组合，亦支持嵌套 `GlassButtonGroup`） |
| `modelValue` / `defaultValue` | `string` | `''` | 当前选中项（支持 `v-model` 受控与非受控默认值） |
| `selectable` | `boolean` | `true` | 是否保持选中状态 |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向（纵向自动收紧阴影深度） |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 按钮组高度与字号规格 |
| `material` | `'tinted' \| 'clear'` | `'tinted'` | 共享胶囊的玻璃材质 |
| `tint` / `color` | `number` / `string` | — | 着色强度与自定义主色（`tinted` 默认瓷白并自动适配深浅色文字） |
| `iconOnly` | `boolean` | `false` | 仅展示图标 |
| `disabled` | `boolean` | `false` | 整体禁用状态 |
| `loop` | `boolean` | `true` | 键盘方向键切换焦点时是否首尾循环 |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 悬停展开与交互过渡节奏 |

- **Events**: `@update:modelValue(value: string)`、`@action(value: string)`
- **Slots**: `#default`（放入子组件或嵌套 `GlassButtonGroup`）

## 组合子组件

| 子组件 | Props | Events / Slots | 说明 |
| --- | --- | --- | --- |
| `GlassButtonGroupItem` | `label?` (`string`), `icon?` (`IconName`), `iconOnly?` (`boolean`), `reveal?` (`boolean \| string`), `selected?` (`boolean`), `tabindex?` (`number`, 默认 `0`), `disabled?` (`boolean`) | `@click`、`@focus`；`#default` | 单个按钮项；传入 `reveal` 时悬停/聚焦平滑展开图标旁文案 |
| `GlassButtonGroupSeparator` | `vertical?` (`boolean \| null`, 默认自动跟随父组方向) | — | 按钮组内部分割线 |
| `GlassButtonGroupText` | `text?` (`string`) | `#default` | 按钮组内只读标签或静态信息段 |

## 无障碍（Accessibility）

- 顶层容器自动提供 `role="toolbar"`，嵌套子组提供 `role="group"`，支持方向键在项间循环移动焦点（`loop`）。
- 仅图标模式（`iconOnly`）会自动将 `label` 写入 `aria-label` 与悬浮提示。
