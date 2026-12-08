import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { GlassMenuEntry, GlassOption } from './items'
import type { PopupOpening, PopupFrom } from './popup'
import type { Measure } from './platform'
import type { GlassOptics } from '../render/layer'
export type SearchBudPose = { offset: number; size: number; out: number }
export const searchBudMotion: InjectionKey<(poses: SearchBudPose[]) => void> = Symbol('search buds')

export interface PopupPartState {
  pair: string
  closeId?: number
  open: boolean
  label: string
  role: 'dialog' | 'menu' | 'listbox'
  opening: PopupOpening
  from: PopupFrom
  tempo?: 'quick' | 'default'
  matchWidth: boolean
  chevron: boolean
  round: boolean
  disabled: boolean
  align: string
  over?: string
  side: string
  style: Record<string, string>
}
export const popupParts: InjectionKey<{
  state: ComputedRef<PopupPartState>
  measureAnchor: Measure
  registerBox: (part: 'anchor' | 'surface', read: Measure | undefined) => void
  toggle: () => void
  close: () => void
  triggerKey: (e: KeyboardEvent) => void
  panelKey: (e: KeyboardEvent) => void
  settled: (e: AnimationEvent) => void
  finishClosing?: (id: number) => void
}> = Symbol('glass popup')
export const dismissPopup: InjectionKey<() => void> = Symbol('dismiss glass popup')
export const menuParts: InjectionKey<{ choose: (item: GlassMenuEntry) => void }> = Symbol('glass menu')
export const radioParts: InjectionKey<{ value: Ref<string>; name: string }> = Symbol('glass radio group')
export const subParts: InjectionKey<{
  open: Ref<boolean>
  id: string
  measure: Measure
  focus: () => void
}> = Symbol('glass submenu')
export const dialogParts: InjectionKey<{
  id: string
  open: () => void
  cancel: () => void
  confirm: () => void
}> = Symbol('glass dialog')
export const toastParts: InjectionKey<{
  item: ComputedRef<import('./toast').GlassToastItem>
  close: () => void
  action: () => void | Promise<void>
  pending: Ref<boolean>
}> = Symbol('glass toast')

export const toastRegionContext: InjectionKey<{
  api: ComputedRef<import('./toast').GlassToasterApi>
  tint: ComputedRef<number>
  blur: ComputedRef<number>
  optics: ComputedRef<GlassOptics>
  side: ComputedRef<'top' | 'bottom'>
  gather: ComputedRef<boolean>
  open: ComputedRef<boolean>
  isFront: (id: string) => boolean
  notifyMove: () => void
  reportHeight: (id: string, height: number) => void
  getRegionEl: () => HTMLElement | null
}> = Symbol('glass toast region')
export type AccordionEntry = GlassOption & { content?: string }
export const accordionParts: InjectionKey<{
  pill: ComputedRef<boolean>
  pace: ComputedRef<'quick' | 'default'>
  bounce: ComputedRef<boolean>
  isOpen: (value: string) => boolean
  toggle: (item: AccordionEntry) => void
  previous: () => void
  next: () => void
  close: () => void
  register: (item: AccordionEntry) => () => void
  surface: ComputedRef<{ tint: number; blur: number; optics?: GlassOptics }>
}> = Symbol('glass accordion')
export const accordionItem: InjectionKey<{
  id: string
  registerBox: (part: 'heading' | 'panel', measure: Measure) => void
  entry: ComputedRef<AccordionEntry>
  open: ComputedRef<boolean>
}> = Symbol('glass accordion item')

export const subGroup: InjectionKey<Ref<string>> = Symbol('active sibling submenu')

export type ButtonGroupSize = 'sm' | 'md' | 'lg'
export const buttonGroupContext: InjectionKey<{
  size: ComputedRef<ButtonGroupSize>
  vertical: ComputedRef<boolean>
  disabled?: ComputedRef<boolean>
  nested: boolean
}> = Symbol('glass button group')
