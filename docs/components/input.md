# GlassInput 输入框

玻璃胶囊输入框。输入文字后右侧平滑分裂出独立液态清除水滴，支持自定义校验函数与错误抖动反馈。

## 在线演示

<InputDemo />

## 基础用法

```vue
<template>
  <GlassInput
    v-model="email"
    label="邮箱"
    placeholder="you@example.com"
    :check="(v) => (v && !v.includes('@') ? '请输入正确邮箱' : undefined)"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassInput } from 'liquid-glass-uni'

const email = ref('')
</script>
```

## Props / Events / Expose

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultValue` | `string` | `''` | 输入值 |
| `label` / `placeholder` | `string` | — | 标题与占位文字 |
| `start` / `end` | `string` | — | 输入框内左右固定前后缀文案（亦可用 `#start` / `#end` 插槽） |
| `type` | `'text' \| 'number' \| 'digit' \| 'idcard'` | `'text'` | 键盘输入类型 |
| `password` | `boolean` | `false` | 密码掩码模式 |
| `clearable` | `boolean` | `true` | 有内容时是否分裂显示清除水滴 |
| `error` / `check` | `string` / `(val: string) => string \| undefined` | — | 外部错误或校验函数 |
| `shake` | `boolean` | `true` | 校验失败时是否触发横向轻抖 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸规格 |
| `material` / `tint` / `blur` / `optics` | `'clear' \| 'tinted'` / `number` / `GlassOptics` | `'clear'` / `0.74` / `3.5` | 磨砂玻璃材质（默认与 `GlassSearch` 保持一致） |

- **Events**: `@update:modelValue`, `@clear`, `@confirm`, `@blur`
- **Expose**: `{ focus, validate, clear }`
