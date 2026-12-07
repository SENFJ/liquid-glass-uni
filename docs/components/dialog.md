# GlassDialog 对话框

高磨砂折射玻璃对话框，支持普通模态（`modal`）与强制确认（`alert`）两种模式，内置 H5 焦点陷阱、Esc 关闭以及 Android 物理返回键退栈。

## 在线演示

<DialogDemo />

<UseWhen
  :use="[
    '必须打断当前流程并获得用户确认的重要决策或表单弹窗。',
    '使用 variant=&quot;alert&quot; + destructive 锁定遮罩，防止误关关键危险提示。',
  ]"
  :avoid="[
    '附着在某个按钮旁的轻量说明或快捷操作：请使用 GlassPopover。',
    '操作完成后的非阻塞结果通知：请使用 GlassToast。',
  ]"
/>

## 强制确认 Alert 与自定义表单插槽

<DialogVariantsDemo />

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

## Props / Events / Slots / Expose

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultOpen` | `boolean` | `false` | 控制显示状态（支持 `v-model`） |
| `title` / `description` | `string` | — | 快捷标题与正文说明 |
| `triggerLabel` | `string` | — | 快捷内置触发按钮文案 |
| `variant` / `alert` | `'modal' \| 'alert'` / `boolean` | `'modal'` / `false` | `alert` 模式下点击遮罩与按 Esc 不会关闭 |
| `modal` | `boolean` | `true` | 是否启用模态焦点陷阱与遮罩层 |
| `inline` | `boolean` | `false` | 是否直接内联渲染在父容器内（不挂载到全屏视口） |
| `destructive` | `boolean` | `false` | 将默认确认按钮设为红色危险态（`GlassDialogClose` 亦支持 `variant="destructive"`） |
| `confirmLabel` / `cancelLabel` | `string` | i18n（`确定` / `取消`） | 默认按钮文案 |
| `dim` / `tint` / `blur` | `number` | `0.3` / `0.6` / `10.25` | 遮罩暗度与玻璃表面磨砂参数 |
| `optics` | `GlassOptics` | 浮层预设 | 自定义光学折射与暗色描边覆盖 |

- **Events**: `@update:modelValue(open: boolean)`、`@confirm`、`@cancel`
- **Slots**: `#trigger`、`#content`、`#icon`、`#default`、`#footer`
- **Expose**: `{ open, close }`

## 组合子组件

| 子组件 | Props | Slots | 说明 |
| --- | --- | --- | --- |
| `GlassDialogTrigger` | `label?` (`string`), `disabled?`, `material?` (`'clear' \| 'tinted'`), `size?` (`'sm' \| 'md' \| 'lg' \| 'xl'`), `icon?` (`IconName`), `iconPosition?` (`'start' \| 'end'`), `tint?`, `pull?` | `#default` | 内置玻璃触发按钮，点击自动打开对话框 |
| `GlassDialogContent` | — | `#default` | 对话框内容容器 |
| `GlassDialogIcon` | `name?` (`IconName`), `size?` (`number`, 默认 `24`) | `#default` | 顶部玻璃徽章图标 |
| `GlassDialogTitle` | `text?` (`string`) | `#default` | 对话框标题（自动绑定 `aria-labelledby`） |
| `GlassDialogDescription` | `text?` (`string`) | `#default` | 对话框正文描述（自动绑定 `aria-describedby`） |
| `GlassDialogFooter` | `stack?` (`boolean \| null`, 默认自动按按钮数量判断) | `#default` | 底部操作区，3 个及以上按钮或 `stack=true` 时自动纵向堆叠 |
| `GlassDialogClose` | `label?` (`string`), `variant?` (`'quiet' \| 'solid' \| 'destructive'`, 默认 `'quiet'`), `action?` (`'confirm' \| 'cancel' \| (() => unknown)`, 默认 `'cancel'`), `onAction?` (`() => unknown`), `disabled?` (`boolean`) | `#default` | 操作/关闭按钮；传入异步函数时在 Promise 结束前保持弹窗开启 |

## 无障碍（Accessibility）

- 打开时自动锁定背景滚动、将焦点移入弹窗并建立 `Tab` 焦点陷阱；关闭后精准还原至触发按钮。
- 面板自动绑定 `role="dialog"` / `role="alertdialog"`、`aria-labelledby` 与 `aria-describedby`。
- `modal` 模式支持按 `Esc` 或点击遮罩关闭；Android App 端接入 `useGlassAndroidBack()` 自动响应硬件返回键。
