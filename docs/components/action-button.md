# GlassActionButton 动作按钮（Merge）

面向异步操作的液态玻璃按钮。静止时右侧悬浮一颗独立的液态箭头水滴；点击触发异步 Promise 后，水滴沿粘连桥平滑融回主体并展示加载态与完成对勾；若 Promise 抛出异常则自动切换至可重试状态。

## 在线演示

<ActionButtonDemo />

<UseWhen
  :use="[
    '需要原位反馈加载中、成功或失败重试的异步提交操作（如发布、保存、同步）。',
    '异步完成后需要连贯触发全屏水波转场（sweep）的场景。',
  ]"
  :avoid="[
    '普通同步点击或页面跳转链接：请直接使用 GlassButton。',
    '高危不可逆操作（如删除账户、大额支付）：请使用 GlassSlideToConfirm。',
  ]"
/>

## 联动全屏水波转场（`sweep`）

传入 `:sweep="{ change, from }"` 后，异步操作完成瞬间会自动从按钮位置掀起一道全屏光学水波，平滑翻转页面或视图状态：

<ActionButtonSweepDemo />

## 基础用法

```vue
<template>
  <GlassActionButton
    label="发布版本"
    :action="deploy"
    :reset-after="1800"
    :sweep="{ change: onDone, from: 'bottom' }"
    @success="onSuccess"
    @error="onError"
  />
</template>

<script setup lang="ts">
import { GlassActionButton } from 'liquid-glass-uni'

const deploy = () => new Promise((r) => setTimeout(r, 1000))
const onDone = () => console.log('scene updated')
const onSuccess = () => console.log('success')
const onError = (err: unknown) => console.error(err)
</script>
```

## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 空闲态按钮文案 |
| `action` | `() => unknown` | 必填 | 点击后执行的同步或异步函数（返回 Promise） |
| `sweep` | `{ change: () => unknown; from?: SweepFrom; look?: SweepLook }` | — | 动作完成后触发的全屏水波转场配置 |
| `pendingLabel` | `string` | i18n（`处理中`） | 异步进行中文案 |
| `successLabel` | `string` | i18n（`已完成`） | 成功态文案 |
| `errorLabel` | `string` | i18n（`重试`） | 失败态文案 |
| `resetAfter` | `number` | `0` | 完成后自动重置为空闲态的毫秒数（`0` 不自动重置） |
| `resetKey` | `unknown` | — | 值变化时主动重置按钮状态 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 按钮尺寸 |
| `material` | `'clear' \| 'tinted'` | `'clear'` | 玻璃材质 |
| `tint` | `number` | `0.6` | 着色强度 |
| `tempo` | `'default' \| 'quick'` | 跟随全局 `setGlassTempo` | 文案切换与动画节奏（单独覆盖全局设置） |
| `disabled` | `boolean` | `false` | 禁用状态 |

## Events / Expose / Slots

- `@success` / `@error(error)`
- `Expose`: `{ state, reset }`
- `#icon`：替换空闲态右侧水滴内的默认箭头图标

## 无障碍（Accessibility）

- 异步进行中自动设置 `aria-busy="true"` 与 `aria-disabled="true"`，防止重复点击。
- 文案容器标记 `aria-live="polite"`，状态由「处理中 → 已完成 / 重试」变化时自动向读屏软件播报。
- 开启系统 `prefers-reduced-motion` 后，水滴与文案切换自动降级为静态无眩晕切换。
