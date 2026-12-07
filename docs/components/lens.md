# GlassLens 自定义光学透镜（Building Block）

如果你有自己的分段控件、计费周期切换器或自定义 `radiogroup` / `tablist` 结构，可以直接把 `<GlassLens />` 放进容器中——无需改写原有业务结构，即可赋予其与 `GlassTabs` 完全一致的 WebGL2 光学拖拽与放大镜折射能力。

## 在线演示

<LensDemo />

## 接入约定

1. 外层容器设置 `position: relative; isolation: isolate` 并标记 `data-glass-host=""`。
2. 在容器内挂载 `<GlassLens :value="current" @select="current = $event" />`。
3. 每个选项设置 `role="radio"`（或 `role="tab"`）、`:aria-checked` 和 `:data-glass-value="key"`。
4. 选中项内部渲染一个静态背景层并标记 `data-glass-highlight=""`（透镜移动时容器会自动挂上 `[data-glass-moving]` 属性用于隐藏静态底片）。

## Props & Events

| 名称 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `value` | `string \| null` | `undefined` | 当前选中项标识（变化时驱动透镜弹性飞向新目标） |
| `@select` | `(key: string) => void` | — | 在透镜上拖拽松手选中某一项时触发 |
