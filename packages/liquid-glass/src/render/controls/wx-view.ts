// WeChat renders to the canvas node's framebuffer. Its 2D textures are private to the control.
import { roundedPath } from '../view-platform'
import { createUniforms, fillLens, lensProgram } from './gpu'
import { glassTokens, type GlassThemeName } from './tokens'
import type { GlassViewSpec } from './runtime'

declare const wx: { createOffscreenCanvas: (o: object) => HTMLCanvasElement }
type WxCanvas = HTMLCanvasElement & {
  requestAnimationFrame(cb: (now: number) => void): number
  cancelAnimationFrame(id: number): void
}
function nativeFrames(node: WxCanvas) {
  if (
    typeof node.requestAnimationFrame === 'function' &&
    typeof node.cancelAnimationFrame === 'function'
  )
    return {
      request: (cb: (t: number) => void) =>
        node.requestAnimationFrame((t) => cb(Number(t) || Date.now())),
      cancel: (id: number) => node.cancelAnimationFrame(id),
    }
  return {
    request: (cb: (t: number) => void) => Number(setTimeout(() => cb(Date.now()), 16)),
    cancel: (id: number) => clearTimeout(id),
  }
}
export function mountWxView(
  node: WxCanvas,
  read: () => GlassViewSpec,
  onDraw: (ready: boolean) => void,
  theme: GlassThemeName = 'light',
) {
  const frames = nativeFrames(node)
  const gl = node.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  }) as WebGL2RenderingContext | null
  if (!gl) return
  const wxApi = typeof wx !== 'undefined' ? wx : undefined
  if (!wxApi?.createOffscreenCanvas) return
  const layer = (): HTMLCanvasElement => wxApi.createOffscreenCanvas({ type: '2d', width: 2, height: 2 })
  const layers = [layer(), layer()]
  const pens = layers.map((layer) => layer.getContext('2d')!)
  if (pens.some((p) => !p)) return
  const textures: (WebGLTexture | null)[] = [null, null]
  let direct: boolean | undefined,
    scratch = new Uint8Array(0)
  const gpu = lensProgram(gl, (gl, source) => {
    if (direct !== false) {
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source)
        if (direct || gl.getError() === gl.NO_ERROR) {
          direct = true
          return
        }
      } catch {
        /* Some WeChat GPU bridges only accept pixels. */
      }
      direct = false
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    }
    const { width: w, height: h } = source
    const pixels = source.getContext('2d')!.getImageData(0, 0, w, h).data
    if (scratch.length !== pixels.length) scratch = new Uint8Array(pixels.length)
    // Typed texture uploads do not apply WebGL's canvas flip/premultiply flags.
    for (let row = 0; row < h; row++) {
      let dest = (h - 1 - row) * w * 4
      for (let i = row * w * 4, end = i + w * 4; i < end; i += 4, dest += 4) {
        const alpha = pixels[i + 3] / 255
        scratch[dest] = Math.round(pixels[i] * alpha)
        scratch[dest + 1] = Math.round(pixels[i + 1] * alpha)
        scratch[dest + 2] = Math.round(pixels[i + 2] * alpha)
        scratch[dest + 3] = pixels[i + 3]
      }
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, scratch)
  })
  const uniforms = createUniforms(),
    tokens = glassTokens[theme]
  const dpr = Math.min(2, (uni.getWindowInfo?.() ?? uni.getSystemInfoSync()).pixelRatio || 1)
  let frame: number | null = null,
    last = 0,
    disposed = false,
    visible = true,
    ready = false
  const lost = () => {
    dispose()
    onDraw(false)
  }
  function dispose() {
    if (disposed) return
    disposed = true
    if (frame !== null) frames.cancel(frame)
    frame = null
    node.removeEventListener?.('webglcontextlost', lost)
    textures.forEach((t) => gl!.deleteTexture(t))
    gpu.dispose()
  }
  try {
    if (!gpu.setUp()) {
      dispose()
      return
    }
  } catch {
    dispose()
    return
  }
  node.addEventListener?.('webglcontextlost', lost)
  function paint(now: number) {
    frame = null
    if (disposed || !visible) return
    try {
      const spec = read(),
        w = Math.max(2, Math.round(spec.width * dpr)),
        h = Math.max(2, Math.round(spec.height * dpr))
      const more = spec.step?.(
        last ? Math.min(Math.max((now - last) / 1000, 0.001), 1 / 30) : 1 / 60,
        false,
      )
      last = now
      if (node.width !== w || node.height !== h)
        for (const c of [node, ...layers]) {
          c.width = w
          c.height = h
        }
      // Some canvas nodes already have the target size on the first frame.
      for (const c of layers) {
        if (c.width !== w) c.width = w
        if (c.height !== h) c.height = h
      }
      for (const pen of pens) {
        pen.setTransform(1, 0, 0, 1, 0, 0)
        pen.clearRect(0, 0, w, h)
        pen.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      const lens = spec.draw(pens[0], pens[1], tokens, theme)
      for (let i = 0; i < 2; i++) textures[i] = gpu.upload(textures[i], i, layers[i], i === 0)
      fillLens(uniforms, lens, spec, w, h, dpr, tokens, tokens.surface)
      gl!.viewport(0, 0, w, h)
      gpu.draw(uniforms)
      if (!ready) {
        if (gl!.getError() !== gl!.NO_ERROR) throw new Error('control draw')
        ready = true
        onDraw(true)
      }
      if (more) wake()
      else last = 0
    } catch {
      lost()
    }
  }
  function wake() {
    if (frame === null && visible && !disposed) frame = frames.request(paint)
  }
  function show(v: boolean) {
    visible = v
    if (v) wake()
    else {
      if (frame !== null) frames.cancel(frame)
      frame = null
      last = 0
    }
  }
  wake()
  return { wake, show, dispose }
}

// On devices with a 2D canvas only, keep the same view spec and spring clock. A
// clipped magnification of the control's own track replaces the GLSL rim pass.
export function mountWx2D(node: WxCanvas, read: () => GlassViewSpec, onDraw: (ok: boolean) => void) {
  const frames = nativeFrames(node)
  const ctx = node.getContext('2d')
  if (!ctx || typeof wx === 'undefined' || !wx.createOffscreenCanvas) return
  const bg = wx.createOffscreenCanvas({ type: '2d', width: 2, height: 2 }),
    fg = wx.createOffscreenCanvas({ type: '2d', width: 2, height: 2 })
  const back = bg.getContext('2d'),
    front = fg.getContext('2d')
  if (!back || !front) return
  const density = Math.min(2, (uni.getWindowInfo?.() ?? uni.getSystemInfoSync()).pixelRatio || 1),
    theme = 'light',
    tokens = glassTokens[theme]
  let frame: number | null = null,
    last = 0,
    gone = false,
    visible = true,
    ready = false
  function paint(now: number) {
    frame = null
    if (gone || !visible) return
    try {
      const spec = read(),
        w = Math.max(2, Math.round(spec.width * density)),
        h = Math.max(2, Math.round(spec.height * density))
      const more = spec.step?.(
        last ? Math.min(Math.max((now - last) / 1000, 0.001), 1 / 30) : 1 / 60,
        false,
      )
      last = now
      for (const c of [bg, fg, node]) {
        if (c.width !== w) c.width = w
        if (c.height !== h) c.height = h
      }
      for (const pen of [back!, front!, ctx!]) {
        pen.setTransform(1, 0, 0, 1, 0, 0)
        pen.clearRect(0, 0, w, h)
        pen.setTransform(density, 0, 0, density, 0, 0)
      }
      const lens = spec.draw(back!, front!, tokens, theme)
      ctx!.drawImage(bg, 0, 0, spec.width, spec.height)
      if (lens.visible !== false) {
        const unit = spec.unit,
          x = lens.x * unit,
          y = lens.y * unit,
          hx = lens.hx * unit,
          hy = lens.hy * unit
        ctx!.save()
        ctx!.translate(x, y)
        ctx!.scale(lens.stretchX, lens.stretchY)
        ctx!.beginPath()
        roundedPath(ctx!, -hx, -hy, hx * 2, hy * 2, lens.radius * unit)
        ctx!.clip()
        ctx!.fillStyle = tokens.surface
        ctx!.fillRect(-hx, -hy, hx * 2, hy * 2)
        const magnify = 1 + lens.mag + Math.min(0.15, lens.refract * 0.002)
        ctx!.drawImage(bg, -x * magnify, -y * magnify, spec.width * magnify, spec.height * magnify)
        const tint = ctx!.createLinearGradient(-hx, -hy, hx, hy)
        tint.addColorStop(0, lens.frostCenter ?? tokens.frostCenter)
        tint.addColorStop(1, lens.frostEdge ?? tokens.frostEdge)
        ctx!.globalAlpha = 0.16 + 0.84 * lens.frost
        ctx!.fillStyle = tint
        ctx!.fillRect(-hx, -hy, hx * 2, hy * 2)
        ctx!.globalAlpha = 0.72
        ctx!.lineWidth = 1.4
        ctx!.strokeStyle = '#fff'
        ctx!.stroke()
        ctx!.restore()
      }
      ctx!.drawImage(fg, 0, 0, spec.width, spec.height)
      if (!ready) {
        ready = true
        onDraw(true)
      }
      if (more) wake()
      else last = 0
    } catch {
      dispose()
      onDraw(false)
    }
  }
  function wake() {
    if (!gone && visible && frame === null) frame = frames.request(paint)
  }
  function show(v: boolean) {
    visible = v
    if (v) wake()
    else {
      if (frame !== null) frames.cancel(frame)
      frame = null
      last = 0
    }
  }
  function dispose() {
    gone = true
    show(false)
  }
  wake()
  return { wake, show, dispose }
}
