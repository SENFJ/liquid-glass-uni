# Form Controls & Inputs

## GlassSwitch

<SwitchDemo />

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` / `defaultChecked` | `boolean` | `false` | Checked state (`v-model` or uncontrolled) |
| `label` / `description` | `string` | i18n | Primary label and helper copy |
| `size` / `color` / `labelSide` | `'sm' \| 'md' \| 'lg'` / `string` / `'left' \| 'right'` | `'md'` / `'#3478f6'` / `'right'` | Size, active fill color, and label side |
| `lensScale` / `refraction` / `knobBounce` | `number` | — | Optical lens scale, refraction, and spring bounce |
| `name` / `disabled` | `string` / `boolean` | — / `false` | Hidden input field name and disabled state |

- **Events**: `@update:modelValue`, `@change` (also exported as `Switch`)

## GlassCheckbox

<CheckboxDemo />

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` / `defaultChecked` | `boolean` | `false` | Checked state |
| `label` / `description` | `string` | i18n | Label and helper copy |
| `shape` / `size` / `color` | `'rounded' \| 'circle'` / `'sm' \| 'md' \| 'lg'` / `string` | `'rounded'` / `'md'` / `'#3478f6'` | Visual style and accent color |
| `swell` / `name` / `disabled` | `number` / `string` / `boolean` | — / — / `false` | Press swell, form field name, and disabled state |

- **Events**: `@update:modelValue`, `@change` (also exported as `Checkbox`)

## GlassRangeSlider

<SliderDemo />

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `modelValue` / `defaultValue` | `number` | `50` | Current numeric value |
| `min` / `max` / `step` | `number` | `0` / `100` / `1` | Range bounds and step increment |
| `label` / `showValue` / `size` / `color` | `string` / `boolean` / `'sm' \| 'md' \| 'lg' \| 'xl'` / `string` | i18n / `true` / `'md'` / `'#3478f6'` | Display label, readout, track size, and fill |
| `restFrost` / `refraction` / `dispersion` / `rimIntensity` / `magnification` | `number` | — | Optical shader tuning |
| `motionStretch` / `motionSmoothing` / `pressSpeed` / `pressBounce` | `number` | — | Velocity stretch and press physics |
| `name` / `disabled` | `string` / `boolean` | — / `false` | Hidden input name and disabled state |

- **Events**: `@update:modelValue`, `@change` (also exported as `RangeSlider`)

## GlassInput, GlassSelect & GlassSearch

<InputDemo />

<SelectDemo />

<SearchDemo />

### API Summary

| Component | Key Props / Defaults | Sub-components / Events / Expose |
| --- | --- | --- |
| `GlassInput` | `modelValue`, `defaultValue`, `label`, `placeholder`, `start`, `end`, `name`, `type` (`'text' \| 'email' \| 'url' \| 'search' \| 'tel' \| 'number' \| 'digit' \| 'idcard' \| 'password'`), `password`, `disabled`, `readOnly`, `maxlength` (`-1`), `clearable` (`true`), `clearLabel`, `error`, `check`, `shake` (`true`), `hideErrorAfter` (`2000`), `size` (`'md'`), `shadow` (`true`), `material` (`'clear'`), `tint` (`0.74`), `blur` (`3.5`), `optics` | Sub-component: `GlassInputError` (`id`, `message`, `hideAfter=2000`, `triggerKey=0`, `@shown-change`); Events: `@update:modelValue`, `@clear`, `@confirm`, `@blur`, `@error-shown-change`; Slots: `#start`, `#end`; Expose: `{ focus, validate, clear }` |
| `GlassSelect` | `options`* (`GlassOption[]`), `modelValue`, `defaultValue`, `label`, `placeholder`, `tempo`, `disabled`, `name` | Events: `@update:modelValue`, `@change` |
| `GlassSearch` | `layers`* (`GlassSearchLayer[]`), `label`*, `modelValue`, `defaultLayer`, `placeholder`, `empty`, `layersAfter` (`2000`), `limit` (`50`), `action` / `onAction`, `arrive`, `tempo`, `shadow` (`true`), `material` (`'clear'`), `tint` (`0.74`), `blur` (`3.5`), `optics` | Events: `@update:modelValue`, `@layer-change`, `@select`, `@error`; Expose: `{ focus, clear, close, setLayer }` |
