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

## Props & Events / Expose

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `Array<{ value: string; label: string; content?: string; icon?: IconName; disabled?: boolean }>` | `[]` | 折叠项数据（传入后走快捷模式，留空则使用默认插槽组合） |
| `modelValue` / `defaultValue` | `string \| string[] \| null` | `null` | 当前展开项（受控 `v-model` / 非受控默认值） |
| `multiple` | `boolean` | `false` | 是否允许同时展开多项 |
| `collapsible` | `boolean` | `true` | 单选模式下是否允许全部折叠 |
| `variant` | `'pills' \| 'tiles' \| 'pill' \| 'tile'` | `'pills'` | 胶囊或连续卡片样式 |
| `bounce` | `boolean` | `true` | 展开与收起是否启用弹性回弹 |
| `tint` / `blur` | `number` / `number` | `0.6` / `10.25` | 面板磨砂玻璃着色覆盖度与模糊半径（px） |
| `optics` | `GlassOptics` | 面板预设 | 自定义光学折射与暗色描边覆盖 |
| `tempo` | `'default' \| 'quick'` | 全局节奏 | 展开与收起动画节奏 |

- **Events**: `@update:modelValue(value: string | string[] | null)`
- **Slots**: `#default`（组合式子组件）、`#content="{ item, index }"`（自定义快捷项正文）、`#controls`（自定义上下项/收起控制区）
- **Expose**: `{ previous, next, close }`

## 组合子组件

| 子组件 | Props | Slots | 说明 |
| --- | --- | --- | --- |
| `GlassAccordionList` | — | `#default` | 折叠项列表容器 |
| `GlassAccordionItem` | `value`* (`string`), `label?` (`string`), `disabled?` (`boolean`) | `#default` | 单个折叠项作用域 |
| `GlassAccordionTrigger` | `label?` (`string`), `icon?` (`IconName`) | `#default` | 折叠项触发头部按钮 |
| `GlassAccordionContent` | `text?` (`string`) | `#default` | 折叠展开内容区 |
| `GlassAccordionPrevious` | `label?` (`string`), `disabled?` (`boolean`) | `#default` | 切换上一项的玻璃辅助按钮 |
| `GlassAccordionNext` | `label?` (`string`), `disabled?` (`boolean`) | `#default` | 切换下一项的玻璃辅助按钮 |
| `GlassAccordionClose` | `label?` (`string`), `disabled?` (`boolean`) | `#default` | 收起当前展开项的玻璃辅助按钮 |
