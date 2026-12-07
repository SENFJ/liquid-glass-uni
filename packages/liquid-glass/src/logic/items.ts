import type { IconName } from '../render/controls/icons'
export type GlassOption = {
  value: string
  label: string
  description?: string
  disabled?: boolean
  icon?: IconName
}
export type GlassMenuEntry = Omit<GlassOption, 'label'> & {
  label?: string
  type?: 'item' | 'checkbox' | 'radio' | 'separator' | 'label'
  separator?: boolean
  destructive?: boolean
  checked?: boolean
  group?: string
  shortcut?: string
  children?: GlassMenuEntry[]
}
export type GlassSearchItem = GlassOption & { keywords?: string[] }
export type GlassSearchLayer = {
  value: string
  label: string
  icon?: IconName
  items?: GlassSearchItem[]
  search?: (query: string, signal?: AbortSignal) => Promise<GlassSearchItem[]>
}
