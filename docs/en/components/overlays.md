# Overlays, Accordion, Toast & Sweep

## GlassDialog

<DialogDemo />

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` / `defaultOpen` | `boolean` | `false` | Open state (`v-model` or uncontrolled) |
| `title` / `description` / `triggerLabel` | `string` | — | Shorthand heading, copy, and trigger button label |
| `variant` / `alert` / `modal` / `inline` | `'modal' \| 'alert'` / `boolean` | `'modal'` / `false` / `true` / `false` | Dismiss rules, focus-trap backdrop, and inline mounting |
| `destructive` / `confirmLabel` / `cancelLabel` | `boolean` / `string` | `false` / i18n | Default action styling and labels |
| `dim` / `tint` / `blur` / `optics` | `number` / `GlassOptics` | `0.3` / `0.6` / `10.25` | Backdrop dimness and frosted glass optics |

- **Events / Expose**: `@update:modelValue`, `@confirm`, `@cancel`; `{ open, close }`
- **Sub-components**: `GlassDialogTrigger`, `GlassDialogContent`, `GlassDialogIcon` (`name`, `size=24`), `GlassDialogTitle`, `GlassDialogDescription`, `GlassDialogFooter` (`stack`), `GlassDialogClose` (`variant`: `'quiet' | 'solid' | 'destructive'`, `action`: `'confirm' | 'cancel' | (() => unknown)`, `onAction`)

## GlassPopover

<PopoverDemo />

- **Props**: `label`*, `title`, `description`, `showClose` (`true`), `modelValue`, `defaultOpen`, `side` (`'bottom'`), `from` (`'bottom'`), `align` (`'center'`), `over` (`'center'`), `width` (`252`), `tempo`, `disabled`
- **Expose / Sub-components**: `{ open, close }`; `GlassPopoverTrigger`, `GlassPopoverContent`, `GlassPopoverTitle`, `GlassPopoverDescription`, `GlassPopoverClose` (`variant`: `'quiet' | 'solid'`, `size`)

## GlassDropdownMenu

<DropdownMenuDemo />

- **Props**: `label`*, `items` (`GlassMenuEntry[]`), `modelValue`, `defaultOpen`, `align` (`'start'`), `from` (`'top'`), `over` (`'center' | 'edge'` for morph mode), `width` (`218`), `tempo`, `disabled`
- **Events / Sub-components**: `@update:modelValue`, `@select`; `GlassDropdownMenuTrigger`, `GlassDropdownMenuContent`, `GlassDropdownMenuItem`, `GlassDropdownMenuSeparator` (interoperable with all `GlassMenu*` primitives)

## GlassAccordion

<AccordionDemo />

- **Props**: `items`, `modelValue`, `defaultValue`, `multiple`, `collapsible` (`true`), `variant` (`'pills' | 'tiles'`), `bounce` (`true`), `tint` (`0.6`), `blur` (`10.25`), `optics`, `tempo`
- **Expose / Sub-components**: `{ previous, next, close }`; `GlassAccordionList`, `GlassAccordionItem`, `GlassAccordionTrigger`, `GlassAccordionContent`, `GlassAccordionPrevious`, `GlassAccordionNext`, `GlassAccordionClose`

## GlassToast & GlassSweep

<ToastDemo />

<ToastTypesDemo />

<ToastCustomDemo />

<SweepDemo />

- **`GlassToaster` Props**: `toaster`, `side` (`'top'`), `align` (`'end'`), `maxVisible` (`3`), `expanded` (`false`), `offset` (`16`), `label`, `title`, `labels` (`{ less?, clear? }`), `tint` (`0.6`), `blur` (`10.25`), `optics`, `gather` (`true`)
- **`GlassToast` & Sub-components**: `GlassToast` (`item`*, `api`, `front=null`, `icon`, `tint`, `blur`, `optics`; `#icon`, `#default`), `GlassToastTitle`, `GlassToastDescription`, `GlassToastAction`, `GlassToastClose`
- **Imperative `toast` / `createGlassToaster`**: `show`, `success`, `info`, `warning`, `error`, `loading`, `promise`, `dismiss`, `pause`, `resume`, `pauseAll`, `resumeAll`
- **`glassSweep(control, work, change, from = 'bottom', look = 'wave')`**: full-page optical wave transition (`<GlassSweepHost />` required on App-Plus / WeChat Mini Program)
