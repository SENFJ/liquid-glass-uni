# GlassSearch 分层搜索

多层级液态命令搜索框。聚焦并停留片刻后，搜索框右侧会像水滴链一样依次长出各分类筛选胶囊，支持本地模糊排序与异步远程检索。

## 在线演示

<SearchDemo />

## 基础用法

```vue
<template>
  <GlassSearch v-model="keyword" label="全局搜索" :layers="layers" @select="onSelect" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassSearch, type GlassSearchLayer } from 'liquid-glass-uni'

const keyword = ref('')
const layers: GlassSearchLayer[] = [
  {
    value: 'components',
    label: '组件',
    icon: 'sparkle',
    items: [{ value: 'btn', label: 'GlassButton', description: '光学玻璃按钮' }],
  },
]
const onSelect = (item: any) => console.log(item)
</script>
```

## Props & Events

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `layers` | `GlassSearchLayer[]` | 必填 | 搜索层级与条目数据（支持异步 `search(query)`） |
| `label` | `string` | 必填 | 无障碍名称 |
| `modelValue` | `string` | — | 搜索词（支持 `v-model`） |
| `placeholder` / `empty` | `string` | i18n | 占位文字与空结果文案 |
| `layersAfter` | `number` | `2000` | 聚焦后弹出层级水滴的延迟毫秒数 |
| `limit` | `number` | `50` | 最大返回条数 |
| `arrive` | `boolean` | `false` | 挂载时播放由模糊缩放浮现的入场动效（适合快捷键唤起搜索） |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开与水滴过渡节奏 |
| `material` / `tint` / `blur` | `'clear' \| 'tinted'` / `number` | `'clear'` / `0.74` / `3.5` | 玻璃材质参数 |

- **Events**: `@update:modelValue`, `@layer-change`, `@select(item, layer)`, `@error`
