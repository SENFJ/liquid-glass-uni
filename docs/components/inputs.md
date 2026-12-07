# GlassInput / GlassSearch / GlassSelect 输入与检索

玻璃材质表单输入系列，包含带液态清除水滴与校验抖动的 `GlassInput`、支持分层水滴链式弹出的 `GlassSearch`，以及与触发器平滑变形展开的 `GlassSelect`。

## 在线演示

<InputsDemo />

## 基础用法

```vue
<template>
  <GlassInput
    v-model="email"
    label="邮箱"
    placeholder="you@example.com"
    :check="(v) => (v && !v.includes('@') ? '请输入正确邮箱' : undefined)"
  />

  <GlassSelect v-model="platform" label="运行端" :options="options" />

  <GlassSearch v-model="keyword" label="搜索" :layers="layers" @select="onSelect" />
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { GlassInput, GlassSearch, GlassSelect, type GlassSearchLayer } from 'liquid-glass-uni'

const email = ref('')
const platform = ref('h5')
const keyword = ref('')
const options = [
  { value: 'h5', label: 'H5 浏览器' },
  { value: 'mp-weixin', label: '微信小程序' },
]
const layers: GlassSearchLayer[] = [
  { value: 'all', label: '组件', items: [{ value: 'btn', label: 'GlassButton' }] },
]
const onSelect = (item: any) => console.log(item)
</script>
```

## 核心 API 速查

### GlassInput
- **Props**: `modelValue`, `label`, `placeholder`, `type`, `password`, `clearable` (`true`), `error`, `check(val)`, `shake` (`true`), `size` (`'sm'|'md'|'lg'`), `material`, `tint`, `blur`, `disabled`
- **Events**: `@update:modelValue`, `@clear`, `@confirm`, `@blur`
- **Expose**: `{ focus, validate, clear }`

### GlassSelect
- **Props**: `options: GlassOption[]`, `modelValue`, `label`, `placeholder`, `disabled`, `tempo`, `name`
- **Events**: `@update:modelValue`, `@change`

### GlassSearch
- **Props**: `layers: GlassSearchLayer[]`, `label`, `modelValue`, `placeholder`, `layersAfter` (`2000`), `limit` (`50`), `empty`, `action`, `material`, `tint`, `blur`
- **Events**: `@update:modelValue`, `@layer-change`, `@select(item, layer)`, `@error`
