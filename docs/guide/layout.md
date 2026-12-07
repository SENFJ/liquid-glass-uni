# 页面编排指南（Building a Screen）

液态玻璃材质最有魅力的地方在于**克制与层次**：玻璃的边缘会折射背后的画面，如果把满屏都堆成玻璃，反而会失去视觉焦点。这份指南参考上游设计体系，总结了一套适合跨端界面的编排原则。

## 1. 背景先有“层次”，玻璃才有“折射”

- **纯白底色上放透明玻璃**：几乎看不出折射效果；此时建议使用 `material="tinted"` 或调高 `tint`（`0.75–0.85`）。
- **渐变、网格、摄影图或滚动内容上方**：最适合使用 `material="clear"`，边缘会自然折射并镜像背景色彩。
- **微信小程序特别提示**：请给背景容器与关键装饰层标记 `.lg-paint` 和 `data-lg-order` 并在页面调用 `useGlassBackdrop()`，详见 [微信小程序深度适配](/platforms/mp-weixin)。

## 2. 顶部与底部浮动工具栏

将关联操作放进同一个 `GlassButtonGroup` 或 `GlassTabs`，而不是摆放一排零散的独立按钮：

```vue
<template>
  <view class="toolbar">
    <GlassTabs v-model="tab" :options="tabs" label="主导航" />
    <GlassButtonGroup v-model="tool" :items="tools" label="工具" icon-only />
    <GlassActionButton label="发布" :action="publish" material="tinted" />
  </view>
</template>
```

## 3. 表单与搜索并排的视觉统一

`GlassInput`（已同步上游 PR #88 磨砂光学参数）与 `GlassSearch` 共享完全一致的磨砂玻璃光学配置（`tint: 0.74`、`blur: 3.5` 与微弱暗边），放在同一个设置面板或筛选栏中视觉完全浑然一体。

## 4. 动画节奏与克制

- 信息展示型主页或营销落地页：保持默认 `tempo="default"`，充分展示弹簧物理的柔和余韵。
- 高频操作后台、编辑器或工具栏：在应用入口调用 `setGlassTempo('quick')`，让菜单、下拉框、手风琴与动作按钮在 **200–300ms** 内利落到位。

## 5. 必挂的页面级宿主组件

一个完整的跨端页面通常在根节点放好这三件套即可：

```vue
<GlassStyles />      <!-- 注入 WebGL/浮层基础样式 -->
<GlassSweepHost />   <!-- App 与小程序全屏光学水波转场宿主 -->
<GlassToaster />     <!-- 顶部/底部堆叠通知容器 -->
```
