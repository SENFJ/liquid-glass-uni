// Vue 3 / uni-app port of bilalgursen/liquid-glass at 240f035 (MIT).
// Supports uni-app (H5, iOS App, Android App, WeChat Mini Program) and pure Vue 3 Web.
// Use the option arrays for standard controls, or the named parts in the anchor, surface and content slots.
import type { App } from 'vue'
import './static/theme.css'
import { setGlassLocale, type GlassLocaleInput } from './logic/locale'
import { setGlassTempo, type GlassTempo } from './render/engine'

export { default as GlassAccordion } from './components/GlassAccordion.vue'
export { default as GlassActionButton } from './components/GlassActionButton.vue'
export { default as GlassBadge } from './components/GlassBadge.vue'
export { default as GlassButton } from './components/GlassButton.vue'
export { default as GlassButtonGroup } from './components/GlassButtonGroup.vue'
export { default as GlassCard } from './components/GlassCard.vue'
export { default as GlassCheckbox } from './components/GlassCheckbox.vue'
export { default as GlassDialog } from './components/GlassDialog.vue'
export { default as GlassDropdownMenu } from './components/GlassDropdownMenu.vue'
export { default as GlassIcon } from './components/GlassIcon.vue'
export { default as Icon } from './components/GlassIcon.vue'
export { default as GlassInput } from './components/GlassInput.vue'
export { default as GlassLayer } from './components/GlassLayer.vue'
export { default as GlassLens } from './components/GlassLens.vue'
export { default as GlassMenu } from './components/GlassMenu.vue'
export { default as GlassPopover } from './components/GlassPopover.vue'
export { default as GlassPopup } from './components/GlassPopup.vue'
export { default as GlassPopupAnchor } from './components/GlassPopupAnchor.vue'
export { default as GlassPopupSurface } from './components/GlassPopupSurface.vue'
export { default as GlassPopupText } from './components/GlassPopupText.vue'
export { default as GlassRangeSlider } from './components/GlassRangeSlider.vue'
export { default as GlassReveal } from './components/GlassReveal.vue'
export { default as GlassSearch } from './components/GlassSearch.vue'
export { default as GlassSelect } from './components/GlassSelect.vue'
export { default as GlassSlideToConfirm } from './components/GlassSlideToConfirm.vue'
export { default as GlassStyles } from './components/GlassStyles.vue'
export { default as GlassSwap } from './components/GlassSwap.vue'
export { default as GlassSweepHost } from './components/GlassSweepHost.vue'
export { default as GlassSwitch } from './components/GlassSwitch.vue'
export { default as GlassTabs } from './components/GlassTabs.vue'
export { default as GlassToast } from './components/GlassToast.vue'
export { default as GlassToaster } from './components/GlassToaster.vue'
export { default as RangeSlider } from './components/GlassRangeSlider.vue'
export { default as Switch } from './components/GlassSwitch.vue'
export { default as Checkbox } from './components/GlassCheckbox.vue'

export { createGlassToaster, toast } from './logic/toast'
export type {
  CreateGlassToasterOptions,
  GlassToastActionConfig,
  GlassToastCancelConfig,
  GlassToastItem,
  GlassToastKind,
  GlassToastOptions,
  GlassToastPromiseResult,
  GlassToasterApi,
} from './logic/toast'
export { glassSweep } from './logic/sweep'
export { useGlassPopup } from './logic/popup'
export { popupParts as GlassPopupContext } from './logic/parts'
export type { GlassMenuEntry, GlassOption, GlassSearchItem, GlassSearchLayer } from './logic/items'
export type { GlassLayerProps, GlassMaterial, GlassDroplet, GlassOptics } from './render/layer'
export type { IconName } from './render/controls/icons'

export { default as GlassButtonGroupItem } from './components/GlassButtonGroupItem.vue'
export { default as GlassButtonGroupSeparator } from './components/GlassButtonGroupSeparator.vue'
export { default as GlassButtonGroupText } from './components/GlassButtonGroupText.vue'
export { default as GlassInputError } from './components/GlassInputError.vue'

export { glassTempo, setGlassTempo, QUICK, SPRINGS, TEMPO_CSS, type GlassTempo } from './render/engine'
export { PALETTES, type PaletteName, type Palette, type WaveStyle } from './render/glass-wave-model'
export { SWEEP, type SweepFrom, type SweepLook, type SweepWave } from './render/sweep-tuning'
export { useGlassTempo } from './logic/tempo'
export type { GlassActionSweep } from './logic/sweep'

// #ifdef H5
export { GLASS_CSS, followGlass, lightGlass } from './render/layer'
export { sweepPage, sweepFrom, warmSweep, pullPage, SWEEP_CSS, type SweepOptions } from './render/glass-sweep'
export { WaveRenderer } from './render/glass-wave-renderer'
export { installGlassStyles } from './render/host'
// #endif

export { default as GlassAccordionClose } from './components/GlassAccordionClose.vue'
export { default as GlassAccordionContent } from './components/GlassAccordionContent.vue'
export { default as GlassAccordionItem } from './components/GlassAccordionItem.vue'
export { default as GlassAccordionList } from './components/GlassAccordionList.vue'
export { default as GlassAccordionNext } from './components/GlassAccordionNext.vue'
export { default as GlassAccordionPrevious } from './components/GlassAccordionPrevious.vue'
export { default as GlassAccordionTrigger } from './components/GlassAccordionTrigger.vue'
export { default as GlassDialogClose } from './components/GlassDialogClose.vue'
export { default as GlassDialogContent } from './components/GlassDialogContent.vue'
export { default as GlassDialogDescription } from './components/GlassDialogDescription.vue'
export { default as GlassDialogFooter } from './components/GlassDialogFooter.vue'
export { default as GlassDialogIcon } from './components/GlassDialogIcon.vue'
export { default as GlassDialogTitle } from './components/GlassDialogTitle.vue'
export { default as GlassDialogTrigger } from './components/GlassDialogTrigger.vue'
export { default as GlassMenuCheckboxItem } from './components/GlassMenuCheckboxItem.vue'
export { default as GlassMenuGroup } from './components/GlassMenuGroup.vue'
export { default as GlassMenuItem } from './components/GlassMenuItem.vue'
export { default as GlassMenuLabel } from './components/GlassMenuLabel.vue'
export { default as GlassMenuRadioGroup } from './components/GlassMenuRadioGroup.vue'
export { default as GlassMenuRadioItem } from './components/GlassMenuRadioItem.vue'
export { default as GlassMenuSeparator } from './components/GlassMenuSeparator.vue'
export { default as GlassMenuShortcut } from './components/GlassMenuShortcut.vue'
export { default as GlassMenuSub } from './components/GlassMenuSub.vue'
export { default as GlassMenuSubContent } from './components/GlassMenuSubContent.vue'
export { default as GlassMenuSubTrigger } from './components/GlassMenuSubTrigger.vue'
export { default as GlassPopoverClose } from './components/GlassPopoverClose.vue'
export { default as GlassPopoverDescription } from './components/GlassPopoverDescription.vue'
export { default as GlassPopoverTitle } from './components/GlassPopoverTitle.vue'
export { default as GlassPopupContent } from './components/GlassPopupContent.vue'
export { default as GlassPopupTrigger } from './components/GlassPopupTrigger.vue'
export { default as GlassToastAction } from './components/GlassToastAction.vue'
export { default as GlassToastClose } from './components/GlassToastClose.vue'
export { default as GlassToastDescription } from './components/GlassToastDescription.vue'
export { default as GlassToastTitle } from './components/GlassToastTitle.vue'
export { default as GlassMenuTrigger } from './components/GlassPopupTrigger.vue'
export { default as GlassDropdownMenuTrigger } from './components/GlassPopupTrigger.vue'
export { default as GlassPopoverTrigger } from './components/GlassPopupTrigger.vue'
export { default as GlassMenuContent } from './components/GlassPopupContent.vue'
export { default as GlassDropdownMenuContent } from './components/GlassPopupContent.vue'
export { default as GlassPopoverContent } from './components/GlassPopupContent.vue'
export { default as GlassDropdownMenuSeparator } from './components/GlassMenuSeparator.vue'
export { default as GlassDropdownMenuItem } from './components/GlassMenuItem.vue'

// Cross-platform helpers
export { useGlassAndroidBack, onGlassWindowResize, glassWindow } from './logic/platform'
export type { Box, Measure } from './logic/platform'
export { useGlassBackdrop, useGlassPicture } from './logic/backdrop'

// i18n / Locale helpers (Chinese default + English preset + custom overrides)
export {
  zhCN,
  enUS,
  setGlassLocale,
  getGlassLocale,
  provideGlassLocale,
  useGlassLocale,
} from './logic/locale'
export type { GlassLocaleMessages, GlassLocaleName, GlassLocaleInput } from './logic/locale'

export interface LiquidGlassPluginOptions {
  locale?: GlassLocaleInput
  tempo?: GlassTempo
}

/** Optional Vue plugin to configure global locale and animation tempo on app boot. */
export function createLiquidGlass(options: LiquidGlassPluginOptions = {}) {
  return {
    install(_app: App) {
      if (options.locale) setGlassLocale(options.locale)
      if (options.tempo) setGlassTempo(options.tempo)
    },
  }
}
