# 国际化与动画节奏

## 国际化（i18n）

组件库默认内置 **简体中文（`zh-CN`）** 与 **英文（`en-US`）** 两套文案词典，覆盖所有组件的默认按钮文字、占位符、无障碍 `aria-label` 与异步状态提示，并支持全局切换、局部子树覆盖以及部分字段自定义。

### 1. 全局切换语言

```ts
import { setGlassLocale } from 'liquid-glass-uni' // 纯 Web 用 'liquid-glass-uni/web'

// 切换为英文
setGlassLocale('en-US')

// 切换回简体中文
setGlassLocale('zh-CN')

// 局部覆写任意默认文案
setGlassLocale({
  dialogConfirm: '知道了',
  slideLabel: '滑动解锁',
})
```

### 2. 初始化插件配置

```ts
import { createLiquidGlass } from 'liquid-glass-uni/web'

app.use(createLiquidGlass({ locale: 'en-US' }))
```

### 3. 子树局部语言覆盖

使用 `provideGlassLocale` 可以只改变某个页面或卡片子树内的默认文案，不影响全局状态：

```vue
<script setup lang="ts">
import { provideGlassLocale } from 'liquid-glass-uni'

provideGlassLocale('en-US')
</script>
```

### 可覆写词条（`GlassLocaleMessages`）

| 键名 | 默认值（`zh-CN`） | 英文（`en-US`） |
| --- | --- | --- |
| `switchLabel` | `开关` | `Switch` |
| `checkboxLabel` | `选择` | `Checkbox` |
| `sliderLabel` | `数值` | `Value` |
| `clearInput` | `清除输入` | `Clear input` |
| `selectPlaceholder` | `请选择` | `Select an option` |
| `dialogConfirm` / `dialogCancel` | `确定` / `取消` | `Confirm` / `Cancel` |
| `actionPending` / `actionSuccess` / `actionError` | `处理中` / `已完成` / `重试` | `Working` / `Done` / `Retry` |
| `slideLabel` / `slidePending` / `slideSuccess` / `slideError` | `滑动以确认` / `正在确认` / `已确认` / `重试` | `Slide to confirm` / `Confirming` / `Confirmed` / `Retry` |
| `searchPlaceholder` / `searchEmpty` | `搜索` / `没有找到匹配项` | `Search` / `No results found` |
| `toasterLabel` / `toastClose` | `通知` / `关闭通知` | `Notifications` / `Close notification` |
| `popoverClose` | `关闭` | `Close` |
| `accordionClose` / `accordionPrevious` / `accordionNext` | `收起` / `上一项` / `下一项` | `Close` / `Previous` / `Next` |

---

## 动画节奏（Tempo）

展开/收起浮层、手风琴与文案切换动效支持两档节奏：`default`（标准弹性）与 `quick`（疾速高频，约 200–300ms 到位）：

```ts
import { glassTempo, setGlassTempo, useGlassTempo } from 'liquid-glass-uni'

setGlassTempo('quick')
console.log(glassTempo()) // 'quick'
```

### 支持 `:tempo` 单独覆写的组件

以下组件均提供 `tempo?: 'default' | 'quick'` Prop，未传时自动跟随全局 `setGlassTempo()`：

- **浮层与菜单**：`GlassSelect`、`GlassDropdownMenu`、`GlassMenu`、`GlassPopover`、`GlassPopup`
- **折叠与状态切换**：`GlassAccordion`、`GlassActionButton`、`GlassSwap`

> 其余直接跟随指针/手势物理阻尼的控件（如 `GlassButton`、`GlassTabs`、`GlassSwitch`、`GlassRangeSlider`、`GlassSlideToConfirm`、`GlassCard`）由实时物理弹簧驱动，不需要配置 `tempo`。
