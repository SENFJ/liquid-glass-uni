# GlassToast / GlassToaster 通知系统

当一条通知到达页面时，页面本身会向通知落点轻微**吸聚并环状柔化（Lean）**，通知随即按弹簧曲线浮现并释放一道光学**水波（Ripple）**；多条通知自动堆叠在最新一条后方，点击堆叠展开为带 4 层无边界虚化头栏与变形玻璃按钮的列表，支持单条滑动清除或从左上角微按钮关闭。

## 基础通知、页面吸聚与通知堆叠

连续点击「发送通知」在右上角依次弹出并堆叠；点击堆叠卡片展开列表，悬停右侧「×」可观察它平滑展开为「清空」，同时左侧「收起」折成小箭头：

<ToastDemo />

## 语义类型图标与 Promise 原地状态流

右下角停靠（`side="bottom" align="end"`）。内置 `success / info / warning / error / loading` 极简描边图标（含勾号绘制与旋转加载动画）；`toast.promise` 在同一张玻璃卡片内原地切换加载 → 成功 / 失败重试：

<ToastTypesDemo />

## 自定义头像消息与底部居中堆叠

通过 `data` 传递业务负载并在 `#default` / `#icon` 插槽内自由组合 `GlassToastTitle`、`GlassToastDescription` 与 `GlassToastAction`，支持向下或横向轻扫关闭：

<ToastCustomDemo />

## 基础用法

```vue
<template>
  <!-- 在应用根节点挂载一次即可 -->
  <GlassToaster side="top" align="end" title="通知中心" />
</template>

<script setup lang="ts">
import { GlassToaster, toast } from 'liquid-glass-uni/web'

// 任意位置调用
toast.show('日程已创建', {
  description: '周五 6 月 12 日 10:00',
  action: { label: '撤销', onAction: () => restore() },
})

toast.success('更改已保存')
toast.info('发现新版本', { description: '刷新页面即可启用。' })
toast.warning('存储空间即将耗尽')
toast.error('保存失败', { description: '请检查网络连接后重试。' })

await toast.promise(uploadPhotos, {
  loading: '正在上传照片…',
  success: { title: '照片上传成功', description: '已加入夏日相册' },
  error: { title: '上传失败', action: { label: '重试', onAction: retry } },
})
</script>
```

## GlassToaster Props

| 参数               | 类型                                           | 默认值          | 说明                                                  |
| ------------------ | ---------------------------------------------- | --------------- | ----------------------------------------------------- |
| `toaster`          | `GlassToasterApi`                              | 全局 `toast`    | 绑定 `createGlassToaster()` 创建的独立队列            |
| `side`             | `'top' \| 'bottom'`                            | `'top'`         | 停靠边（自动避让状态栏与安全区）                      |
| `align`            | `'start' \| 'center' \| 'end'`                 | `'end'`         | 水平对齐位置                                          |
| `maxVisible`       | `number`                                       | `3`             | 同时展示的最大堆叠数                                  |
| `expanded`         | `boolean`                                      | `false`         | 是否始终保持展开列表态                                |
| `offset`           | `number`                                       | `16`            | 距离屏幕边缘间距（px）                                |
| `title` / `labels` | `string` / `{ less?: string; clear?: string }` | —               | 展开列表顶部虚化头栏标题及「收起 / 清空」玻璃按钮文案 |
| `tint` / `blur`    | `number` / `number`                            | `0.6` / `10.25` | 磨砂玻璃着色覆盖度与模糊半径（px）                    |
| `optics`           | `GlassOptics`                                  | 浮层预设        | 自定义光学折射与暗色描边覆盖                          |
| `gather`           | `boolean`                                      | `true`          | H5/Web 端新通知到达时是否触发页面吸聚与水波扩散       |
