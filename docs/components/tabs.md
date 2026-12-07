# GlassTabs 分段导航（Travel）

分段导航组件。选中高亮化作一块具有真实折射与色散的光学玻璃透镜，点击或按住直接拖拽即可在选项间弹性滑行。

## 在线演示（多端渲染引擎面板）

点击任意选项，或直接按住高亮透镜左右拖拽滑过文字，即可实时观察液态玻璃透镜对下方文字的折射、放大与弹性回弹：

<TabsDemo />

<UseWhen
  :use="[
    '2–5 个平级视图或筛选维度之间的快速切换，高亮玻璃透镜可点击也可按住滑行。',
    '移动端底部悬浮胶囊导航栏（layout=&quot;equal&quot;）或可横向滚动的多分类栏（layout=&quot;scroll&quot;）。',
  ]"
  :avoid="[
    '彼此独立的命令型工具按钮（如加粗、斜体、撤销）：请使用 GlassButtonGroup。',
    '需要单选提交的大列表选项：请使用 GlassSelect。',
  ]"
/>

## 图标与独立侧边操作（`icon` + `action`）

为每个选项传入 `icon`（支持 SVG Data URI 与本地图标路径），并可通过 `action` 在轨道末端附带一个不参与单选的独立快捷操作按钮：

<TabsIconsDemo />

## 移动端多分类滚动与底部悬浮栏

面向 uni-app 移动端提供 `layout="scroll"`（超过容器宽度自动横向滚动并将选中项居中露出）与 `layout="equal" dark`（等宽深色悬浮底部导航栏）：

<TabsMobileDemo />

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
| `options` | `Array<{ value: string; label: string; icon?: string; selectedIcon?: string; popup?: 'dialog' \| 'menu' \| 'listbox' \| 'tree' \| 'grid' \| boolean }>` | 必填 | 分段选项列表 |
| `modelValue` | `string \| null` | `null` | 当前选中值（支持 `v-model`） |
| `label` | `string` | 必填 | 无障碍 `radiogroup` 名称 |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | 尺寸规格 |
| `layout` | `'auto' \| 'equal' \| 'scroll'` | `'auto'` | 自适应宽度 / 等宽铺满 / 横向滚动 |
| `dark` | `boolean` | `false` | 暗色底轨风格 |
| `action` | `Option` | — | 右侧附加独立操作按钮（触发 `@action`） |
| `flight` | `{ from: string; to: string; remaining: number; time: number }` | — | 跨路由或编程式驱动透镜起飞的交接飞行状态 |
| `name` | `string` | — | H5/Web 表单隐藏域字段名 |

## Events

- `@update:modelValue(value: string)`
- `@action(value: string)`

## 无障碍（Accessibility）

- 基于 `role="radiogroup"` 与 `role="radio"`，支持左右方向键切换选项并同步 `aria-checked`。
- 始终需要传入 `label` 作为分组无障碍名称（`aria-label`）。
