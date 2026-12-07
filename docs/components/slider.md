# GlassRangeSlider 滑块

带有放大镜折射与速度形变拉伸的液态玻璃滑块，支持触屏拖拽、键盘微调与无障碍读屏属性。

## 在线演示

<SliderDemo />

## 基础用法

```vue
<template>
  <GlassRangeSlider v-model="volume" label="折射强度" :min="0" :max="100" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassRangeSlider } from 'liquid-glass-uni'

const volume = ref(64)
</script>
```

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultValue` | `number` | `50` | 当前数值 |
| `min` / `max` / `step` | `number` | `0` / `100` / `1` | 区间与步长 |
| `label` | `string` | i18n（`数值`） | 标签名 |
| `showValue` | `boolean` | `true` | 是否在右侧显示实时值 |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 轨道尺寸 |
| `color` | `string` | `'#3478f6'` | 填充色 |
| `name` | `string` | — | 表单隐藏域字段名 |
| `restFrost` / `rimIntensity` | `number` | — | 静止态磨砂度与高光边缘强度 |
| `refraction` / `dispersion` / `magnification` | `number` | — | 光学折射、色散、放大倍率微调 |
| `motionStretch` / `motionSmoothing` | `number` | — | 拖动速度拉伸幅度与平滑阻尼 |
| `pressSpeed` / `pressBounce` | `number` | — | 按压膨胀速度与弹性回弹系数 |
| `disabled` | `boolean` | `false` | 禁用状态 |

- **Events**: `@update:modelValue(value: number)`、`@change(value: number)`
- **别名导出**：同时导出 `RangeSlider` 别名与上游命名保持一致
