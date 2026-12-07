# 微信小程序深度适配

微信小程序（`MP-WEIXIN`）没有浏览器 DOM 树，因此 `liquid-glass-uni` 为微信端内置了专门的原生渲染层（`GlassMaterialNative`、`GlassControlNative`、`GlassSlideNative`、`wx-backdrop` 与 `wxcomponents/glass-tabs`），支持离屏 **WebGL2 → Canvas2D → WXSS** 三级自动降级。

## 1. 背景折射采样：`useGlassBackdrop()` + `.lg-paint`

在包含玻璃组件的页面（或自定义背景组件）中调用 `useGlassBackdrop()`，并给需要“透过玻璃被折射”的背景元素添加 `.lg-paint` 类名：

```vue
<template>
  <view class="page">
    <!-- 背景画布与彩色光斑：按 data-lg-order 从小到大绘制 -->
    <view class="bg lg-paint" data-lg-order="0" data-lg-fill="#dbeafe" />
    <image
      class="wallpaper lg-paint"
      data-lg-order="1"
      :data-lg-image="bgUrl"
      :src="bgUrl"
      mode="aspectFill"
    />

    <!-- 玻璃组件会自动采样上方注册的背景并生成折射纹理 -->
    <GlassCard :tint="0.72" :blur="6">
      <GlassButton label="微信原生光学按钮" />
    </GlassCard>
  </view>
</template>

<script setup lang="ts">
import { GlassButton, GlassCard, useGlassBackdrop } from 'liquid-glass-uni'

useGlassBackdrop()
</script>
```

### 支持的 `data-lg-*` 属性

| 属性 | 说明 | 示例 |
| --- | --- | --- |
| `data-lg-order` | 图层绘制顺序（数值越大越靠前） | `data-lg-order="0"` |
| `data-lg-fill` | 显式背景填充色（覆盖计算样式） | `data-lg-fill="#4f8cff"` |
| `data-lg-image` | 需要绘制到离屏背景中的图片 URL | `:data-lg-image="url"` |
| `data-lg-shade` | 水平线性渐变（以 `\|` 分隔起止色） | `data-lg-shade="#60a5fa\|#a855f7"` |
| `data-lg-text` | 需要折射到玻璃中的文字内容 | `data-lg-text="Hello"` |
| `data-lg-radius` | 圆角半径（px） | `data-lg-radius="24"` |

> 如果某个卡片背后是单张静态图片，也可以直接给 `<GlassCard :backdrop-image="imgUrl" />` 传参，无需在背景层标记 `.lg-paint`。

## 2. 原生 WebGL2 分段导航：`wxcomponents/glass-tabs`

`GlassTabs.vue` 在微信端默认以纯 WXSS 高亮降级渲染（零配置即可用）。若要在微信小程序中获得与 H5/App 一致的 **WebGL2 拖拽折射透镜**，只需两步接入随包附带的自包含原生组件：

### 第一步：复制 `wxcomponents/glass-tabs`

```bash
mkdir -p src/wxcomponents
cp -R node_modules/liquid-glass-uni/wxcomponents/glass-tabs src/wxcomponents/glass-tabs
```

### 第二步：在页面 `pages.json` 中注册并在模板使用

```json
{
  "pages": [
    {
      "path": "pages/index/index",
      "style": {
        "usingComponents": {
          "glass-tabs": "/wxcomponents/glass-tabs/index"
        }
      }
    }
  ]
}
```

```vue
<!-- #ifdef MP-WEIXIN -->
<glass-tabs :options="tabOptions" :value="activeTab" label="分类" @change="e => (activeTab = e.detail.value)" />
<!-- #endif -->
<!-- #ifndef MP-WEIXIN -->
<GlassTabs v-model="activeTab" :options="tabOptions" label="分类" />
<!-- #endif -->
```

## 3. 全屏水波转场（`GlassSweepHost`）

微信端调用 `glassSweep` 或使用带 `:sweep` 的 `GlassActionButton` / `GlassSlideToConfirm` 时，请在当前页面根节点放置 `<GlassSweepHost />`：

```vue
<GlassSweepHost />
```

## 4. 微信基础库与渲染模式建议

- 建议微信小程序基础库版本 **`>= 2.25.0`**（支持 `canvas type="webgl2"` 与 `wx.createOffscreenCanvas`）；老旧基础库或部分低端机将自动无感降级到 `Canvas2D` 或 `WXSS`。
- 推荐使用 **WebView 渲染模式** 获得最稳定的 `WebGL2` 离屏纹理回读表现；Skyline 模式下部分 `canvas` 离屏特性仍在演进，若遇异常组件会自动回退至纯样式态。
