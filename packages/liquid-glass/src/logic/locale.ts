import { computed, inject, provide, ref, type ComputedRef, type InjectionKey } from 'vue'

export interface GlassLocaleMessages {
  switchLabel: string
  checkboxLabel: string
  sliderLabel: string
  clearInput: string
  selectPlaceholder: string
  dialogConfirm: string
  dialogCancel: string
  actionPending: string
  actionSuccess: string
  actionError: string
  slideLabel: string
  slidePending: string
  slideSuccess: string
  slideError: string
  searchPlaceholder: string
  searchEmpty: string
  searchOpening: string
  searchSearching: string
  searchError: string
  searchClear: string
  searchExitPrefix: string
  toasterLabel: string
  toastClose: string
  toastLess: string
  toastClear: string
  popoverClose: string
  accordionClose: string
  accordionPrevious: string
  accordionNext: string
}

export type GlassLocaleName = 'zh-CN' | 'en-US'
export type GlassLocaleInput = GlassLocaleName | Partial<GlassLocaleMessages>

export const zhCN: GlassLocaleMessages = {
  switchLabel: '开关',
  checkboxLabel: '选择',
  sliderLabel: '数值',
  clearInput: '清除输入',
  selectPlaceholder: '请选择',
  dialogConfirm: '确定',
  dialogCancel: '取消',
  actionPending: '处理中',
  actionSuccess: '已完成',
  actionError: '重试',
  slideLabel: '滑动以确认',
  slidePending: '正在确认',
  slideSuccess: '已确认',
  slideError: '重试',
  searchPlaceholder: '搜索',
  searchEmpty: '没有找到匹配项',
  searchOpening: '正在打开…',
  searchSearching: '正在搜索…',
  searchError: '搜索未完成，请重试',
  searchClear: '清除搜索',
  searchExitPrefix: '退出',
  toasterLabel: '通知',
  toastClose: '关闭通知',
  toastLess: '收起',
  toastClear: '清空',
  popoverClose: '关闭',
  accordionClose: '收起',
  accordionPrevious: '上一项',
  accordionNext: '下一项',
}

export const enUS: GlassLocaleMessages = {
  switchLabel: 'Switch',
  checkboxLabel: 'Checkbox',
  sliderLabel: 'Value',
  clearInput: 'Clear input',
  selectPlaceholder: 'Select an option',
  dialogConfirm: 'Confirm',
  dialogCancel: 'Cancel',
  actionPending: 'Working',
  actionSuccess: 'Done',
  actionError: 'Retry',
  slideLabel: 'Slide to confirm',
  slidePending: 'Confirming',
  slideSuccess: 'Confirmed',
  slideError: 'Retry',
  searchPlaceholder: 'Search',
  searchEmpty: 'No results found',
  searchOpening: 'Opening…',
  searchSearching: 'Searching…',
  searchError: 'Search failed, please try again',
  searchClear: 'Clear search',
  searchExitPrefix: 'Exit ',
  toasterLabel: 'Notifications',
  toastClose: 'Close notification',
  toastLess: 'Show less',
  toastClear: 'Clear',
  popoverClose: 'Close',
  accordionClose: 'Close',
  accordionPrevious: 'Previous',
  accordionNext: 'Next',
}

const presets: Record<GlassLocaleName, GlassLocaleMessages> = {
  'zh-CN': zhCN,
  'en-US': enUS,
}

const globalLocale = ref<GlassLocaleMessages>({ ...zhCN })
const localeKey: InjectionKey<ComputedRef<GlassLocaleMessages>> = Symbol('liquid-glass-locale')

function resolveMessages(input: GlassLocaleInput, base: GlassLocaleMessages = zhCN): GlassLocaleMessages {
  if (typeof input === 'string') return { ...(presets[input] ?? zhCN) }
  return { ...base, ...input }
}

/** Set the global default locale for all Liquid Glass components. */
export function setGlassLocale(locale: GlassLocaleInput) {
  globalLocale.value = resolveMessages(locale, typeof locale === 'string' ? zhCN : globalLocale.value)
}

/** Read the current global locale messages. */
export function getGlassLocale(): GlassLocaleMessages {
  return globalLocale.value
}

/** Override locale for the current Vue component subtree. */
export function provideGlassLocale(locale: GlassLocaleInput | (() => GlassLocaleInput)) {
  const parent = inject(localeKey, undefined)
  const resolved = computed(() => {
    const value = typeof locale === 'function' ? locale() : locale
    return resolveMessages(value, parent?.value ?? globalLocale.value)
  })
  provide(localeKey, resolved)
  return resolved
}

/** Consume reactive locale messages inside a component. */
export function useGlassLocale(): ComputedRef<GlassLocaleMessages> {
  const local = inject(localeKey, undefined)
  return computed(() => local?.value ?? globalLocale.value)
}
