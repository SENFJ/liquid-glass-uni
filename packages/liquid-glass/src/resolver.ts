/**
 * Zero-dependency component auto-import resolver for `unplugin-vue-components`.
 * Safe to import directly inside `vite.config.ts` (Node ESM) without pulling in Vue SFCs or DOM code.
 */

export const LIQUID_GLASS_COMPONENTS = [
  'GlassAccordion',
  'GlassAccordionClose',
  'GlassAccordionContent',
  'GlassAccordionItem',
  'GlassAccordionList',
  'GlassAccordionNext',
  'GlassAccordionPrevious',
  'GlassAccordionTrigger',
  'GlassActionButton',
  'GlassBadge',
  'GlassButton',
  'GlassButtonGroup',
  'GlassButtonGroupItem',
  'GlassButtonGroupSeparator',
  'GlassButtonGroupText',
  'GlassCard',
  'GlassCheckbox',
  'GlassDialog',
  'GlassDialogClose',
  'GlassDialogContent',
  'GlassDialogDescription',
  'GlassDialogFooter',
  'GlassDialogIcon',
  'GlassDialogTitle',
  'GlassDialogTrigger',
  'GlassDropdownMenu',
  'GlassDropdownMenuContent',
  'GlassDropdownMenuItem',
  'GlassDropdownMenuSeparator',
  'GlassDropdownMenuTrigger',
  'GlassIcon',
  'GlassInput',
  'GlassInputError',
  'GlassLayer',
  'GlassLens',
  'GlassMenu',
  'GlassMenuCheckboxItem',
  'GlassMenuContent',
  'GlassMenuGroup',
  'GlassMenuItem',
  'GlassMenuLabel',
  'GlassMenuRadioGroup',
  'GlassMenuRadioItem',
  'GlassMenuSeparator',
  'GlassMenuShortcut',
  'GlassMenuSub',
  'GlassMenuSubContent',
  'GlassMenuSubTrigger',
  'GlassMenuTrigger',
  'GlassPopover',
  'GlassPopoverClose',
  'GlassPopoverContent',
  'GlassPopoverDescription',
  'GlassPopoverTitle',
  'GlassPopoverTrigger',
  'GlassPopup',
  'GlassPopupAnchor',
  'GlassPopupContent',
  'GlassPopupSurface',
  'GlassPopupText',
  'GlassPopupTrigger',
  'GlassRangeSlider',
  'GlassReveal',
  'GlassSearch',
  'GlassSelect',
  'GlassSlideToConfirm',
  'GlassStyles',
  'GlassSwap',
  'GlassSweepHost',
  'GlassSwitch',
  'GlassTabs',
  'GlassToast',
  'GlassToastAction',
  'GlassToastClose',
  'GlassToastDescription',
  'GlassToastTitle',
  'GlassToaster',
] as const

export const LIQUID_GLASS_COMPONENT_ALIASES = ['Checkbox', 'Icon', 'RangeSlider', 'Switch'] as const

export type LiquidGlassComponentName = (typeof LIQUID_GLASS_COMPONENTS)[number]
export type LiquidGlassComponentAlias = (typeof LIQUID_GLASS_COMPONENT_ALIASES)[number]

export interface LiquidGlassResolverOptions {
  /**
   * Package entry target:
   * - `'web'` (default): imports from `'liquid-glass-uni/web'` (pure Vue 3 Web)
   * - `'uni'`: imports from `'liquid-glass-uni'` (uni-app source with `#ifdef` directives)
   */
  target?: 'web' | 'uni'
  /**
   * Automatically attach `'liquid-glass-uni/web/style.css'` as sideEffects when `target === 'web'`.
   * Set to `false` if you import the stylesheet once manually in `main.ts`.
   * @default true
   */
  importStyle?: boolean
  /**
   * Also resolve shorthand aliases (`Switch`, `Checkbox`, `RangeSlider`, `Icon`).
   * Disabled by default to avoid colliding with other component libraries.
   * @default false
   */
  aliases?: boolean
  /**
   * Component names to skip during auto-resolution.
   */
  exclude?: string[]
}

export interface LiquidGlassResolveResult {
  name: string
  from: string
  sideEffects?: string | string[]
}

export interface LiquidGlassComponentResolver {
  type: 'component'
  resolve: (name: string) => LiquidGlassResolveResult | undefined
}

const CORE_SET = new Set<string>(LIQUID_GLASS_COMPONENTS)
const ALIAS_SET = new Set<string>(LIQUID_GLASS_COMPONENT_ALIASES)

/**
 * Create an `unplugin-vue-components` resolver for `liquid-glass-uni`.
 *
 * @example
 * ```ts
 * // vite.config.ts
 * import Components from 'unplugin-vue-components/vite'
 * import { LiquidGlassResolver } from 'liquid-glass-uni/resolver'
 *
 * export default defineConfig({
 *   plugins: [vue(), Components({ resolvers: [LiquidGlassResolver()] })],
 * })
 * ```
 */
export function LiquidGlassResolver(options: LiquidGlassResolverOptions = {}): LiquidGlassComponentResolver {
  const { target = 'web', importStyle = true, aliases = false, exclude = [] } = options
  const excluded = new Set(exclude)
  const from = target === 'uni' ? 'liquid-glass-uni' : 'liquid-glass-uni/web'
  const sideEffects = target === 'web' && importStyle ? 'liquid-glass-uni/web/style.css' : undefined

  return {
    type: 'component',
    resolve(name: string) {
      if (excluded.has(name)) return undefined
      if (CORE_SET.has(name) || (aliases && ALIAS_SET.has(name))) {
        return sideEffects ? { name, from, sideEffects } : { name, from }
      }
      return undefined
    },
  }
}

export default LiquidGlassResolver
