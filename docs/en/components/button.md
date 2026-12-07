# GlassButton (Press)

Clear or tinted refracting glass button that swells under pointer/touch contact and tracks drag pull.

## Live Interactive Demo

<ButtonDemo />

## Usage

```vue
<template>
  <GlassButton label="Clear Glass" @click="onTap" />
  <GlassButton label="Tinted Glass" material="tinted" color="#2563eb" size="lg" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni/web'
const onTap = () => console.log('clicked')
</script>
```

- **Props**: `label`, `material` (`'clear' | 'tinted'`), `tint` (`0.6`), `color`, `size` (`'sm' | 'md' | 'lg'`), `pull` (`true`), `disabled`, `pressed`, `formType`
- **Events**: `@click`
