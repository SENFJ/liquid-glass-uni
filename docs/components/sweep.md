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

## API 与类型说明

### `glassSweep(control, work, change, from?, look?)`

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `control` | `Element \| ComponentPublicInstance \| unknown` | 必填 | 触发水波的控件元素或组件实例引用（决定波源落点） |
| `work` | `Promise<unknown>` | 必填 | 转场前需要等待完成的异步任务 |
| `change` | `() => unknown` | 必填 | 水波扫过瞬间执行的界面状态或路由切换回调 |
| `from` | `'top' \| 'bottom' \| 'left' \| 'right' \| 'center'` (`SweepFrom`) | `'bottom'` | 水波扩散起点方向 |
| `look` | `'wave' \| 'band'` (`SweepLook`) | `'wave'` | 折射水波风格（不支持 WebGL2 时自动降级为 `'band'`） |

### `GlassActionSweep`（用于 `GlassActionButton` / `GlassSlideToConfirm`）

| 字段 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `change` | `() => unknown` | 必填 | 动作完成并同步扫过屏幕时触发的回调 |
| `from` | `SweepFrom` | `'bottom'` | 波源起点方向 |
| `look` | `SweepLook` | `'wave'` | 水波视觉类型 |

### 组件与高级导出

- `<GlassSweepHost />`：App-Plus 与微信小程序端水波宿主组件（无 Props，在页面根部挂载一次即可）。
- Web 端高级函数与常量：`sweepPage`、`sweepFrom`、`warmSweep`、`pullPage`、`SWEEP`、`SWEEP_CSS`、`PALETTES`、`WaveRenderer`。
