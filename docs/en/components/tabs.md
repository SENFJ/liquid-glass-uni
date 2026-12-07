# GlassTabs (Travel) & Core Motion

## GlassTabs

<TabsDemo />

### Icons & Side Action (`icon` + `action`)

<TabsIconsDemo />

### Mobile Scroll Rail & Floating Dock (`scroll` / `equal` + `dark`)

<TabsMobileDemo />

- **Props**: `options`* (`Array<{ value, label, icon?, selectedIcon?, popup? }>`), `modelValue` (`null`), `label`*, `size` (`'md'`), `layout` (`'auto' | 'equal' | 'scroll'`), `dark` (`false`), `action`, `flight`, `name`
- **Events**: `@update:modelValue`, `@action`

## GlassActionButton (Merge)

<ActionButtonDemo />

- **Props**: `label`*, `action`*, `sweep`, `pendingLabel`, `successLabel`, `errorLabel`, `resetAfter` (`0`), `resetKey`, `size` (`'md'`), `material` (`'clear'`), `tint` (`0.6`), `tempo`, `disabled`
- **Events / Slots / Expose**: `@success`, `@error`; `#icon`; `{ state, reset }`

## GlassSlideToConfirm (Drag)

<SlideToConfirmDemo />

- **Props**: `action`*, `label`, `pendingLabel`, `successLabel`, `errorLabel`, `threshold` (`0.9`), `size` (`'md'`), `color` (`'#3291ff'`), `fill` (`true`), `mirror` (`false`), `hint` (`true`), `shimmer` (`true`), `resetAfter` (`0`), `resetKey`, `sweep`, `disabled`
- **Events / Slots / Expose**: `@confirm`, `@error`; `#icon`; `{ state, reset }`

## GlassBadge (Flow) & GlassButtonGroup (Share)

<BadgeDemo />

<ButtonGroupDemo />

- **`GlassBadge` Props**: `label`*, `color` (`'#3291ff'`), `dotColor`, `speed` (`0.4`), `tint` (`0.82`)
- **`GlassButtonGroup` Props**: `label`, `items`, `modelValue`, `defaultValue`, `selectable` (`true`), `orientation` (`'horizontal' | 'vertical'`), `size` (`'sm' | 'md' | 'lg'`), `material` (`'tinted' | 'clear'`), `tint`, `color`, `iconOnly`, `disabled`, `loop` (`true`), `tempo`; Events: `@update:modelValue`, `@action`
- **`GlassButtonGroup` Sub-components**: `GlassButtonGroupItem` (`label`, `icon`, `iconOnly`, `reveal`: `boolean | string`, `selected`, `tabindex`, `disabled`), `GlassButtonGroupSeparator` (`vertical`), `GlassButtonGroupText` (`text`)
