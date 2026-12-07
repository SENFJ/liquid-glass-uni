# GlassToast 通知 & GlassSweep 全屏光学水波转场

## 在线演示

<ToastSweepDemo />

## Toast 通知系统

在应用根布局挂载一次 `<GlassToaster />`，随后可在任意逻辑层调用命令式 `toast` API（也支持通过 `createGlassToaster()` 创建独立隔离实例）：

```vue
<template>
  <GlassToaster side="top" align="end" :max-visible="3" />
</template>

<script setup lang="ts">
import { GlassToaster, toast } from 'liquid-glass-uni'

toast.show('已保存草稿')
toast.success('发布成功')
toast.error('网络异常', { duration: 5000 })

await toast.promise(fetchData(), {
  pending: '正在同步…',
  success: (res) => `已同步 ${res.count} 条记录`,
  error: '同步失败，请稍后重试',
})
</script>
```

### GlassToaster Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `side` | `'top' \| 'bottom'` | `'top'` | 弹出停靠边（自动适配安全区与状态栏高度） |
| `align` | `'start' \| 'center' \| 'end'` | `'end'` | 水平对齐位置 |
| `maxVisible` | `number` | `3` | 同时展示的最大堆叠数量 |
| `expanded` | `boolean` | `false` | 默认是否展开堆叠（悬浮/点击可自动展开） |
| `offset` | `number` | `16` | 边缘间距（px） |
| `gather` | `boolean` | `true` | H5/Web 下新通知弹出时是否启用屏幕光影汇聚效果 |

---

## GlassSweep 全屏光学水波转场

当执行主题切换、页面状态切换或完成重要动作时，可从触发控件的位置向外扩散一道具有真实光学折射的环形水波，将整个界面无缝切换至新状态。

### 方式一：搭配 `GlassActionButton` / `GlassSlideToConfirm`

```vue
<GlassActionButton
  label="切换主题"
  :action="saveTheme"
  :sweep="{ change: applyTheme, from: 'bottom', look: 'wave' }"
/>
```

### 方式二：直接调用 `glassSweep()`

```ts
import { glassSweep } from 'liquid-glass-uni'

await glassSweep(triggerElRef.value, asyncWorkPromise, () => {
  dark.value = !dark.value
}, 'bottom', 'wave')
```

> **跨端提示**：在 **App（iOS / Android）** 和 **微信小程序** 中使用 `glassSweep` 时，必须在当前页面挂载 `<GlassSweepHost />`；H5 和纯 Vue 3 Web 端无需额外宿主即可直接工作。
