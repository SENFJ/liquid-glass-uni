# GlassInput 输入框

玻璃胶囊输入框。输入文字后右侧平滑分裂出独立液态清除水滴，支持自定义校验函数与错误抖动反馈。

## 清透订阅表单（上游 `v3.1.5` 风格）

默认采用与 `GlassSearch` 一致的磨砂场玻璃（`tint: 0.74`、`blur: 3.5`），保证复杂背景上的文字清晰度；在紧邻提交按钮的单栏表单里设置 `:clearable="false"` 让主操作唯一突出：

<InputSubscribeDemo />

<UseWhen
  :use="[
    '邮箱订阅、域名配置、密码输入等需要高可读性磨砂玻璃外壳的单行输入。',
    '需要内联校验抖动、浮动报错胶囊与液态清除水滴反馈的表单项。',
  ]"
  :avoid="[
    '带多层级分组联想与即时筛选的全局检索：请使用 GlassSearch。',
    '从预设枚举里单选一项：请使用 GlassSelect。',
  ]"
/>

## 清除水滴与内联抖动校验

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

## Props / Events / Slots / Expose

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultValue` | `string` | `''` | 输入值（受控 `v-model` / 非受控默认值） |
| `label` / `placeholder` | `string` | — | 标题与占位文字 |
| `start` / `end` | `string` | — | 输入框内左右固定前后缀文案（亦可用 `#start` / `#end` 插槽） |
| `name` | `string` | — | 原生表单字段名 |
| `type` | `'text' \| 'email' \| 'url' \| 'search' \| 'tel' \| 'number' \| 'digit' \| 'idcard' \| 'password'` | `'text'` | 输入与键盘类型 |
| `password` | `boolean` | `false` | 密码掩码模式 |
| `disabled` / `readOnly` | `boolean` | `false` | 禁用或只读状态 |
| `maxlength` | `number` | `-1` | 最大输入字符数（`-1` 不限制） |
| `clearable` / `clearLabel` | `boolean` / `string` | `true` / i18n | 有内容时是否分裂显示清除水滴及其无障碍标签 |
| `error` / `check` | `string` / `(val: string) => string \| undefined` | — | 外部错误文案或内联校验函数 |
| `shake` | `boolean` | `true` | 校验失败时是否触发横向轻抖反馈 |
| `hideErrorAfter` | `number` | `2000` | Lué 风格错误提示胶囊自动隐藏毫秒数（`0` 为常驻） |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸规格 |
| `shadow` | `boolean` | `true` | 是否显示输入框下方的柔和投影（关闭后同时移除玻璃引擎与 CSS 回退阴影） |
| `material` / `tint` / `blur` / `optics` | `'clear' \| 'tinted'` / `number` / `GlassOptics` | `'clear'` / `0.74` / `3.5` | 磨砂玻璃材质（默认与 `GlassSearch` 保持一致） |

- **Events**: `@update:modelValue(value: string)`、`@clear`、`@confirm(value: string)`、`@blur(value: string)`、`@error-shown-change(shown: boolean)`
- **Slots**: `#start`、`#end`
- **Expose**: `{ focus, validate, clear }`

## 子组件 `GlassInputError`

可单独复用与 `GlassInput` 同款的浮出式错误提示胶囊：

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | — | 关联表单项 `aria-describedby` 的 DOM ID |
| `message` | `string` | — | 错误文案（为空时自动隐藏） |
| `hideAfter` | `number` | `2000` | 自动收起延迟（ms，`0` 保持常驻） |
| `triggerKey` | `number` | `0` | 递增后可在相同错误信息下重新触发弹出提示 |

- **Events**: `@shown-change(shown: boolean)`

## 无障碍（Accessibility）

- 内部基于原生 `<input>`，自动关联 `label` 点击聚焦、`aria-invalid` 与报错胶囊 `aria-describedby`。
- 清除水滴在无内容时自动设置 `tabindex="-1"` 与 `aria-hidden="true"`，避免空态下占用键盘焦点。
