# GlassCard 玻璃卡片（Hold）

带有厚边缘光学弯曲与磨砂折射的容器卡片。当开启 `live` 时，卡片能够持续采样背后滚动或动态变化的内容并实时折射。

## 在线演示（动态彩条实时折射）

两行反向移动的高饱和彩色胶囊从卡片背后滑过；卡片开启 `live` 后逐帧采样背景，在圆角边缘呈现真实的色彩弯曲与磨砂弥散效果：

<CardDemo />

## 桌面小组件墙（静态背景零功耗）

当背后是静态壁纸或静止元素时，无需传 `live`；`GlassCard` 仅在首次挂载或尺寸变化时绘制一次，静止状态保持零帧开销：

<CardWidgetsDemo />

## 基础用法

```vue
<template>
  <GlassCard :tint="0.76" :blur="6" :radius="28" live>
    <view style="padding: 24px;">
      <text>卡片内部任意内容</text>
    </view>
  </GlassCard>
</template>

<script setup lang="ts">
import { GlassCard } from 'liquid-glass-uni'
</script>
```

## Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `material` | `'clear' \| 'tinted'` | `'clear'` | 透明折射或着色玻璃 |
| `tint` | `number` | `0.85`（深色 `0.62`） | 表面磨砂覆盖度（`0–1`），未传时按背景明暗自动匹配 |
| `blur` | `number` | `3` | 背景模糊半径（px） |
| `radius` | `number` | `28` | 卡片圆角半径（px） |
| `live` | `boolean` | `false` | 是否持续实时采样动态背景 |
| `backdrop` | `string` | — | 显式指定背景采样选择器 |
| `backdropImage` | `string` | — | 微信小程序端快捷指定单张静态折射背景图 |
| `optics` | `GlassOptics` | — | 高级光学参数覆盖（色散、弯曲深度、暗色配置等） |

- **Slots**: `#default`（卡片主体内容）
