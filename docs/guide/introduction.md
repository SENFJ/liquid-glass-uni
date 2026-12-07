# 简介与设计理念

**Liquid Glass Uni** 是开源 React 液态玻璃组件库 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)（基于 commit `240f035`，MIT 协议）的 **Vue 3 / uni-app 深度移植与多端扩展版本**。

在完整保留上游 WebGL2 光学折射着色器、边缘色散、环境镜像与闭式弹簧物理的前提下，本项目进一步构建了面向移动跨端生态的原生渲染适配层，让同一套 Vue 3 组件能够同时运行在：

- **uni-app H5**：共享 WebGL2 上下文 + DOM 快照折射
- **uni-app App（iOS / Android）**：通过 `renderjs` 在视图层零通信损耗运行 WebGL2 引擎，并内置 Android 物理返回键浮层栈
- **微信小程序（MP-WEIXIN）**：离屏 WebGL2（失败自动降级 Canvas2D / WXSS）+ `.lg-paint` 背景采样器 + 原生 `wxcomponents/glass-tabs`
- **纯 Vue 3 Web 项目**：通过 `liquid-glass-uni/web` 提供预编译 ESM + CSS + `.d.ts`，零 `@dcloudio/uni-app` 运行时依赖

## 核心交互动词（Interaction Verbs）

延续上游设计语言，每个核心组件都围绕一个直观的物理交互动词设计：

| 动词 | 代表组件 | 物理表现 |
| --- | --- | --- |
| **Press（按压）** | `GlassButton` | 指针按下时玻璃主体微膨胀并随指针方向牵引 |
| **Merge（融合）** | `GlassActionButton` | 异步执行期间右侧液态水滴箭头沿粘连桥平滑融回主体 |
| **Travel（游走）** | `GlassTabs` | 选中高亮化作一块可拖拽的光学透镜在标签间弹跳滑行 |
| **Flow（流动）** | `GlassBadge` | 文本在柱面折射玻璃内部无缝循环流过 |
| **Drag（拖拽）** | `GlassSlideToConfirm` / `GlassRangeSlider` / `GlassSwitch` | 液态滑块随手势拉伸、松手按阻尼回弹 |
| **Hold（承载）** | `GlassCard` | 承载内容的同时，四周边框透镜折射背后滚动经过的画面 |
| **Share（共享）** | `GlassButtonGroup` | 多项关联操作共享同一块连续玻璃表面 |

## 性能与优雅降级原则

1. **单上下文复用**：H5 / App 视图层只创建一个共享 WebGL2 上下文，将渲染结果分发回各个组件的轻量 2D Canvas，避免页面玻璃元素过多时触发浏览器 WebGL Context 上限。
2. **静止零功耗**：渲染循环仅在弹簧运动、光标光影变化或开启 `live` 背景追踪时运行；组件静止或滚出视口（`IntersectionObserver`）后自动完全停帧。
3. **无障碍与减弱动态**：自动尊重系统 `prefers-reduced-motion: reduce`，所有弹簧直接收敛至目标态。
4. **多级优雅降级**：WebGL2 不可用或上下文丢失时自动降级为 Canvas2D 或纯 CSS 玻璃态，确保界面永远不会出现空白方框。
