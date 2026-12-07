# GlassButton (Press)

Clear or tinted refracting glass button that swells under pointer/touch contact, bends lines behind its rim, and tracks elastic drag pull.

## Concentric Optical Field

<ButtonDemo />

## Material, Spectrum Tint & Icon Matrix

<ButtonPropsDemo />

## Dusk Ridge Dark Poster

<ButtonScrimDemo />

## Diagonal Stripes & Custom Corners

<ButtonCornersDemo />

## 360° Pull Arena & Liquid Fusion

<ButtonPullDemo />

## Usage

```vue
<template>
  <GlassButton label="Clear Glass" @click="onTap" />
  <GlassButton label="Brand Primary" material="tinted" color="#2563eb" size="lg" />
  <GlassButton label="Create App" :radius="14" size="xl" :tint="0.25" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni/web'
const onTap = () => console.log('clicked')
</script>
```

- **Props**: `label`, `material` (`'clear' | 'tinted'`), `tint` (`0.6`), `color`, `size` (`'sm' | 'md' | 'lg' | 'xl'`), `icon`, `iconPosition`, `radius`, `round`, `swap`, `tempo`, `pull` (`true`), `disabled`, `pressed`, `formType`
- **Events**: `@click`
