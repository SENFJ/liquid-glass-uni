import { mountAccordion } from './accordion-view'
import { mountTabLens } from '../components/tabLens'
import { GLASS_CSS, mountLayer, type GlassLayerProps } from './layer'
import { mountBadge } from './badge'
import { createMorph, POPUP_CSS, type GlassPopupOpening, type GlassPopupFrom } from './popup'
import { localControlDrag } from './controls/input'
import { getGlassRuntime, type GlassViewHandle } from './controls/runtime'
import { checkboxView, sliderView, switchView, type ControlConfig } from './controls/specs'
import type { GlassTempo } from './engine'

export type Optic = Omit<GlassLayerProps, 'swell'> &
  Partial<Omit<ControlConfig, 'kind' | 'swell'>> & {
    contact?: import('./wx-material').Contact
    wxBounds?: import('../logic/platform').Box
    wxLayoutKey?: number | string
    wxDropPitch?: number
    wxDropCount?: number
    kind?: 'layer' | 'badge' | 'anchor' | 'surface' | 'lens' | 'accordion' | ControlConfig['kind']
    swell?: number | boolean
    backdropImage?: string
    radius?: number
    label?: string
    dotColor?: string
    speed?: number
    pills?: boolean
    bounce?: boolean
    pair?: string
    matchWidth?: boolean
    opening?: GlassPopupOpening
    from?: GlassPopupFrom
    tempo?: GlassTempo
    value?: string | number | null
  }
const pairs = new Map<string, { morph: ReturnType<typeof createMorph>; users: number }>()
export function installGlassStyles() {
  if (typeof document === 'undefined' || document.getElementById('liquid-glass-vue-styles')) return
  const style = document.createElement('style')
  style.id = 'liquid-glass-vue-styles'
  style.textContent = GLASS_CSS + POPUP_CSS
  document.head.append(style)
}

// Get the actual view-layer host. A uni-app <canvas> has a platform wrapper,
// while the upstream renderer needs a plain canvas immediately inside its host.
export function attachOptic(
  marker: HTMLElement,
  initial: Optic,
  choose: (key: string) => void,
  onRetracted?: (id: number) => void,
) {
  const host =
    marker.parentElement?.closest<HTMLElement>(
      '[data-glass-popup],[data-glass-host],[data-glass-accordion]',
    ) ?? marker.parentElement
  if (!host) return
  installGlassStyles()
  if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') {
    if (initial.kind === 'surface') host.dataset.glassOff = ''
    return
  }
  const clean = (v: Optic): Optic =>
    Object.fromEntries(Object.entries(v).filter(([, value]) => value !== undefined))
  const layerProps = (v: Optic): GlassLayerProps => ({
    ...v,
    swell: typeof v.swell === 'boolean' ? v.swell : true,
  })
  const controlProps = (v: Optic, kind: ControlConfig['kind']): ControlConfig => ({
    ...v,
    kind,
    swell: typeof v.swell === 'number' ? v.swell : undefined,
  })
  let config = clean(initial)
  let cleanup: (() => void) | undefined
  let update: ((value: Optic) => void) | undefined
  let signature = ''
  const setup = () => {
    const kind = config.kind ?? 'layer'
    const next = JSON.stringify([
      kind,
      config.pills,
      config.material,
      config.backdrop,
      config.live,
      config.swell,
      config.pull,
      config.disabled,
      config.slack,
      config.except,
      config.trigger,
      config.pair,
      config.matchWidth,
      config.opening,
      config.from,
      ...(kind === 'badge' ? [config.label, config.dotColor, config.speed, config.tint] : []),
    ])
    if (signature === next) {
      update?.(config)
      return
    }
    signature = next
    cleanup?.()
    update = undefined
    cleanup = undefined
    if (kind === 'accordion') {
      cleanup = mountAccordion(host, !!config.pills, () => ({
        quick: config.tempo === 'quick',
        bounce: !!config.bounce,
      }))
      return
    }
    if (kind === 'lens') {
      const lens = mountTabLens(host, choose)
      update = () => lens?.sync(true)
      cleanup = () => lens?.destroy()
      return
    }
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = `position:absolute;z-index:${['badge', 'switch', 'slider', 'checkbox'].includes(kind) ? 1 : -1};max-width:none;pointer-events:none;width:0;height:0`
    host.prepend(canvas)
    let dispose: (() => void) | undefined
    cleanup = () => {
      dispose?.()
      canvas.remove()
    }
    if (kind === 'anchor' || kind === 'surface') {
      const key = config.pair!
      const rec = pairs.get(key) ?? {
        morph: createMorph(!!config.matchWidth, config.opening ?? 'stretch', config.from ?? 'top'),
        users: 0,
      }
      rec.users++
      pairs.set(key, rec)
      const shadow = kind === 'surface' ? document.createElement('span') : null
      if (shadow) {
        shadow.setAttribute('data-glass-card-shadow', '')
        shadow.setAttribute('aria-hidden', 'true')
        host.prepend(shadow)
      }
      const release =
        kind === 'anchor' ? rec.morph.setTrigger(canvas) : rec.morph.setPanel(canvas, shadow, onRetracted)
      update = (v) => rec.morph.setTempo(v.tempo)
      update(config)
      dispose = () => {
        release()
        shadow?.remove()
        if (--rec.users === 0) pairs.delete(key)
      }
    } else if (kind === 'badge') {
      dispose = mountBadge(canvas, host, config.label ?? '', config.dotColor, config.speed, config.tint)
    } else if (kind === 'layer') {
      const layer = mountLayer(canvas, host, layerProps(config))
      update = (v) => layer.update(layerProps(v))
      dispose = () => layer.dispose()
    } else {
      const make = { slider: sliderView, switch: switchView, checkbox: checkboxView }[kind](
        controlProps(config, kind),
      )
      let gone = false,
        handle: GlassViewHandle | undefined
      let local: Partial<ControlConfig> | undefined,
        width = host.offsetWidth
      const read = () => {
        const spec = make({ ...controlProps(config, kind), ...local }, width)
        canvas.style.left = spec.left + 'px'
        canvas.style.top = spec.top + 'px'
        canvas.style.width = spec.width + 'px'
        canvas.style.height = spec.height + 'px'
        return spec
      }
      let spec = read()
      const refresh = () => {
        spec = read()
        handle?.invalidate()
      }
      const release = localControlDrag(
        host,
        () => controlProps(config, kind),
        (patch) => {
          local = patch
          refresh()
        },
      )
      const ro = new ResizeObserver(() => {
        width = host.offsetWidth
        refresh()
      })
      ro.observe(host)
      getGlassRuntime()
        .then((runtime) =>
          runtime.createView(
            canvas,
            () => spec,
            (ready) => {
              if (gone) return
              if (ready) host.dataset.controlDrawn = ''
              else delete host.dataset.controlDrawn
            },
          ),
        )
        .then((view) => {
          if (gone) view.dispose()
          else {
            handle = view
            refresh()
          }
        })
        .catch(() => {
          delete host.dataset.controlDrawn
        })
      update = refresh
      dispose = () => {
        gone = true
        release?.()
        ro.disconnect()
        handle?.dispose()
        delete host.dataset.controlDrawn
      }
    }
  }
  setup()
  return {
    update(next: Optic) {
      config = clean(next)
      setup()
    },
    dispose() {
      cleanup?.()
    },
  }
}
