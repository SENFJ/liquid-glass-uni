# GlassButton (Press)

Clear or tinted refracting glass button that swells under contact, bends light and hairlines along its rim, and follows elastic drag pull.

## Crystal Refraction & Live Controls

<ButtonDemo />

## Material, Tint Scale & Sizes

<ButtonPropsDemo />

## Adaptive Dark Scrim Contrast

<ButtonScrimDemo />

## Custom Corners & Edge Refraction

<ButtonCornersDemo />

## Elastic Pull & Droplet Fusion

<ButtonPullDemo />

## Usage

```vue
<template>
  <GlassButton label="Clear Glass" :tint="0.35" @click="onTap" />
  <GlassButton label="Brand Primary" material="tinted" color="#0071e3" size="lg" />
  <GlassButton label="Create App" :radius="14" size="lg" :tint="0.24" />
</template>

<script setup lang="ts">
import { GlassButton } from 'liquid-glass-uni/web'
const onTap = () => console.log('clicked')
</script>
```

## Props, Events & Slots

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | — | Button label and accessible `aria-label` |
| `material` | `'clear' \| 'tinted'` | `'clear'` | Refracting clear glass or tinted glass |
| `tint` | `number` | `0.6` | Surface tint coverage (`0–1`) |
| `color` | `string` | — | Custom tint color (light hues auto-contrast text and rim) |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl'` | `'md'` | Button height (`32 / 40 / 48 / 64px`) |
| `icon` / `iconPosition` | `IconName` / `'start' \| 'end'` | — / `'end'` | Built-in icon and placement |
| `radius` / `round` | `number` / `boolean` | pill / `false` | Custom corner radius (px) or circular icon button |
| `swap` / `tempo` | `boolean` / `'default' \| 'quick'` | `true` / global | Word-blur `GlassSwap` label transition and motion pace |
| `pull` | `boolean` | `true` | Elastic 360° pointer drag pull and neighbor fusion |
| `disabled` / `pressed` / `formType` | `boolean` / `boolean` / `'submit' \| 'reset'` | `false` / — / — | Interactive and form button states |

- **Events**: `@click(event)`
- **Slots**: `#start`, `#default`, `#end`
