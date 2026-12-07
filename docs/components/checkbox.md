# GlassCheckbox 复选框

按压时玻璃微膨胀并伴随流畅对勾描边的液态复选框，支持圆角方形与圆形外观。

## 在线演示

<CheckboxDemo />

## 基础用法

```vue
<template>
  <GlassCheckbox v-model="agreed" label="同意开源协议" shape="circle" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassCheckbox } from 'liquid-glass-uni'

const agreed = ref(false)
</script>
```

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultChecked` | `boolean` | `false` | 勾选状态 |
| `label` / `description` | `string` | i18n（`选择`） | 文案与描述 |
| `shape` | `'rounded' \| 'circle'` | `'rounded'` | 控件形状 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 控件尺寸 |
| `color` | `string` | `'#3478f6'` | 勾选主题色 |
| `swell` | `number` | — | 按压膨胀系数 |
| `name` | `string` | — | 表单隐藏域字段名 |
| `disabled` | `boolean` | `false` | 禁用状态 |

- **Events**: `@update:modelValue(value: boolean)`、`@change(value: boolean)`
- **别名导出**：同时导出 `Checkbox` 别名与上游命名保持一致
