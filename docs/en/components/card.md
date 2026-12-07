# GlassCard (Hold)

Frosted refracting container whose thick optical rim bends content moving behind it.

## Live Interactive Demo

<CardDemo />

## Usage

```vue
<template>
  <GlassCard :tint="0.72" :blur="4" :radius="28" live>
    <div style="padding: 24px">Refracting card content</div>
  </GlassCard>
</template>
```

- **Props**: `material`, `tint` (`0.85`), `blur` (`3`), `radius` (`28`), `live` (`false`), `backdrop`, `backdropImage`, `optics`
