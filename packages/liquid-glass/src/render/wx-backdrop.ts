// WXML has no DOM tree to paint. A page and its component scopes register the
// boxes, images and labels that may be seen through a lens.
import { getCurrentInstance, onMounted, onBeforeUnmount } from 'vue'
import type { Box } from '../logic/platform'
import { roundedPath } from './view-platform'

type Surface = HTMLCanvasElement & { createImage(): HTMLImageElement }
declare const wx: { createOffscreenCanvas(options: object): Surface }
type Paint = Box & { dataset: Record<string, string>; [field: string]: any }
const scopes = new Map<object, Set<any>>()
const foreground = new Map<object, Set<any>>()
const pictures = new Map<string, () => string>()
let pictureID = 0
const turnPending = new Map<object, Promise<Paint[]>>()
const pending = new Map<object, Promise<Paint[]>>()
const images = new Map<string, Promise<HTMLImageElement | undefined>>()
const fields = [
  'backgroundColor',
  'borderRadius',
  'borderTopWidth',
  'borderTopColor',
  'color',
  'fontSize',
  'fontWeight',
  'textAlign',
]
export const currentGlassPage = () => {
  const pages = getCurrentPages()
  return pages[pages.length - 1] as object
}
export function useGlassBackdrop(forWaveOnly = false) {
  const registry = forWaveOnly ? foreground : scopes
  const vm = getCurrentInstance()
  let page: object
  onMounted(() => {
    page = currentGlassPage()
    if (!page || !vm?.proxy) return
    const group = registry.get(page) ?? new Set()
    group.add(vm.proxy)
    registry.set(page, group)
  })
  onBeforeUnmount(() => {
    const group = registry.get(page)
    group?.delete(vm?.proxy)
    if (!group?.size) {
      registry.delete(page)
      pending.delete(page)
      turnPending.delete(page)
    }
  })
}
export function useGlassPicture(read: () => string) {
  useGlassBackdrop(true)
  const id = 'picture-' + ++pictureID
  onMounted(() => pictures.set(id, read))
  onBeforeUnmount(() => pictures.delete(id))
  return id
}
export function readBackdrop(page = currentGlassPage(), includeControls = false) {
  const cache = includeControls ? turnPending : pending
  const previous = cache.get(page)
  if (previous) return previous
  const group = [...(scopes.get(page) ?? []), ...(includeControls ? (foreground.get(page) ?? []) : [])]
  const reads = group.map(
    (scope) =>
      new Promise<Paint[]>((resolve) => {
        uni
          .createSelectorQuery()
          .in(scope)
          .selectAll('.lg-paint')
          .fields({ rect: true, size: true, dataset: true, computedStyle: fields } as any, () => {})
          .exec(([nodes]: any[]) => resolve((nodes || []).filter((n: Paint) => n.width && n.height)))
      }),
  )
  const result = Promise.all(reads).then((parts) =>
    parts.flat().sort((a, b) => Number(a.dataset.lgOrder || 0) - Number(b.dataset.lgOrder || 0)),
  )
  cache.set(page, result)
  void result.then(clear, clear)
  function clear() {
    if (cache.get(page) === result) cache.delete(page)
  }
  return result
}
export function wxCanvas(type: '2d' | 'webgl' | 'webgl2', width = 2, height = 2) {
  return wx.createOffscreenCanvas({ type, width, height })
}
export function wxImage(url: string, canvas: Surface) {
  if (!images.has(url)) {
    const p = new Promise<HTMLImageElement | undefined>((resolve) => {
      const image = canvas.createImage()
      const guard = setTimeout(() => resolve(undefined), 1500)
      image.onload = () => {
        clearTimeout(guard)
        resolve(image)
      }
      image.onerror = () => {
        clearTimeout(guard)
        resolve(undefined)
      }
      image.src = url
    })
    images.set(url, p)
    void p.then((image) => {
      if (!image) images.delete(url)
    })
    if (images.size > 12) images.delete(images.keys().next().value!)
  }
  return images.get(url)!
}
export function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rect: Pick<Box, 'left' | 'top' | 'width' | 'height'>,
) {
  const k = Math.max(rect.width / image.width, rect.height / image.height)
  const w = rect.width / k,
    h = rect.height / k
  ctx.drawImage(
    image,
    (image.width - w) / 2,
    (image.height - h) / 2,
    w,
    h,
    rect.left,
    rect.top,
    rect.width,
    rect.height,
  )
}
export async function paintBackdrop(
  nodes: Paint[],
  rect: Pick<Box, 'left' | 'top' | 'width' | 'height'>,
  density: number,
  fill: string,
  skip?: string,
) {
  const canvas = wxCanvas(
    '2d',
    Math.max(2, Math.round(rect.width * density)),
    Math.max(2, Math.round(rect.height * density)),
  )
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / rect.width, canvas.height / rect.height)
  ctx.translate(-rect.left, -rect.top)
  ctx.fillStyle = fill
  ctx.fillRect(rect.left, rect.top, rect.width, rect.height)
  const visible = nodes.filter(
    (n) =>
      n.right > rect.left &&
      n.left < rect.left + rect.width &&
      n.bottom > rect.top &&
      n.top < rect.top + rect.height &&
      (!skip || n.dataset.lgOwner !== skip),
  )
  const bitmaps = await Promise.all(
    visible.map((n) => {
      const url = n.dataset.lgImage || pictures.get(n.dataset.lgPicture)?.()
      return url ? wxImage(url, canvas) : undefined
    }),
  )
  visible.forEach((n, i) => {
    const d = n.dataset,
      radius = parseFloat(d.lgRadius || n.borderRadius) || 0
    ctx.save()
    ctx.beginPath()
    roundedPath(ctx, n.left, n.top, n.width, n.height, radius)
    ctx.clip()
    const bg = d.lgFill || n.backgroundColor
    if (bg && bg !== 'transparent') {
      ctx.fillStyle = bg
      ctx.fillRect(n.left, n.top, n.width, n.height)
    }
    if (bitmaps[i]) drawCover(ctx, bitmaps[i]!, n)
    if (d.lgShade) {
      const shade = ctx.createLinearGradient(n.left, n.top, n.right, n.top)
      const [a, b] = d.lgShade.split('|')
      shade.addColorStop(0, a)
      shade.addColorStop(1, b || a)
      ctx.fillStyle = shade
      ctx.fillRect(n.left, n.top, n.width, n.height)
    }
    if (d.lgText) {
      const size = parseFloat(n.fontSize) || 14
      ctx.font = (n.fontWeight || '400') + ' ' + size + 'px sans-serif'
      ctx.fillStyle = n.color || '#26313f'
      ctx.textBaseline = 'middle'
      const centered = n.textAlign === 'center'
      ctx.textAlign = centered ? 'center' : 'left'
      ctx.fillText(String(d.lgText), centered ? n.left + n.width / 2 : n.left, n.top + n.height / 2, n.width)
    }
    const border = parseFloat(n.borderTopWidth)
    if (border > 0 && n.borderTopColor) {
      ctx.strokeStyle = n.borderTopColor
      ctx.lineWidth = border * 2
      ctx.stroke()
    }
    ctx.restore()
  })
  return canvas
}
