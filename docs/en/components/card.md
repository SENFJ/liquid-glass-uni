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

- **Props**: `material`, `tint` (`0.85`), `blur` (`3`), `radius` (`28`), `live` (`false`), `backdrop`, `backdropImage`, `optics`
