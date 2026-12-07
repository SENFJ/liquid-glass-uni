# GlassMenu (Grow) & GlassLens

## GlassMenu

Unlike `GlassDropdownMenu`, `GlassMenu` uses `opening="grow"` so the trigger's own glass pours down into the menu and supports nested submenus (`GlassMenuSub`), checkboxes (`GlassMenuCheckboxItem`), radio groups (`GlassMenuRadioGroup`), and `destructive` actions.

<MenuDemo />

## GlassLens (Custom Building Block)

Drop `<GlassLens :value="plan" />` inside any custom `radiogroup` or `tablist` with a `data-glass-highlight` indicator to attach the refracting lens to your own markup.

<LensDemo />
