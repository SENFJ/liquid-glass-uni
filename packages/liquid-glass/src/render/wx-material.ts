import type { Optic } from './host'
import type { Box } from '../logic/platform'
import type { SearchBudPose } from '../logic/parts'
import { wxCanvas, wxImage, readBackdrop, paintBackdrop, drawCover } from './wx-backdrop'
import {
  GLASS_VERTEX,
  GLASS_FRAGMENT,
  BUD,
  DESIGN_HEIGHT,
  LIGHT,
  MIRROR,
  clamp,
  lerp,
  smooth,
  writeGlassMaterial,
  type GlassMaterialFrame,
  type WriteUniform,
  type Rgb,
  type Spring,
} from './engine'

const PAD = 32
type Patch = Awaited<ReturnType<typeof paintBackdrop>>
export type Contact = { dx: number; dy: number; x: number; y: number; down: number }
type Insets = { x: number; top: number; bottom: number }
type Sample = { texture: Patch; rect: Box; surface: Rgb; corner: number; inset: Insets }
export type MaterialImage = { src: string; width: number; height: number; inset: Insets; renderer: 'webgl2' | 'canvas2d' }
function rgb(color: string): Rgb {
  const functional = color.match(/^rgba?\(\s*([\d.]+)[, ]+\s*([\d.]+)[, ]+\s*([\d.]+)/i)
  if (functional)
    return [Number(functional[1]) / 255, Number(functional[2]) / 255, Number(functional[3]) / 255]
  const hex = color.match(/^#([\da-f]{3}|[\da-f]{6})$/i)?.[1]
  if (!hex) return [1, 1, 1]
  const s = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as Rgb
}
function insets(h: number, opts: Optic): Insets {
  const o = opts.optics
  const cast = (o?.shadow ?? 1) > 0
  const soft = 34 * (opts.swell === false ? 0.6 : 1) * Math.max(0.05, o?.shadowSoftness ?? 1) * 1.5
  const below = 22 * (opts.swell === false ? 0.5 : 1) * Math.max(0, o?.shadowOffset ?? 1) * 1.6 + soft
  const wide = cast && (o?.shadowSoftness ?? 1) > 1 ? Math.ceil((h * soft) / DESIGN_HEIGHT) + 8 : 0
  return {
    x: Math.max(8, wide),
    top: Math.max(10, Math.ceil(wide / 3)),
    bottom: !cast ? 10 : Math.round(h * Math.max(0.8, below / DESIGN_HEIGHT + 0.08)) + 4,
  }
}
export function searchBudPoses(buds: Spring[], pitch: number): SearchBudPose[] {
  return buds.map((bud, i) => {
    const progress = Math.min(bud.x, 1 + BUD.overshoot)
    return {
      offset: lerp(i * pitch * (BUD.from - 1), 0, progress),
      size: lerp(BUD.seed, 1, smooth(0, Math.min(1, BUD.grown + i * BUD.grownStep), progress)),
      out: clamp(progress),
    }
  })
}
function nativeLens(
  sample: Sample,
  opts: Optic,
  contact: Contact | undefined,
  split: number,
  buds: SearchBudPose[],
): GlassMaterialFrame {
  const {
    rect: { width: w, height: h },
    surface,
    corner,
    inset,
  } = sample
  const o = opts.optics
  const press = clamp(contact?.down ?? 0)
  const unit = Math.max(1, opts.restHeight ?? h) / DESIGN_HEIGHT
  const dark = surface[0] * 0.2126 + surface[1] * 0.7152 + surface[2] * 0.0722 <= 0.5
  const clear = opts.material !== 'tinted'
  const badge = opts.kind === 'badge'
  const color = rgb(
    (badge ? opts.color : undefined) ||
      o?.tintColor ||
      (clear ? (dark ? o?.dark?.tintColor || '#000000' : '#ffffff') : opts.color || '#325fde'),
  )
  const tint = clamp((dark ? o?.dark?.tint : undefined) ?? opts.tint ?? 0.6)
  const line = dark ? { ...o, ...o?.dark } : o
  const radius = opts.radius ?? corner,
    strength = Math.max(0.0001, clamp(o?.light ?? 1, 0, 3))
  const bevel = lerp(DESIGN_HEIGHT * 0.42, 62, press)
  const pitch = opts.wxDropPitch ?? h
  const budSize = opts.restHeight ?? h
  const firstX = (w - budSize) / 2 - (buds.length - 1) * pitch
  const pull = (buds.length ? buds.length * pitch : Math.min(w - h * 0.5, h * 1.25)) * split
  const droplets = buds.flatMap(({ offset, size, out }, index) => {
    if (out <= .001) return []
    return [{
      x: firstX + index * pitch + offset,
      y: (budSize - h) / 2,
      r: budSize * size / 2,
      k: budSize * BUD.softness * smooth(0, .15, out) * (1 - smooth(.8, 1, out)),
    }]
  })
  const bridge = h * 0.34 * smooth(0, 0.15, split) * (1 - smooth(0.8, 1, split))
  const depth =
    o?.bendDepth === undefined
      ? Math.min(0.3 * Math.min(w, h), 36)
      : (clamp(o.bendDepth) * Math.min(w, h)) / 2
  return {
    width: w + 2 * inset.x,
    height: h + inset.top + inset.bottom,
    unit,
    cx: inset.x + w / 2,
    cy: inset.top + h / 2,
    hx: Math.max(1, (w - pull) / 2),
    hy: h / 2,
    radius,
    bodyX: -pull / 2,
    droplet: !buds.length && split > 0.001 ? { x: (w - h) / 2, r: h / 2, k: bridge } : undefined,
    droplets,
    bevel: Math.min(bevel, (radius / unit) * 1.2) * Math.max(0.05, o?.bevel ?? 1),
    band: radius < h / 2 && !opts.droplet ? bevel * 0.35 * Math.max(0.05, o?.bendDepth ?? 1) : undefined,
    shadow: (0.12 * lerp(0.55, 1, press) * Math.max(0, o?.shadow ?? 1)) / strength,
    shadowSoftness: 34 * lerp(0.6, 1, press) * Math.max(0.05, o?.shadowSoftness ?? 1),
    shadowOffset: 22 * lerp(0.5, 1, press) * Math.max(0, o?.shadowOffset ?? 1),
    shadowFlush: o?.shadowFlush,
    color,
    surface,
    strength,
    edgeClear: 0.2,
    tune: o,
    border: line?.borderColor && line.borderAlpha ? rgb(line.borderColor) : undefined,
    borderWidth: line?.borderWidth,
    borderAlpha: line?.borderAlpha,
    outline: line?.outlineAlpha
      ? {
          color: rgb(line.outlineColor || '#000000'),
          width: line.outlineWidth ?? 1,
          alpha: line.outlineAlpha,
        }
      : undefined,
    reflection: clear ? { height: h } : undefined,
    refraction: clear
      ? {
          refract: lerp(44, 37, press) * Math.max(0, o?.refraction ?? 1),
          magnify: o?.magnify ?? 0,
          dispersion: o?.dispersion ?? 0.12,
          blurCenter: o?.clearBlur ?? 0.35,
          blurEdge: o?.clearBlurEdge ?? 2.2,
          frost: tint,
          blur: opts.blur ?? 0,
          blurMix: o?.frostMix,
          radial: o?.bendMode === 'radial' ? 0.065 * Math.max(0, o.refraction ?? 1) : undefined,
          bezel:
            o?.bendMode === 'bezel'
              ? {
                  depth,
                  bend: (o.refraction ?? 2) * 0.5 * depth,
                  zoom: o.zoom,
                  split: 0.2 * (o.dispersion ?? 0.6),
                  shine: o.rimShine,
                }
              : undefined,
        }
      : undefined,
  }
}

// WeChat on iPhone can export the preceding control when a shared WebGL canvas
// changes size. Read this draw's pixels before the next control uses the GPU.
function readbackTarget(gl: WebGL2RenderingContext) {
  const framebuffer = gl.createFramebuffer()
  const color = gl.createRenderbuffer()
  let width = 0, height = 0
  let pixels = new Uint8Array(0)
  return {
    bind(w: number, h: number) {
      if (!framebuffer || !color) throw new Error('No glass framebuffer')
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
      if (w === width && h === height) return
      gl.bindRenderbuffer(gl.RENDERBUFFER, color)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, w, h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color)
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
        throw new Error('Incomplete glass framebuffer')
      width = w
      height = h
      pixels = new Uint8Array(w * h * 4)
    },
    encode(output: ReturnType<typeof wxCanvas>) {
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error('Glass readback failed')
      if (output.width !== width) output.width = width
      if (output.height !== height) output.height = height
      const ctx = output.getContext('2d')!
      const frame = ctx.createImageData(width, height)
      const stride = width * 4
      for (let y = 0; y < height; y++) {
        const source = (height - 1 - y) * stride
        frame.data.set(pixels.subarray(source, source + stride), y * stride)
      }
      // Glass writes premultiplied RGBA. ImageData expects straight alpha.
      let visible = false
      for (let i = 0; i < frame.data.length; i += 4) {
        const alpha = frame.data[i + 3]
        if (!alpha) continue
        visible = true
        if (alpha === 255) continue
        const factor = 255 / alpha
        frame.data[i] *= factor
        frame.data[i + 1] *= factor
        frame.data[i + 2] *= factor
      }
      if (!visible) throw new Error('Empty glass framebuffer')
      ctx.putImageData(frame, 0, 0)
      return output.toDataURL('image/png')
    },
    dispose() {
      gl.deleteFramebuffer(framebuffer)
      gl.deleteRenderbuffer(color)
    },
  }
}

function createPainter() {
  const device = uni.getDeviceInfo?.() ?? uni.getSystemInfoSync()
  const ios = device.platform?.toLowerCase() === 'ios'
  const canvas = wxCanvas(ios ? 'webgl' : 'webgl2')
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    preserveDrawingBuffer: true,
  })
  if (!gl) return
  const prog = gl.createProgram()!
  const fragment = GLASS_FRAGMENT.replace('#version 300 es', '#version 300 es\n#define GLASS_BACK_PATCH')
  for (const [type, code] of [
    [gl.VERTEX_SHADER, GLASS_VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader)
      gl.deleteProgram(prog)
      return
    }
    gl.attachShader(prog, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog)
    return
  }
  gl.useProgram(prog)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const pos = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
  const locations = new Map<string, WebGLUniformLocation | null>()
  const location = (id: string) => {
    if (!locations.has(id)) locations.set(id, gl.getUniformLocation(prog, id))
    return locations.get(id)!
  }
  const values = new Map<string, number[]>()
  const set: WriteUniform = (id, a, b, c, d) => {
    const memo = values.get(id)
    if (memo && memo[0] === a && memo[1] === b && memo[2] === c && memo[3] === d) return
    const loc = location(id),
      v = memo ?? []
    if (!memo) values.set(id, v)
    v[0] = a
    if (b === undefined) {
      gl.uniform1f(loc, a)
      return
    }
    v[1] = b
    if (c === undefined) {
      gl.uniform2f(loc, a, b)
      return
    }
    v[2] = c
    if (d === undefined) {
      gl.uniform3f(loc, a, b, c)
      return
    }
    v[3] = d
    gl.uniform4f(loc, a, b, c, d)
  }
  const back = gl.createTexture(),
    blank = gl.createTexture()
  for (const [index, uniform] of ['uBack', 'uFront', 'uAround', 'uFrostPic'].entries()) {
    gl.uniform1i(location(uniform), index)
    gl.activeTexture(gl.TEXTURE0 + index)
    gl.bindTexture(gl.TEXTURE_2D, index === 0 || index === 2 ? back : blank)
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      index === 0 || index === 2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    )
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (index === 1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4))
  }
  set('uFrostPass', 0, 1, 0, 0)
  const view = uni.getWindowInfo?.() ?? uni.getSystemInfoSync()
  const target = ios ? readbackTarget(gl) : undefined
  let previous: Patch | undefined
  function upload(picture: Patch) {
    if (picture === previous) return
    const { width, height } = picture
    const source = picture.getContext('2d')!.getImageData(0, 0, width, height).data
    // The upstream shader samples top row at v=1. WeChat's typed uploads ignore UNPACK_FLIP_Y.
    const stride = width * 4,
      bytes = new Uint8Array(stride * height)
    for (let row = 0; row < height; row++)
      bytes.set(source.subarray(row * stride, (row + 1) * stride), (height - 1 - row) * stride)
    gl!.activeTexture(gl!.TEXTURE0)
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, width, height, 0, gl!.RGBA, gl!.UNSIGNED_BYTE, bytes)
    gl!.generateMipmap(gl!.TEXTURE_2D)
    previous = picture
  }
  return {
    render(
      sample: Sample,
      m: GlassMaterialFrame,
      contact: Contact | undefined,
      output: () => ReturnType<typeof wxCanvas>,
    ): MaterialImage {
      const { inset, texture, rect } = sample
      const dpr = Math.min(2, view.pixelRatio || 1, 1050 / Math.max(m.width, m.height))
      const w = Math.max(2, Math.round(m.width * dpr)),
        h = Math.max(2, Math.round(m.height * dpr))
      if (target) target.bind(w, h)
      else {
        if (canvas.width !== w) canvas.width = w
        if (canvas.height !== h) canvas.height = h
      }
      upload(texture)
      gl.viewport(0, 0, w, h)
      const pw = rect.width + 2 * PAD,
        ph = rect.height + 2 * PAD
      const x = PAD - inset.x + (contact?.dx ?? 0),
        y = PAD - inset.top + (contact?.dy ?? 0)
      set('uBackRegion', m.width / pw, m.height / ph, x / pw, 1 - (y + m.height) / ph)
      set('uAroundBox', -x / m.unit, -y / m.unit, pw / m.unit, ph / m.unit)
      set('uAroundScale', (texture.width / pw) * m.unit)
      set(
        'uReach',
        Math.min(PAD, clamp(rect.height * MIRROR.reach, MIRROR.reachMin, MIRROR.reachMax)) / m.unit,
      )
      writeGlassMaterial(set, m, w, h, dpr, view.windowWidth, view.windowHeight)
      const held = clamp(contact?.down ?? 0),
        dx = (contact?.x ?? rect.width / 2) - rect.width / 2,
        dy = (contact?.y ?? rect.height / 2) - rect.height / 2
      const aim = held > 0.01 ? Math.atan2(dy, dx) : -Math.PI / 2
      set('uLightDir', Math.cos(aim), Math.sin(aim))
      set('uLightMix', held)
      set(
        'uLight',
        dx / m.unit,
        dy / m.unit,
        clamp(Math.max(rect.width, rect.height) * LIGHT.size, LIGHT.sizeMin, LIGHT.sizeMax) / m.unit,
        held * LIGHT.strength,
      )
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      const src = target ? target.encode(output()) : canvas.toDataURL('image/png')
      return { src, width: w, height: h, inset, renderer: 'webgl2' }
    },
    dispose() {
      target?.dispose()
      gl.deleteTexture(blank)
      gl.deleteTexture(back)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(prog)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}

/** Software lens for clients that expose 2D offscreen surfaces but cannot export a WebGL surface. */
function softwarePainter(canvas: ReturnType<typeof wxCanvas>) {
  const ctx = canvas.getContext('2d')!
  let cached: Patch | undefined, pixels: ImageData | undefined
  return (sample: Sample, m: GlassMaterialFrame, contact?: Contact) => {
    const {
      texture,
      rect: { width: w, height: h },
    } = sample
    if (cached !== texture || !pixels) {
      pixels = texture.getContext('2d')!.getImageData(0, 0, texture.width, texture.height)
      cached = texture
    }
    const scale = Math.min(1, 320 / Math.max(m.width, m.height))
    const width = Math.max(2, Math.round(m.width * scale)),
      height = Math.max(2, Math.round(m.height * scale))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const frame = ctx.createImageData(width, height),
      input = pixels.data,
      rw = pixels.width,
      rh = pixels.height
    const tone = m.color, cover = m.refraction?.frost ?? 1
    const radius = Math.max(0, Math.min(m.radius, m.hx, m.hy))
    const drops = m.droplet ? [{...m.droplet, y: 0}] : m.droplets ?? []
    const blur = m.refraction?.blur ?? 0
    const softness = Math.max(1, m.shadowSoftness * m.unit)
    const lineWidth = Math.max(0, m.borderWidth ?? 1)
    function edge(x: number, y: number) {
      const a = Math.abs(x - w / 2 - m.bodyX) - m.hx + radius,
        b = Math.abs(y - h / 2) - m.hy + radius
      let sd = Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(Math.max(a, b), 0) - radius
      for (const drop of drops) {
        const circle = Math.hypot(x - w / 2 - drop.x, y - h / 2 - drop.y) - drop.r
        const blend = Math.max(.001, drop.k)
        sd = Math.min(sd, circle) - Math.max(blend - Math.abs(sd - circle), 0) ** 2 / (4 * blend)
      }
      return sd
    }
    function at(x: number, y: number) {
      const px = Math.max(
        0,
        Math.min(rw - 1, Math.round(((x + PAD + (contact?.dx || 0)) * rw) / (w + 2 * PAD))),
      )
      const py = Math.max(
        0,
        Math.min(rh - 1, Math.round(((y + PAD + (contact?.dy || 0)) * rh) / (h + 2 * PAD))),
      )
      return 4 * (py * rw + px)
    }
    for (let row = 0; row < height; row++)
      for (let col = 0; col < width; col++) {
        const x = ((col + 0.5) * m.width) / width - sample.inset.x,
          y = ((row + 0.5) * m.height) / height - sample.inset.top,
          d = edge(x, y)
        const dst = (row * width + col) * 4
        if (d > 0.5 / scale) {
          if (m.shadow > 0) {
            const distance = Math.max(0, edge(x, y - m.shadowOffset * m.unit)) / softness
            frame.data[dst + 3] = 255 * m.shadow * m.strength * Math.exp(-distance * distance * 1.5)
          }
          continue
        }
        const rim = Math.exp(Math.min(d, 0) / Math.min(13, Math.max(3, radius * 0.55)))
        const nx = edge(x + 0.5, y) - edge(x - 0.5, y),
          ny = edge(x, y + 0.5) - edge(x, y - 0.5)
        const lift = rim * Math.min(23, radius * 0.8) * (1 + 0.38 * (contact?.down || 0)),
          u = x - nx * lift,
          v = y - ny * lift
        const light = m.strength * (rim * (-0.5 * nx - 0.86 * ny) * 0.16 + Math.exp(-Math.abs(d + 1) * 1.9) * 0.18)
        const border = m.border && lineWidth > 0 ? clamp((d + lineWidth) * scale + 0.5) * (m.borderAlpha ?? 1) : 0
        for (let c = 0; c < 3; c++) {
          const shift = (1 - c) * rim * (m.refraction?.dispersion ?? 0) * 10
          const color =
            input[at(u + nx * shift, v + ny * shift) + c] * 0.64 +
            input[at(u + blur, v + blur) + c] * 0.18 +
            input[at(u - blur, v - blur) + c] * 0.18
          const tinted = color * (1 - cover) + tone[c] * 255 * cover + light * 255
          frame.data[dst + c] = border ? lerp(tinted, m.border![c] * 255, border) : tinted
        }
        frame.data[dst + 3] = 255 * Math.max(0, Math.min(1, 0.5 - d * scale))
      }
    ctx.putImageData(frame, 0, 0)
    return canvas.toDataURL('image/png')
  }
}
let painter: ReturnType<typeof createPainter>
let attempted = false
let users = 0
export function useWxMaterial() {
  ++users
  let output: ReturnType<typeof wxCanvas> | undefined
  let software: ReturnType<typeof softwarePainter> | undefined
  const ownOutput = () => (output ??= wxCanvas('2d'))
  return {
    async sample(rect: Box, opts: Optic, ref?: Box, corner = rect.height / 2): Promise<Sample> {
      const area = {
        left: rect.left - PAD,
        top: rect.top - PAD,
        width: rect.width + 2 * PAD,
        height: rect.height + 2 * PAD,
      }
      const nodes = await readBackdrop()
      const owner = opts.backdrop?.replace(/^#/, '') || opts.pair
      const texture = await paintBackdrop(
        nodes,
        area,
        Math.min(1.5, 850 / Math.max(area.width, area.height)),
        '#ffffff',
        owner,
      )
      if (
        opts.backdropImage &&
        !nodes.some(
          (n) =>
            n.dataset.lgImage === opts.backdropImage &&
            n.left <= rect.left &&
            n.right >= rect.right &&
            n.top <= rect.top &&
            n.bottom >= rect.bottom,
        )
      ) {
        const image = await wxImage(opts.backdropImage, texture)
        if (image) drawCover(texture.getContext('2d')!, image, ref?.width ? ref : rect)
      }
      const cx = rect.left + rect.width / 2,
        cy = rect.top + rect.height / 2
      const container = [...nodes]
        .reverse()
        .find(
          (n) =>
            n.left <= cx &&
            n.right >= cx &&
            n.top <= cy &&
            n.bottom >= cy &&
            !n.dataset.lgText &&
            !n.dataset.lgScrim &&
            (!owner || n.dataset.lgOwner !== owner) &&
            n.backgroundColor &&
            !['transparent', 'rgba(0, 0, 0, 0)'].includes(n.backgroundColor),
        )
      return {
        texture,
        rect,
        corner,
        surface: rgb(container?.backgroundColor || '#ffffff'),
        inset: insets(rect.height, opts),
      }
    },
    draw(sample: Sample, opts: Optic, contact?: Contact, split = 0, buds: SearchBudPose[] = []) {
      const lens = nativeLens(sample, opts, contact, split, buds)
      if (!attempted) {
        attempted = true
        try {
          painter = createPainter()
        } catch {
          /* This client has no offscreen WebGL2. */
        }
      }
      if (painter) {
        try {
          const image = painter.render(sample, lens, contact, ownOutput)
          if (image.src && image.src !== 'data:,') return image
        } catch {
          /* Use the same sampled background with the software lens. */
        }
        painter.dispose()
        painter = undefined
      }
      software ??= softwarePainter(ownOutput())
      const canvas = ownOutput()
      return {
        src: software(sample, lens, contact),
        width: canvas.width,
        height: canvas.height,
        inset: sample.inset,
        renderer: 'canvas2d',
      } as MaterialImage
    },
    dispose() {
      software = undefined
      output = undefined
      if (--users === 0) {
        painter?.dispose()
        painter = undefined
        attempted = false
      }
    },
  }
}
