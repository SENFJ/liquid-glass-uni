# GlassCard (Hold)

Frosted refracting container whose thick optical rim bends content moving behind it.

## Live Moving Backdrop Demo

Two colour pill rows slide behind the cards; with `live` enabled, the rims bend and frost the moving colours in real time:

<CardDemo />

## Home Screen Widgets (Static Backdrop)

Over a still wallpaper, omit `live` so the glass repaints only when layout changes and stays idle at rest:

<CardWidgetsDemo />

## Usage

```vue
<template>
  <GlassCard :tint="0.72" :blur="4" :radius="28" live>
    <div style="padding: 24px">Refracting card content</div>
  </GlassCard>
</template>
```

## Props & Slots

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `material` | `'clear' \| 'tinted'` | `'clear'` | Clear refracting glass or tinted glass |
| `tint` | `number` | `0.85` (dark `0.62`) | Frosted tint coverage (`0–1`) |
| `blur` | `number` | `3` | Backdrop blur radius (px) |
| `radius` | `number` | `28` | Card border radius (px) |
| `live` | `boolean` | `false` | Continuously sample animated/scrolling backdrop |
| `backdrop` / `backdropImage` | `string` | — | Explicit backdrop selector or WeChat static image |
| `optics` | `GlassOptics` | — | Optical overrides (dispersion, bend depth, dark theme) |

- **Slots**: `#default`
