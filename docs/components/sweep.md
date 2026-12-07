# GlassSweep 全屏光学水波转场

从触发控件向外扩散一道具有真实光学折射畸变的环形水波，将界面无缝切换至全新状态或主题。

## 在线演示

<SweepDemo />

## 使用方式

### 方式一：配合 `GlassActionButton` / `GlassSlideToConfirm`

```vue
<GlassActionButton
  label="切换主题"
  :action="savePreference"
  :sweep="{ change: applyTheme, from: 'bottom', look: 'wave' }"
/>
```

### 方式二：直接调用命令式 `glassSweep()`

```ts
import { glassSweep } from 'liquid-glass-uni'

await glassSweep(triggerRef.value, asyncWork, () => {
  dark.value = !dark.value
}, 'bottom', 'wave')
```

> **多端提示**：在 **iOS/Android App** 与 **微信小程序** 使用 `glassSweep` 时，必须在当前页面挂载 `<GlassSweepHost />`；H5 和纯 Vue 3 Web 端无需额外配置即可自动运行。
