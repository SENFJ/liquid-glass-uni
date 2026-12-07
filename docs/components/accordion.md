# GlassAccordion 手风琴

支持 **Pills（悬浮胶囊变形）** 与 **Tiles（连续玻璃卡片）** 两种视觉风格，展开与收起由弹性物理高度曲线驱动，支持单选/多选及上下项切换控件。

## 在线演示

<AccordionDemo />

## 基础用法

```vue
<template>
  <GlassAccordion v-model="open" :items="items" variant="pills" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassAccordion } from 'liquid-glass-uni'

const open = ref<string | string[] | null>('q1')
const items = [
  { value: 'q1', label: '支持哪些端？', content: 'H5、iOS/Android App、微信小程序与纯 Vue 3 Web。' },
  { value: 'q2', label: '协议是什么？', content: 'MIT 开源协议，可自由商用。' },
]
</script>
```

## Props & 组合子组件

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `Array<{ value: string; label: string; content?: string; icon?: IconName; disabled?: boolean }>` | `[]` | 折叠项数据 |
| `modelValue` / `defaultValue` | `string \| string[] \| null` | `null` | 当前展开项 |
| `multiple` | `boolean` | `false` | 是否允许同时展开多项 |
| `collapsible` | `boolean` | `true` | 是否允许全部折叠 |
| `variant` | `'pills' \| 'tiles'` | `'pills'` | 胶囊或卡片样式 |
| `bounce` | `boolean` | `true` | 是否启用弹性回弹 |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开动画节奏 |

- **组合子组件**：`GlassAccordionList`、`GlassAccordionItem`、`GlassAccordionTrigger`、`GlassAccordionContent`、`GlassAccordionPrevious`、`GlassAccordionNext`、`GlassAccordionClose`
- **Expose**：`{ previous, next, close }`
