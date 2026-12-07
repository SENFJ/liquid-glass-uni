# GlassToast / GlassToaster 通知系统

带有自动堆叠、悬浮暂停倒计时与屏幕光影汇聚（`gather`）效果的液态玻璃通知系统，支持命令式 `toast` 单例与 `createGlassToaster()` 独立多实例。

## 在线演示

<ToastDemo />

## 基础用法

```vue
<template>
  <GlassToaster side="top" align="end" :max-visible="3" />
</template>

<script setup lang="ts">
import { GlassToaster, toast } from 'liquid-glass-uni'

toast.show('已保存草稿')
toast.success('发布成功')
toast.error('网络异常', { duration: 5000 })

await toast.promise(syncTask(), {
  pending: '正在同步…',
  success: '同步完成',
  error: '同步失败',
})
</script>
```

## GlassToaster Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `toaster` | `GlassToasterApi` | 全局 `toast` | 绑定独立通知实例 |
| `side` | `'top' \| 'bottom'` | `'top'` | 停靠边（自动避让状态栏与安全区） |
| `align` | `'start' \| 'center' \| 'end'` | `'end'` | 水平对齐位置 |
| `maxVisible` | `number` | `3` | 同时展示的最大堆叠数 |
| `expanded` | `boolean` | `false` | 默认是否展开堆叠 |
| `offset` | `number` | `16` | 边缘间距（px） |
| `gather` | `boolean` | `true` | H5/Web 新通知弹出时是否启用屏幕汇聚光效 |
