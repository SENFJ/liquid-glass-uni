# GlassSelect 下拉选择

基于液态拉伸变形浮层的下拉选择器，支持键盘方向键导航、屏幕边缘自动避让翻转与 `tempo` 展开节奏控制。

## 在线演示

<SelectDemo />

## 基础用法

```vue
<template>
  <GlassSelect v-model="platform" label="运行端" :options="options" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassSelect } from 'liquid-glass-uni'

const platform = ref('h5')
const options = [
  { value: 'h5', label: 'H5 浏览器' },
  { value: 'mp-weixin', label: '微信小程序' },
]
</script>
```

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | `GlassOption[]` | 必填 | 下拉选项数组 |
| `modelValue` / `defaultValue` | `string` | `''` | 当前选中值 |
| `label` / `placeholder` | `string` | — / i18n | 标签名与默认占位文字 |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开/收起动画节奏 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `name` | `string` | — | 表单隐藏域字段名 |

- **Events**: `@update:modelValue(value: string)`、`@change(value: string)`
- **`GlassOption` 字段**：`{ value: string; label: string; description?: string; icon?: IconName; disabled?: boolean }`
