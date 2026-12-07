# Switch / Checkbox / RangeSlider 物理控件

三款由独立 GPU 光学着色器驱动的基础表单控件，均支持 WebGL2 实时折射、弹性按压/拖拽形变以及微信小程序原生 `GlassControlNative` 渲染。

## 在线演示

<ControlsDemo />

## 使用示例

```vue
<template>
  <GlassRangeSlider v-model="volume" label="折射强度" :min="0" :max="100" />
  <GlassSwitch v-model="enabled" label="启用玻璃引擎" description="静止时自动休眠" />
  <GlassCheckbox v-model="agreed" label="同意开源协议" shape="circle" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassCheckbox, GlassRangeSlider, GlassSwitch } from 'liquid-glass-uni'

const volume = ref(64)
const enabled = ref(true)
const agreed = ref(false)
</script>
```

## GlassSwitch Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultChecked` | `boolean` | `false` | 开关状态（受控/非受控） |
| `label` / `description` | `string` | i18n（`开关`） | 标题与补充说明 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 控件尺寸 |
| `color` | `string` | `'#3478f6'` | 开启态主题色 |
| `labelSide` | `'left' \| 'right'` | `'right'` | 文字位置 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `lensScale` / `refraction` / `knobBounce` | `number` | — | 高级光学与弹性微调 |

## GlassCheckbox Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultChecked` | `boolean` | `false` | 勾选状态 |
| `label` / `description` | `string` | i18n（`选择`） | 文案与描述 |
| `shape` | `'rounded' \| 'circle'` | `'rounded'` | 圆角方形或圆形 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸 |
| `color` | `string` | `'#3478f6'` | 勾选主题色 |
| `swell` | `number` | — | 按压膨胀系数 |

## GlassRangeSlider Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `modelValue` / `defaultValue` | `number` | `50` | 当前值 |
| `min` / `max` / `step` | `number` | `0` / `100` / `1` | 数值区间与步进 |
| `label` | `string` | i18n（`数值`） | 标签名 |
| `showValue` | `boolean` | `true` | 是否在右侧显示实时数值 |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 轨道尺寸 |
| `color` | `string` | `'#3478f6'` | 已填充轨道颜色 |
| `refraction` / `dispersion` / `magnification` | `number` | — | 光学折射、色散、放大倍率微调 |
