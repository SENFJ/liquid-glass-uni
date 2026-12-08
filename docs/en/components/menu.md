# GlassMenu (Grow) & GlassLens

## GlassMenu

Unlike `GlassDropdownMenu`, `GlassMenu` uses `opening="grow"` so the trigger's own glass pours down into the menu and supports nested submenus (`GlassMenuSub`), checkboxes (`GlassMenuCheckboxItem`), radio groups (`GlassMenuRadioGroup`), and `destructive` actions.

<MenuBasicDemo />

<MenuDemo />

### Props & Sub-components

| Component | Props / Defaults | Events / Slots |
| --- | --- | --- |
| `GlassMenu` | `label`*, `items` (`GlassMenuEntry[]`), `modelValue`, `defaultOpen`, `align` (`'start'`), `width` (`235`), `tempo`, `disabled` | `@update:modelValue`, `@select`, `@check`; `#default`, `#trigger`, `#anchor`, `#surface` |
| `GlassMenuTrigger` / `GlassMenuContent` | `label?` (aliases of `GlassPopupTrigger` / `GlassPopupContent`) | `#default` |
| `GlassMenuItem` | `value`*, `label`, `description`, `icon`, `shortcut`, `destructive`, `checked`, `disabled`, `role` | `@select(value)`; `#default`, `#end` |
| `GlassMenuCheckboxItem` | `value`*, `label`*, `modelValue`, `defaultChecked`, `disabled` | `@update:modelValue(checked)`; `#default` |
| `GlassMenuRadioGroup` / `GlassMenuRadioItem` | `modelValue`, `defaultValue`, `label`, `name` / `value`*, `label`*, `disabled` | `@update:modelValue(value)`; `#default` |
| `GlassMenuSub` / `SubTrigger` / `SubContent` | `modelValue`, `defaultOpen`, `disabled` / `label`*, `disabled` / `label`, `width` (`216`), `sideOffset` (`14`), `alignOffset` (`-6`) | `@update:modelValue(open)`; `#default` |
| `GlassMenuGroup` / `Label` / `Separator` / `Shortcut` | `text?` | `#default` |

## GlassLens (Custom Building Block)

Drop `<GlassLens :value="plan" />` inside any custom `radiogroup` or `tablist` with a `data-glass-highlight` indicator to attach the refracting lens to your own markup.

<LensDemo />

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string \| null` | `undefined` | Selected option key driving the elastic lens travel |
| `@select` | `(key: string) => void` | — | Emitted when the user drags and releases the lens on an option |
