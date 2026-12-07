# GlassTabs 分段导航（Travel）

分段导航组件。选中高亮化作一块具有真实折射与色散的光学玻璃透镜，点击或按住直接拖拽即可在选项间弹性滑行。

## 在线演示

<TabsDemo />

## 基础用法

```vue
<template>
  <GlassTabs
    v-model="current"
    :options="options"
    label="内容分类"
    layout="auto"
    size="md"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassTabs } from 'liquid-glass-uni'

const current = ref<string | null>('overview')
const options = [
  { value: 'overview', label: '总览' },
  { value: 'optics', label: '光学' },
  { value: 'physics', label: '物理' },
]
</script>
```

> 微信小程序端如需完整的 WebGL2 拖拽透镜效果，请使用随包附带的 `wxcomponents/glass-tabs`，详见 [微信小程序深度适配](/platforms/mp-weixin)。

## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `options` | `Array<{ value: string; label: string; icon?: string; selectedIcon?: string }>` | 必填 | 分段选项列表 |
| `modelValue` | `string \| null` | `null` | 当前选中值（支持 `v-model`） |
| `label` | `string` | 必填 | 无障碍 `radiogroup` 名称 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸规格 |
| `layout` | `'auto' \| 'equal' \| 'scroll'` | `'auto'` | 自适应宽度 / 等宽铺满 / 横向滚动 |
| `dark` | `boolean` | `false` | 暗色底轨风格 |
| `action` | `Option` | — | 右侧附加独立操作按钮（触发 `@action`） |
| `name` | `string` | — | H5/Web 表单隐藏域字段名 |

## Events

- `@update:modelValue(value: string)`
- `@action(value: string)`
