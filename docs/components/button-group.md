# GlassButtonGroup 按钮组（Share）

将一组关联操作合并进同一块共享的玻璃胶囊容器，支持水平/垂直排列、纯图标模式、可选中态及组合式子组件（`GlassButtonGroupItem`、`GlassButtonGroupSeparator`、`GlassButtonGroupText`）。

## 在线演示

<ButtonGroupDemo />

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

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | 必填 | 无障碍 `toolbar` 标签 |
| `items` | `Array<{ value: string; label: string; icon?: IconName; reveal?: boolean; disabled?: boolean }>` | `[]` | 快捷配置数组（亦可用默认插槽自由组合） |
| `modelValue` | `string` | — | 当前选中项（支持 `v-model`） |
| `selectable` | `boolean` | `true` | 是否保持选中状态 |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 排列方向 |
| `iconOnly` | `boolean` | `false` | 仅展示图标 |

- `@update:modelValue(value: string)` / `@action(value: string)`
