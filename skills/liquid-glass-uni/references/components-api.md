# Liquid Glass Uni — Component & API Quick Reference

## Entrypoints
- uni-app: `liquid-glass-uni` (or `liquid-glass-uni/uni`)
- Pure Vue 3 Web: `liquid-glass-uni/web` + `liquid-glass-uni/web/style.css`

## Core Interaction Components (Verbs)

| Component | Key Props | Key Events / Expose |
| --- | --- | --- |
| `GlassButton` | `label`, `material` (`clear`/`tinted`), `tint` (`0.6`), `color`, `size` (`sm`/`md`/`lg`/`xl`), `icon`, `iconPosition`, `radius`, `swap`, `tempo`, `pull`, `disabled`, `formType` | `@click` |
| `GlassActionButton` | `label`*, `action`* (`() => unknown`), `sweep`, `pendingLabel`, `successLabel`, `errorLabel`, `resetAfter`, `resetKey`, `size`, `material`, `tint`, `tempo` (`default`/`quick`), `disabled` | `@success`, `@error`, expose `{ state, reset }` |
| `GlassTabs` | `options`*, `modelValue`, `label`*, `size` (`sm`/`md`/`lg`), `layout` (`auto`/`equal`/`scroll`), `dark`, `action`, `name` | `@update:modelValue`, `@action` |
| `GlassBadge` | `label`*, `color` (`#3291ff`), `dotColor`, `speed` (`0.4`), `tint` (`0.82`) | — |
| `GlassSlideToConfirm` | `action`*, `label`, `pendingLabel`, `successLabel`, `errorLabel`, `threshold` (`0.9`), `size` (`sm`/`md`/`lg`/`xl`), `color`, `fill`, `hint`, `shimmer`, `resetAfter`, `sweep`, `disabled` | `@confirm`, `@error`, expose `{ state, reset }` |
| `GlassCard` | `material`, `tint` (`0.85`), `blur` (`3`), `radius` (`28`), `live`, `backdrop`, `backdropImage`, `optics` | default slot |
| `GlassButtonGroup` | `label`*, `items`, `modelValue`, `selectable` (`true`), `orientation` (`horizontal`/`vertical`), `iconOnly` | `@update:modelValue`, `@action` |

## Form & Control Components

| Component | Key Props | Key Events / Expose |
| --- | --- | --- |
| `GlassSwitch` (alias `Switch`) | `modelValue`, `defaultChecked`, `label`, `description`, `size`, `color`, `labelSide`, `disabled` | `@update:modelValue`, `@change` |
| `GlassCheckbox` (alias `Checkbox`) | `modelValue`, `defaultChecked` (`false`), `label`, `description`, `shape` (`rounded`/`circle`), `size`, `color`, `disabled` | `@update:modelValue`, `@change` |
| `GlassRangeSlider` (alias `RangeSlider`) | `modelValue`, `defaultValue` (`50`), `min` (`0`), `max` (`100`), `step` (`1`), `label`, `showValue`, `size`, `color`, `disabled` | `@update:modelValue`, `@change` |
| `GlassInput` | `modelValue`, `label`, `placeholder`, `start`, `end`, `type`, `password`, `clearable` (`true`), `error`, `check`, `shake` (`true`), `size`, `shadow` (`true`), `material`, `tint` (`0.74`), `blur` (`3.5`), `optics`, `disabled` | `@update:modelValue`, `@clear`, `@confirm`, `@blur`; expose `{ focus, validate, clear }` |
| `GlassSelect` | `options`*, `modelValue`, `label`, `placeholder`, `disabled`, `tempo`, `name` | `@update:modelValue`, `@change` |
| `GlassSearch` | `layers`*, `label`*, `modelValue`, `placeholder`, `layersAfter` (`2000`), `arrive`, `tempo`, `limit` (`50`), `empty`, `action`, `shadow` (`true`), `material`, `tint`, `blur`, `optics` | `@update:modelValue`, `@layer-change`, `@select`, `@error` |

## Overlays, Accordion, Toast & Sweep

| Component / API | Usage |
| --- | --- |
| `GlassDialog` | Props: `modelValue`, `title`, `description`, `triggerLabel`, `variant` (`modal`/`alert`), `alert`, `destructive`, `confirmLabel`, `cancelLabel`, `dim`, `tint`, `blur`. Events: `@confirm`, `@cancel`. Expose: `{ open, close }`. |
| `GlassPopover` | Props: `label`*, `title`, `description`, `showClose` (`true`), `modelValue`, `align`, `width`, `from`, `over`, `side`, `tempo`. Default slot overrides shortcut content (`<GlassPopoverTitle />`, `<GlassPopoverDescription />`, `<GlassPopoverClose />`). |
| `GlassDropdownMenu` | Props: `label`*, `items: GlassMenuEntry[]`, `modelValue`, `align`, `width`, `from`, `over`, `tempo`. Event: `@select`. |
| `GlassMenu` | Grow-opening menu (`opening="grow"`): `label`*, `items` (supports nested `children`, `checkbox`, `radio`, `separator`, `destructive`), `align`, `width`, `tempo`. Also supports composable `GlassMenuGroup`, `GlassMenuCheckboxItem`, `GlassMenuRadioGroup/Item`, `GlassMenuSub/SubTrigger/SubContent`, `GlassMenuItem[destructive]`. |
| `GlassLens` | Custom segmented-control lens building block: `<GlassLens :value="current" @select="..." />` inside `data-glass-host` with `role="radio"` and `data-glass-highlight`. |
| `GlassAccordion` | Props: `items`, `modelValue`, `multiple`, `collapsible`, `variant` (`pills`/`tiles`), `bounce`, `tempo`. Expose: `{ previous, next, close }`. |
| `GlassToaster` + `toast` | Mount `<GlassToaster side="top" align="end" />`; call `toast.show()`, `toast.success()`, `toast.error()`, `toast.promise()`, `toast.dismiss()`, or `createGlassToaster()`. |
| `GlassSweepHost` + `glassSweep()` | Mount `<GlassSweepHost />` on App / WeChat pages; call `glassSweep(origin, promise, changeFn, from, look)` or pass `:sweep` to `GlassActionButton` / `GlassSlideToConfirm`. |

## Composables & Helpers
- `createLiquidGlass({ locale, tempo })` — Optional Vue plugin
- `setGlassLocale(input)` / `provideGlassLocale(input)` / `useGlassLocale()` / `zhCN` / `enUS`
- `setGlassTempo('default' | 'quick')` / `glassTempo()` / `useGlassTempo()`
- `useGlassBackdrop()` — WeChat backdrop sampler registration (safe no-op elsewhere)
- `useGlassAndroidBack()` — Android hardware back overlay stack (safe no-op elsewhere)
- `onGlassWindowResize(fn)` / `glassWindow()` — Cross-platform window resize & viewport info
