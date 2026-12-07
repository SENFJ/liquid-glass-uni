# Dark Mode, i18n & Tempo

## Unified Dark Mode & Theme Tokens

`liquid-glass-uni` ships with `--lg-*` CSS variables (`src/static/theme.css`, automatically bundled in `liquid-glass-uni/web/style.css`). Adding `.dark`, `[data-theme="dark"]`, or `.lg-theme-dark` to `<html>` or any ancestor switches buttons, cards, inputs, dialogs, popovers, accordions, and controls cleanly to dark glass surfaces.

```css
:root {
  --lg-accent: #3478f6;
  --lg-ink: #1d1d1f;
  --lg-surface-bg: rgba(255, 255, 255, 0.72);
}
```

## i18n (`zh-CN` & `en-US`)

```ts
import { setGlassLocale, provideGlassLocale } from 'liquid-glass-uni/web'

// Global switch
setGlassLocale('en-US')

// Partial custom override
setGlassLocale({ dialogConfirm: 'Apply', slideLabel: 'Slide to unlock' })

// Subtree-only override inside setup()
provideGlassLocale('en-US')
```

## Animation Tempo (`default` | `quick`)

```ts
import { setGlassTempo } from 'liquid-glass-uni/web'

setGlassTempo('quick')
```

Components that support per-component `:tempo="'default' | 'quick'"` overrides (inheriting `setGlassTempo()` when omitted):
`GlassActionButton`, `GlassSelect`, `GlassDropdownMenu`, `GlassMenu`, `GlassPopover`, `GlassPopup`, `GlassAccordion`, `GlassSwap`.
