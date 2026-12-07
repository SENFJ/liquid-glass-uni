# GlassSwitch 开关

由独立 GPU 光学着色器驱动的液态拨动开关，支持点击切换、横向拖拽拨动与弹簧回弹，微信小程序自动使用 `GlassControlNative` 渲染。

## 在线演示

<SwitchDemo />

<UseWhen
  :use="[
    '拨动后立即生效的系统偏好设置：消息通知、深色模式、引擎开关。',
    '移动端和桌面端同时支持轻点切换与横向拖拽拨动。',
  ]"
  :avoid="[
    '需要点击表单「保存 / 提交」后才生效的多选项：请使用 GlassCheckbox。',
    '超过两种状态的切换：请使用 GlassTabs 或 GlassSelect。',
  ]"
/>

## 基础用法

```vue
<template>
  <GlassSwitch v-model="enabled" label="启用玻璃引擎" description="静止时自动休眠" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassSwitch } from 'liquid-glass-uni'

const enabled = ref(true)
</script>
```

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultChecked` | `boolean` | `false` | 开关状态（受控/非受控） |
| `label` / `description` | `string` | i18n（`开关`） | 标签与补充说明 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸规格 |
| `color` | `string` | `'#3478f6'` | 开启态主题色 |
| `labelSide` | `'left' \| 'right'` | `'right'` | 文字排列方向 |
| `name` | `string` | — | 表单隐藏域字段名 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `lensScale` / `refraction` / `knobBounce` | `number` | — | 光学透镜缩放、折射率与弹性微调 |

- **Events**: `@update:modelValue(value: boolean)`、`@change(value: boolean)`
- **别名导出**：同时导出 `Switch` 别名与上游命名保持一致

## 无障碍（Accessibility）

- 遵循 `role="switch"` 与 `aria-checked`，支持 `Space` / `Enter` 切换。
- 传入 `name` 后会在 H5/Web 同步渲染隐藏表单域，直接参与原生表单提交。
