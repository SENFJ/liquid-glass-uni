# GlassButton 按钮（Press）

透明或着色液态玻璃按钮。按压时玻璃主体轻度膨胀并沿指针方向弹性牵引，边缘实时折射背后的光线与线条。

## 清透水光折射与实时调参

将默认 `tint: 0.35` 的透明玻璃置于柔和冰川光带与微距光栅上方，点击「播放 / 暂停」体验 `GlassSwap` 逐字模糊切换，并在下方即时调节材质、尺寸与透光度：

<ButtonDemo />

<UseWhen
  :use="[
    '页面主操作（CTA）、工具栏独立按钮或视觉形态为按钮的跳转入口。',
    '叠加在图片、渐变光带或精细纹理上方，凸显玻璃边缘折射质感。',
  ]"
  :avoid="[
    '需要展示异步提交进度与完成态的操作：请使用 GlassActionButton。',
    '在多个互斥选项之间切换视图：请使用 GlassTabs。',
    '密集表单里的每一个次要按钮：保留液态玻璃给真正重要的关键操作。',
  ]"
/>

## 材质、透光度与尺寸规范

统一展示语义材质（含瓷白自动描边）、`tint`（`0 → 1`）渐进透光阶梯、四档标准高度（`32 / 40 / 48 / 64px`）以及图文/圆形可切换图标按钮：

<ButtonPropsDemo />

## 深色云海自适应反色

透明玻璃会自动检测背后画面的亮度并切入 `data-glass-tone="dark"`，在暮色云海之上切换高对比纯白文字与图标，并在弧形边缘折射出柔和天光：

<ButtonScrimDemo />

## 自定义圆角与折光边缘

通过 `:radius` 可在微方角、现代方角、柔方角与全胶囊形态之间切换，观察背后细斜纹穿过直边与圆角时的光学折移：

<ButtonCornersDemo />

## 弹性牵引与液滴融合（`pull`）

按住上排任意按钮向四周拖动可感受凝胶般的弹性拉扯；相邻按钮拉近至 `6px` 以内时会产生液滴桥接融合，下方附带 `pull=false` 静态对照：

<ButtonPullDemo />

## 基础用法

::: code-group
```vue [uni-app]
<template>
  <GlassButton label="纯透玻璃" :tint="0.35" @click="onTap" />
  <GlassButton label="品牌主色" material="tinted" color="#0071e3" size="lg" />
  <GlassButton label="创建应用" :radius="14" size="lg" :tint="0.24" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni'
const onTap = () => console.log('clicked')
</script>
```
```vue [Vue 3 Web]
<template>
  <GlassButton label="纯透玻璃" :tint="0.35" @click="onTap" />
  <GlassButton label="品牌主色" material="tinted" color="#0071e3" size="lg" />
  <GlassButton label="创建应用" :radius="14" size="lg" :tint="0.24" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni/web'
const onTap = () => console.log('clicked')
</script>
```
:::

## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | — | 按钮文案及无障碍 `aria-label` |
| `material` | `'clear' \| 'tinted'` | `'clear'` | 玻璃材质：透明折射或着色玻璃 |
| `tint` | `number` | `0.6` | 透明玻璃覆盖强度（`0–1`） |
| `color` | `string` | — | 着色玻璃主色调（浅色如 `#ffffff` 自动匹配深色文字与描边） |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | 尺寸（对应 32 / 40 / 48 / 64px 高度） |
| `icon` / `iconPosition` | `IconName` / `'start' \| 'end'` | — / `'end'` | 内置图标与位置（亦可通过 `#start`/`#end` 插槽传入任意 SVG） |
| `radius` | `number` | 胶囊全圆角 | 自定义圆角半径（px，如 `14` 实现现代方角） |
| `round` | `boolean` | `false` | 圆形等宽按钮（适合纯图标按钮） |
| `swap` / `tempo` | `boolean` / `'default' \| 'quick'` | `true` / 全局节奏 | `label` 变更时启用 `GlassSwap` 逐字模糊过渡与动画节奏 |
| `pull` | `boolean` | `true` | 按住拖动时是否跟随指针弹性牵引并支持液滴融合 |
| `disabled` | `boolean` | `false` | 禁用状态 |
| `pressed` | `boolean` | — | 无障碍 `aria-pressed` 状态 |
| `formType` | `'submit' \| 'reset'` | — | 表单提交/重置类型 |

## Events & Slots

- `@click(event)`：非禁用状态下触发
- `#start` / `#default` / `#end`：自定义前置图标、内容与后置图标

## 无障碍（Accessibility）

- 使用原生 `<button>` 语义与 `role="button"`，支持 `Tab` 聚焦及 `Enter` / `Space` 激活。
- WebGL2 玻璃画布默认标记 `aria-hidden="true"`，屏幕阅读器仅播报按钮文案。
- 使用 `round` 纯图标按钮时，请务必传入 `aria-label` 或 `label` 说明动作含义。
