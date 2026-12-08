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

## Props / Events / Expose

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `layers` | `GlassSearchLayer[]` | 必填 | 搜索层级与条目数据（支持本地 `items` 与异步 `search(query, signal?)`） |
| `label` | `string` | 必填 | 无障碍名称 |
| `modelValue` | `string` | — | 搜索词（支持 `v-model`） |
| `defaultLayer` | `string \| null` | `null` | 初始激活的筛选层级 `value` |
| `placeholder` / `empty` | `string` | i18n | 占位文字与空结果文案 |
| `layersAfter` | `number` | `2000` | 聚焦后弹出层级水滴胶囊的延迟毫秒数 |
| `limit` | `number` | `50` | 最大返回条数 |
| `action` / `onAction` | `(item: GlassSearchItem, layer: GlassSearchLayer) => unknown` | — | 选中某条结果时执行的同步或异步回调（抛错时触发 `@error`） |
| `arrive` | `boolean` | `false` | 挂载时播放由模糊缩放浮现的入场动效（适合快捷键唤起搜索） |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开与水滴过渡节奏 |
| `shadow` | `boolean` | `true` | 是否显示搜索输入框下方的柔和投影（关闭后同时移除玻璃引擎与 CSS 回退阴影） |
| `material` / `tint` / `blur` / `optics` | `'clear' \| 'tinted'` / `number` / `GlassOptics` | `'clear'` / `0.74` / `3.5` | 磨砂玻璃材质与光学覆盖参数 |

- **Events**: `@update:modelValue(query: string)`、`@layer-change(layer: string | null)`、`@select(item, layer)`、`@error(error)`
- **Expose**: `{ focus, clear, close, setLayer }`

## `GlassSearchLayer` 与 `GlassSearchItem` 结构

| 类型 | 字段 | 说明 |
| --- | --- | --- |
| `GlassSearchLayer` | `value`*, `label`*, `icon?`, `items?`, `search?: (query, signal?) => Promise<GlassSearchItem[]>` | 分类筛选水滴配置；传入 `search` 可对接远程搜索并自动取消过期请求 |
| `GlassSearchItem` | `value`*, `label`*, `description?`, `icon?`, `disabled?`, `keywords?: string[]` | 匹配条目；前缀命中优先并驱动输入框内联灰色幽灵补全（按 `Tab` / `→` 采纳） |
