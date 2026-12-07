# GlassButton (Press)

Clear or tinted refracting glass button that swells under pointer/touch contact, bends lines behind its rim, and tracks drag pull.

## Clear Glass over a Precision Grid

<ButtonDemo />

## Every Prop, Side by Side

<ButtonPropsDemo />

## Over Colour with a Scrim

<ButtonScrimDemo />

## Square Corners

<ButtonCornersDemo />

## Hold and Drag (`pull`)

<ButtonPullDemo />

## Usage

```vue
<template>
  <GlassButton label="Clear Glass" @click="onTap" />
  <GlassButton label="Tinted Glass" material="tinted" color="#2563eb" size="lg" />
  <GlassButton label="Square Corners" :radius="16" size="xl" :tint="0.3" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni/web'
const onTap = () => console.log('clicked')
</script>
```

- **Props**: `label`, `material` (`'clear' | 'tinted'`), `tint` (`0.6`), `color`, `size` (`'sm' | 'md' | 'lg' | 'xl'`), `icon`, `iconPosition`, `radius`, `round`, `swap`, `tempo`, `pull` (`true`), `disabled`, `pressed`, `formType`
- **Events**: `@click`
