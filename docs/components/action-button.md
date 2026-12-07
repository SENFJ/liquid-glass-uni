# GlassActionButton 动作按钮（Merge）

面向异步操作的液态玻璃按钮。静止时右侧悬浮一颗独立的液态箭头水滴；点击触发异步 Promise 后，水滴沿粘连桥平滑融回主体并展示加载态与完成对勾；若 Promise 抛出异常则自动切换至可重试状态。

## 在线演示

<ActionButtonDemo />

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
