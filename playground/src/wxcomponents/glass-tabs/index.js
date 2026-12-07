// Both the custom navigation and the in-page filters register this native
// component via usingComponents. Keep one self-contained lazy-load entry.
const CONTROL_HEIGHT = { sm: 32, md: 40, lg: 48, xl: 56 }

// GlassLens / engine.ts at bilalgursen/liquid-glass@240f035 (MIT).
const SLIDE = [14, .75], DRAG = [40, .999], PRESS = [16, .6]
const LIGHT_ON = [2 * Math.PI / .24, .8], LIGHT_OFF = [2 * Math.PI / .42, 1]
const FLASH_ON = [90, 1], FLASH_OFF = [11, 1], SPREAD = [10, 1]
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
const center = cell => cell.left + cell.width / 2
const spring = (x, v = 0) => ({ x, v })

// Closed-form damped spring. Retaining velocity is important on drag reversal
// and when a separate native tab page takes over the same moving lens.
function step(s, target, [omega, zeta], dt) {
  const delta = s.x - target
  const decay = Math.exp(-zeta * omega * dt)
  let distance
  if (zeta === 1) {
    const b = s.v + omega * delta
    distance = (delta + b * dt) * decay
    s.v = (s.v - omega * b * dt) * decay
  } else {
    const wd = omega * Math.sqrt(1 - zeta * zeta)
    const b = (s.v + zeta * omega * delta) / wd
    const sin = Math.sin(wd * dt), cos = Math.cos(wd * dt)
    distance = (delta * cos + b * sin) * decay
    s.v = decay * wd * (b * cos - delta * sin) - zeta * omega * distance
  }
  s.x = target + distance
  const tolerance = Math.max(1, Math.abs(target))
  if (Math.abs(distance) < .0005 * tolerance && Math.abs(s.v) < .005 * tolerance) {
    s.x = target
    s.v = 0
    return false
  }
  return true
}

class TabMotion {
  constructor() {
    this.place(0, 0)
  }

  place(x, width) {
    this.x = spring(x)
    this.width = spring(width)
    this.open = spring(0)
    this.bud = spring(1)
    this.targetX = x
    this.targetW = width
    this.held = this.dragging = this.apart = this.leaving = this.traveling = false
    this.active = false
    this.light = spring(0)
    this.lightX = this.lightY = 0
    this.flashHold = 0
    this.glow = spring(0)
    this.spread = spring(0)
  }

  hold(x, width, apart, touchX, touchY) {
    if (apart) {
      this.place(x, width)
      this.bud.x = 0
      this.open.x = 1
    }
    this.active = this.held = true
    this.apart = apart
    this.leaving = false
    this.targetX = x
    this.targetW = width
    this.lightX = touchX - this.x.x
    this.lightY = touchY
  }

  follow(x, width) {
    this.dragging = true
    this.targetX = x
    this.targetW = width
  }

  settle(cell, dismiss = false) {
    this.held = this.dragging = false
    this.leaving = dismiss && this.apart
    if (this.leaving) {
      this.targetX = this.x.x
      this.targetW = this.width.x
    } else {
      this.apart = false
      this.targetX = center(cell)
      this.targetW = cell.width
    }
    this.active = true
  }

  snapshot(span) {
    return {
      time: Date.now(),
      x: this.x.x / span, vx: this.x.v / span,
      width: this.width.x / span, vw: this.width.v / span,
      open: this.open.x, vo: this.open.v, bud: this.bud.x, vb: this.bud.v,
      light: this.light.x, vl: this.light.v, lightX: this.lightX, lightY: this.lightY,
    }
  }

  resume(frame, span, destination) {
    let elapsed = Math.max(0, (Date.now() - frame.time) / 1000)
    if (elapsed >= .72) { this.place(center(destination), destination.width); return }
    this.place(frame.x * span, frame.width * span)
    this.x.v = frame.vx * span
    this.width.v = frame.vw * span
    this.open = spring(frame.open, frame.vo)
    this.bud = spring(frame.bud, frame.vb)
    this.light = spring(frame.light, frame.vl)
    this.lightX = frame.lightX
    this.lightY = frame.lightY
    this.settle(destination)
    // The outgoing page was already animating while wx.switchTab opened
    // the destination. Continue at the same instant, even on a slow page show.
    while (elapsed > 0 && this.active) {
      const dt = Math.min(1 / 60, elapsed)
      this.advance(dt)
      elapsed -= dt
    }
  }

  advance(dt) {
    const positional = this.dragging ? DRAG : SLIDE
    const x = step(this.x, this.targetX, positional, dt)
    const width = step(this.width, this.targetW, positional, dt)
    const traveling = !this.dragging && Math.abs(this.x.x - this.targetX) > this.targetW * .06
    if (this.traveling && !traveling && !this.held && !this.apart && !this.leaving) this.flashHold = .05
    this.traveling = traveling
    const open = step(this.open, this.held || traveling || this.apart ? 1 : 0, PRESS, dt)
    const bud = step(this.bud, this.leaving ? 0 : 1, PRESS, dt)
    const light = step(this.light, this.held ? 1 : 0, this.held ? LIGHT_ON : LIGHT_OFF, dt)
    const lit = this.flashHold > 0
    this.flashHold = Math.max(0, this.flashHold - dt)
    const flash = step(this.glow, lit ? 1 : 0, lit ? FLASH_ON : FLASH_OFF, dt)
    step(this.spread, lit || this.glow.x > .004 ? 1 : 0, SPREAD, dt)
    const moving = x || width || open || bud || light || flash || lit
    if ((this.leaving && this.bud.x < .02) || (!moving && !this.held && !this.apart)) this.active = false
    return this.active && moving
  }
}

// Pill-only path from bilalgursen/liquid-glass engine.ts and glass-lens.tsx
// (240f035, MIT). Screen coordinates are CSS pixels, measured from the rail.
const vertex = `#version 300 es
void main() {
  vec2 corner = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D uInk;
uniform vec2 uBuffer, uCanvas, uRailOrigin, uRailSize;
uniform vec4 uLens, uRest; // centre xy, half-size zw in rail coordinates
uniform float uUnit, uOpen, uRestOpacity, uLight, uDark;
uniform vec2 uTouch, uGlow;
out vec4 outColor;

const float OPTICS = 0.9; // 80 * 1.35 / 120
float roundedBox(vec2 p, vec2 halfSize, float radius) {
  vec2 q = abs(p) - halfSize + radius;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
}
float pill(vec2 p, vec2 halfSize) {
  return roundedBox(p, halfSize, max(0.0, min(halfSize.x, halfSize.y) - .5 / uUnit));
}
float bevelHeight(vec2 p, vec2 halfSize, float bevel) {
  float t = pow(clamp(-pill(p, halfSize) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(max(0.0, 1.0 - (1.0-t)*(1.0-t)));
}
float coverage(float dist, float aa) { return 1.0 - smoothstep(-aa, aa, dist); }
float ink(vec2 p, float lod) {
  return textureLod(uInk, (p + uRailOrigin) / uCanvas, lod).a;
}
float backgroundAt(vec2 p, float aa) {
  vec2 halfRail = uRailSize * .5;
  float shape = roundedBox(p - halfRail, halfRail, halfRail.y);
  return mix(mix(1.0, .09, uDark), mix(.95, .16, uDark), coverage(shape, aa));
}
float seen(vec2 p, float lod, float aa, float selectedInk) {
  return mix(backgroundAt(p, aa), selectedInk, ink(p, lod));
}
vec4 over(vec4 top, vec4 base) { return top + (1.0 - top.a) * base; }
float dim(float factor) { return pow(clamp(factor, 0.0, 1.0), 1.0 / 2.2); }

void main() {
  vec2 screen = vec2(gl_FragCoord.x, uBuffer.y - gl_FragCoord.y) * uCanvas / uBuffer - uRailOrigin;
  float dpr = uBuffer.x / uCanvas.x;
  float aaPx = .75 / dpr;
  float selectedInk = mix(23.0 / 255.0, 1.0, uDark);
  float mutedInk = mix(115.0 / 255.0, 163.0 / 255.0, uDark);
  float fill = mix(1.0, 64.0 / 255.0, uDark);
  float rest = coverage(roundedBox(screen - uRest.xy, uRest.zw, min(uRest.z,uRest.w)), aaPx) * uRestOpacity;
  float glyph = ink(screen, 0.0);
  vec4 base = over(vec4(vec3(mix(mutedInk, selectedInk, rest)) * glyph, glyph), vec4(vec3(fill * rest), rest));

  vec2 halfSize = uLens.zw / uUnit;
  vec2 local = (screen - uLens.xy) / uUnit;
  float dist = pill(local, halfSize);
  float aa = max(.5 / (dpr * uUnit), .5 * fwidth(dist));
  float mask = coverage(dist, aa);
  float openness = uOpen;
  float ny = local.y / halfSize.y;
  float nx = local.x / halfSize.x;
  float soft = 34.0 * OPTICS * mix(.6, 1.0, openness);
  float offset = 22.0 * OPTICS * mix(.5, 1.0, openness);
  float nearShadow = 1.0 - smoothstep(-6.0, soft, pill(local - vec2(0., offset), halfSize));
  float farShadow = 1.0 - smoothstep(-10.0, soft * 1.5, pill(local - vec2(0., offset * 1.6), halfSize));
  float shadow = (nearShadow + farShadow) * (.12 * mix(.55, 1.0, openness) * openness)
      * (smoothstep(-.1, .9, ny) * .92 + .08) * smoothstep(-4.0, 14.0, dist);
  vec4 outside = vec4(0., 0., 0., 1.0 - dim(1.0 - shadow));
  if (mask <= 0.0) { outColor = over(outside, base); return; }

  float bevel = mix(80.0 * .42, 62.0 * OPTICS, openness);
  float h = bevelHeight(local, halfSize, bevel);
  vec2 ex = vec2(1.25, 0.);
  vec2 ey = ex.yx;
  vec2 gradient = (vec2(bevelHeight(local + ex, halfSize, bevel), bevelHeight(local + ey, halfSize, bevel)) - h) / 1.25;
  vec3 normal = normalize(vec3(-gradient * 42.0, 1.0));
  vec2 dir = normalize(vec2(pill(local + ex, halfSize), pill(local + ey, halfSize)) - dist + 1e-6);
  float edge = 1.0 - smoothstep(0.0, bevel * .35, -dist);
  float refractBy = mix(6.0, 37.0, openness) * OPTICS * mix(.06, 1.0, openness);
  vec2 bend = -dir * refractBy * pow(edge, 1.6) * uUnit;
  vec2 at = uLens.xy + local * uUnit / (1.0 + .12 * openness * h);
  float split = .12 * openness * .35;
  float frost = 1.0 - openness;
  float lod = max(mix(mix(.35, 4.0, frost), mix(2.2, 4.0, frost), pow(edge, 1.3))
                  + log2(uUnit * dpr / 2.27), 0.0);
  vec3 glass = vec3(seen(at + bend * (1.0 + split), lod, aaPx, selectedInk),
                    seen(at + bend, lod, aaPx, selectedInk),
                    seen(at + bend * (1.0 - split), lod, aaPx, selectedInk));
  float topRefl = ((1.0 - smoothstep(-.05, .75, ny)) * (1.0 - nx * .12) * .18 + .02) * openness;
  glass *= pow(1.0 - vec3(1., 1., .72) * topRefl, vec3(1.0 / 2.2));
  glass = mix(glass, vec3(fill), frost);
  float up = max(-dir.y, 0.), down = max(dir.y, 0.);
  float left = max(-dir.x, 0.), right = max(dir.x, 0.);
  float inner = .1 * openness;
  glass *= dim(1.0 - smoothstep(-.19 * bevel, -.024 * bevel, dist) * (up + left * .6 + right * .3 + down * .15) * inner * 2.2);
  glass *= dim(1.0 - smoothstep(-.73 * bevel, -.13 * bevel, dist) * left * inner * 2.);
  float ring = (dist + bevel * .45) / (bevel * .26);
  glass *= dim(1.0 - exp(-ring * ring) * (right * .9 + up * .5 + left * .4 + down * .3) * inner * 1.5);
  float rimWidth = max(1.1 / (dpr * uUnit), 1.0);
  float rim = 1.0 - smoothstep(0., 1.6 * rimWidth, abs(dist + 1.8 * rimWidth));
  float studio = right * right * exp(-pow(abs(local.y) / 30., 2.)) * .9 + down * down * .2 + left * left * .55;
  float fresnel = pow(clamp(1. - normal.z, 0., 1.), 6.);
  float rimColor = mix(1., .6, left * .85);
  glass += vec3(rimColor * (.55 * openness * rim * studio + fresnel * right * .02 * step(.001, .55 * openness)));

  // The native dock has a known white backing. The rim can mirror the rail
  // and its ink from the same texture, without a readback of the page.
  float into = clamp(-dist / max(.01, .58 * min(halfSize.x, halfSize.y)), 0., 1.);
  if (openness > .001 && into < 1.) {
    vec2 rimAt = screen - dir * dist * uUnit;
    float reach = clamp(uRest.w * 2. * .55, 24., 96.);
    float look = reach * (1. - into);
    float roughness = log2(max(1., reach * dpr));
    float beyond = 0., below = 0.;
    for (int i = 0; i < 3; ++i) {
      float ahead = look * (.4 + .3 * float(i));
      float share = i == 0 ? .25 : (i == 1 ? .35 : .4);
      beyond += seen(rimAt + dir * ahead, roughness, aaPx, mutedInk) * share;
      below += seen(rimAt - dir * min(ahead, uLens.w), roughness, aaPx, mutedInk) * share;
    }
    float surface = mix(1., .09, uDark);
    below = mix(surface, below, smoothstep(.08, .24, abs(below - surface)));
    float difference = clamp((beyond - below) * 1.8, -1., 1.);
    float band = (1. - into) * .7 * smoothstep(0., rimWidth * 1.8, -dist);
    float mirror = max(rim, band) * abs(difference) * openness * clamp(openness / .4, 0., 1.);
    glass *= 1. - max(-sign(difference), 0.) * mirror * .65;
    glass += max(vec3(clamp(below + sign(difference), 0., 1.)) - glass, 0.) * mirror;
  }
  vec2 flashOffset = (screen - uLens.xy) / max(1., uGlow.y);
  float flash = 3.55 * uGlow.x * exp(-dot(flashOffset, flashOffset));
  float lum = max(dot(glass, vec3(.2126,.7152,.0722)), 1e-4);
  glass *= pow(lum, 1. / (1. + flash)) / lum;
  float lightRadius = clamp(1.8 * max(uLens.z, uLens.w), 36., 180.);
  glass = mix(glass, vec3(1.), uLight * max(0., 1. - length(screen - uTouch) / lightRadius));
  glass += vec3(1., .92, .86) * smoothstep(.72, .98, 1. - h) * down * .08 * openness;
  glass = mix(glass, vec3(selectedInk), glyph * frost);
  outColor = over(mix(outside, vec4(clamp(glass, 0., 1.), 1.), mask), base);
}`

function getProgram(gl) {
  const program = gl.createProgram()
  if (!program) throw new Error('无法创建 WebGL 程序')
  const shaders = []
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type)
      if (!shader) throw new Error('无法创建着色器')
      shaders.push(shader)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program))
    return program
  } catch (error) {
    gl.deleteProgram(program)
    throw error
  } finally {
    for (const shader of shaders) gl.deleteShader(shader)
  }
}

const sizes = {
  sm: { font: 12, icon: 14, gap: 6 }, md: { font: 13, icon: 16, gap: 6 }, lg: { font: 14, icon: 16, gap: 8 },
}

function paintCell(ctx, cell, size, image) {
  const text = cell.textBox, style = sizes[size] || sizes.md
  const fontSize = parseFloat(text?.fontSize) || style.font
  ctx.font = (text?.fontWeight || '600') + ' ' + fontSize + 'px ' + (text?.fontFamily || '"PingFang SC", sans-serif')
  ctx.textAlign = 'center'
  const metrics = ctx.measureText(cell.label || '')
  const textWidth = text?.width || metrics.width
  const midY = cell.top + cell.height / 2
  // Inline text/image rects can be missing on the first native layout.
  // Reconstruct the same centred flex row from the measured button in that case.
  const iconWidth = image ? cell.iconBox?.width || style.icon : 0
  const gap = image && cell.label ? style.gap : 0
  const left = cell.left + (cell.width - iconWidth - gap - textWidth) / 2
  if (image) {
    const box = cell.iconBox?.width ? cell.iconBox : { left, top: midY - iconWidth / 2, width: iconWidth, height: iconWidth }
    const w = image.naturalWidth || image.width || box.width
    const h = image.naturalHeight || image.height || box.height
    const fit = Math.min(box.width / w, box.height / h)
    ctx.drawImage(image, box.left + (box.width - w * fit) / 2, box.top + (box.height - h * fit) / 2, w * fit, h * fit)
  }
  if (!cell.label) return
  const middle = text?.height ? text.top + text.height / 2 : midY
  let baseline = middle
  if (Number.isFinite(metrics.fontBoundingBoxAscent) && Number.isFinite(metrics.fontBoundingBoxDescent)) {
    ctx.textBaseline = 'alphabetic'
    baseline += (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2
  } else {
    ctx.textBaseline = 'middle'
  }
  const textLeft = text?.width ? text.left : left + iconWidth + gap
  ctx.fillText(cell.label, textLeft + textWidth / 2, baseline)
}

function createTabRenderer(canvas, component) {
  if (!canvas || !wx.createOffscreenCanvas) return null
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false })
  if (!gl) return null
  const inkCanvas = wx.createOffscreenCanvas({ type: '2d', width: 1, height: 1, compInst: component })
  const ctx = inkCanvas?.getContext('2d')
  if (!ctx || !inkCanvas.createImage) return null
  const program = getProgram(gl)
  const texture = gl.createTexture()
  if (!texture) {
    gl.deleteProgram(program)
    throw new Error('无法创建底栏纹理')
  }
  const uniforms = {}
  for (const name of ['Ink', 'Buffer', 'Canvas', 'RailOrigin', 'RailSize', 'Lens', 'Rest', 'Unit', 'Open', 'RestOpacity', 'Glow', 'Light', 'Touch', 'Dark']) {
    uniforms[name] = gl.getUniformLocation(program, 'u' + name)
  }
  const images = new Map()
  let generation = 0, sceneKey, disposed = false, ready = false

  function iconFor(src) {
    if (!src) return null
    if (!images.has(src)) {
      const promise = new Promise((resolve, reject) => {
        // Images belong to the 2D canvas that rasterizes them. WeChat does not
        // allow image objects to be passed between 2D and WebGL canvases.
        const image = inkCanvas.createImage()
        image.onload = () => resolve(image)
        image.onerror = () => reject(new Error('无法加载底栏图标 ' + src))
        image.src = src
      }).catch(error => { images.delete(src); throw error })
      images.set(src, promise)
    }
    return images.get(src)
  }

  async function prepare(scene) {
    const key = JSON.stringify([scene.canvasWidth, scene.canvasHeight, scene.originX, scene.originY, scene.ratio, scene.size, scene.value, scene.cells])
    if (key === sceneKey || disposed) return
    sceneKey = key
    const revision = ++generation
    ready = false
    try {
      const icons = await Promise.all(scene.cells.map(cell => iconFor(
        cell.value === scene.value ? cell.selectedIcon || cell.icon : cell.icon
      )))
      if (disposed || revision !== generation) return
      const width = Math.max(1, Math.round(scene.canvasWidth * scene.ratio))
      const height = Math.max(1, Math.round(scene.canvasHeight * scene.ratio))
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      if (inkCanvas.width !== width) inkCanvas.width = width
      if (inkCanvas.height !== height) inkCanvas.height = height
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, width, height)
      const sx = width / scene.canvasWidth, sy = height / scene.canvasHeight
      ctx.setTransform(sx, 0, 0, sy, scene.originX * sx, scene.originY * sy)
      ctx.fillStyle = '#fff'
      scene.cells.forEach((cell, i) => paintCell(ctx, cell, scene.size, icons[i]))
      // A top-down byte upload avoids cross-canvas TexImageSource differences.
      // This is the only readback. Drag frames only change shader uniforms.
      const pixels = ctx.getImageData(0, 0, width, height).data
      const bytes = ArrayBuffer.isView(pixels)
        ? new Uint8Array(pixels.buffer, pixels.byteOffset, pixels.byteLength)
        : new Uint8Array(pixels)
      gl.useProgram(program)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
      gl.generateMipmap(gl.TEXTURE_2D)
      if (gl.getError() !== gl.NO_ERROR) throw new Error('底栏纹理上传失败')
      gl.uniform1i(uniforms.Ink, 0)
      gl.viewport(0, 0, width, height)
      gl.uniform2f(uniforms.Buffer, width, height)
      gl.uniform2f(uniforms.Canvas, scene.canvasWidth, scene.canvasHeight)
      gl.uniform2f(uniforms.RailOrigin, scene.originX, scene.originY)
      gl.uniform2f(uniforms.RailSize, scene.width, scene.height)
      ready = true
    } catch (error) {
      if (disposed || revision !== generation) return
      sceneKey = undefined
      throw error
    }
  }

  function draw(scene, motion, lens, selected) {
    if (!ready || disposed) return false
    if (gl.isContextLost?.()) throw new Error('WebGL 2 上下文已丢失')
    gl.uniform4f(uniforms.Lens, lens.x, lens.y, lens.width / 2, lens.height / 2)
    gl.uniform4f(uniforms.Rest, selected.left + selected.width / 2, selected.top + selected.height / 2, selected.width / 2, selected.height / 2)
    gl.uniform1f(uniforms.Unit, lens.unit)
    gl.uniform1f(uniforms.Open, lens.open)
    gl.uniform1f(uniforms.RestOpacity, motion.apart ? 1 - clamp(motion.bud.x, 0, 1) : 0)
    gl.uniform2f(uniforms.Glow, motion.glow.x, selected.height * (1.65 + 3 * clamp(motion.spread.x, 0, 1)))
    gl.uniform1f(uniforms.Dark, scene.dark ? 1 : 0)
    gl.uniform1f(uniforms.Light, clamp(motion.light.x, 0, 1) * (scene.dark ? .16 : .3))
    gl.uniform2f(uniforms.Touch, lens.x + motion.lightX, lens.y + motion.lightY)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    return true
  }

  function dispose() {
    if (disposed) return
    disposed = true
    ++generation
    images.clear()
    gl.deleteTexture(texture)
    gl.deleteProgram(program)
  }
  return { prepare, draw, dispose }
}

function relative(box, rail) {
  return { left: box.left - rail.left, top: box.top - rail.top, width: box.width, height: box.height }
}

function nearest(cells, x) {
  return cells.reduce((a, b) => Math.abs(center(a) - x) <= Math.abs(center(b) - x) ? a : b)
}

Component({
  properties: {
    options: { type: Array, value: [] }, value: String, label: String, size: { type: String, value: 'md' },
    layout: { type: String, value: 'auto' },
    action: { type: Object, value: null }, flight: { type: Object, value: null }, dark: Boolean,
  },
  data: { heights: CONTROL_HEIGHT, drawing: '', lensStyle: '', sampleStyle: '', frost: 1, samples: [], scrollLocked: false, scrollTarget: 0 },
  observers: {
    'value, flight, options, action, size, dark, layout': function () { if (this._ready) this.measure() },
  },
  lifetimes: {
    ready() {
      this._motion = new TabMotion()
      this._ready = true
      this._visible = this._visible !== false
      this.measure()
    },
    detached() {
      this._ready = false
      this.stopInteraction()
      this.detachCanvas()
    },
  },
  pageLifetimes: {
    show() {
      this._visible = true
      this._triedGL = false
      if (this._ready) this.measure()
    },
    hide() { this._visible = false; this.stopInteraction() },
    resize() { if (this._ready) this.measure() },
  },
  methods: {
    measure() {
      if (!this._visible) return
      const revision = this._measureRevision = (this._measureRevision || 0) + 1
      const query = this.createSelectorQuery()
      const boxes = { dataset: true, rect: true, size: true }
      query.select('.lg-tabs').boundingClientRect()
      query.selectAll('.lg-tabs__item').fields(boxes)
      query.selectAll('.lg-tabs__item .lg-tabs__label').fields({ ...boxes, computedStyle: ['fontSize', 'fontWeight', 'fontFamily'] })
      query.selectAll('.lg-tabs__item .lg-tabs__image').fields(boxes)
      query.select('#tab-glass-canvas').fields({ node: true, rect: true, size: true })
      if (this.data.layout === 'scroll') query.select('.lg-tabs-viewport').fields({ rect: true, size: true, scrollOffset: true })
      query.exec(([rail, items, labels, icons, layer, viewport]) => {
        if (!this._ready || !this._visible || revision !== this._measureRevision || !rail?.width || !items?.length) return
        const options = this.data.options, action = this.data.action
        // Query only the real controls; a fallback lens can contain another copy of their ink.
        const cells = items.map(box => {
          const value = box.dataset?.value
          const item = options.find(option => option.value === value) || action
          if (!item || item.value !== value) return null
          const label = labels?.find(label => label.dataset?.value === value)
          const icon = icons?.find(icon => icon.dataset?.value === value)
          return { ...item, ...relative(box, rail), iconBox: icon && relative(icon, rail),
            textBox: label && { ...relative(label, rail), fontSize: label.fontSize, fontWeight: label.fontWeight, fontFamily: label.fontFamily } }
        }).filter(Boolean)
        const choices = cells.filter(cell => cell.value !== action?.value)
        const selected = choices.find(cell => cell.value === this.data.value)
        if (!selected) return
        const ratio = wx.getWindowInfo?.().pixelRatio || wx.getSystemInfoSync().pixelRatio || 1
        const scene = { width: rail.width, height: rail.height, left: rail.left, top: rail.top,
          canvasWidth: layer?.width || rail.width + 32, canvasHeight: layer?.height || rail.height + 72,
          originX: Number.isFinite(layer?.left) ? rail.left - layer.left : 16,
          originY: Number.isFinite(layer?.top) ? rail.top - layer.top : 20,
          ratio: clamp(ratio, 1, 2), size: this.data.size, dark: this.data.dark,
          value: selected.value, cells, choices, selected, scrollLeft: viewport?.scrollLeft ?? 0,
          overflow: viewport ? Math.max(0, rail.width - viewport.width) : 0 }
        const old = this._scene
        if (old && (old.width !== scene.width || old.height !== scene.height)) this.stopInteraction()
        this._scene = scene
        if (viewport) {
          this._scrollLeft = scene.scrollLeft
          if (!this._finger) this.revealSelected(rail, viewport, selected, revision)
        }
        this.attachCanvas(layer?.node)
        const renderer = this._renderer
        if (renderer) {
          renderer.prepare(scene).then(() => {
            if (renderer === this._renderer) this.wake()
          }).catch(error => {
            if (renderer === this._renderer) this.onCanvasError(error)
          })
        }
        this.syncSelection(old)
      })
    },

    revealSelected(rail, viewport, selected, revision) {
      const left = rail.left + selected.left, right = left + selected.width
      const delta = left < viewport.left ? left - viewport.left - 4 : Math.max(0, right - viewport.right + 4)
      const offset = this._scrollLeft
      const target = clamp(offset + delta, 0, this._scene.overflow)
      if (Math.abs(target - offset) <= 1) return
      // The user may have scrolled by hand since the last scroll-left command.
      const reveal = () => { if (this._ready && revision === this._measureRevision) this.setData({ scrollTarget: target }) }
      if (this.data.scrollTarget === target) this.setData({ scrollTarget: offset }, reveal)
      else reveal()
    },
    localX(clientX) {
      const scene = this._scene
      return clientX - scene.left + (this._scrollLeft ?? scene.scrollLeft) - scene.scrollLeft
    },
    onRailScroll(event) {
      this._scrollLeft = event.detail.scrollLeft
      if (this._finger && !this.data.scrollLocked && Math.abs(this._scrollLeft - this._finger.scrollLeft) > 2) this.browse()
    },
    browse() {
      if (this._finger.browsing) return
      this._finger.browsing = true
      clearTimeout(this._hold)
      this.restoreSelection(true)
    },

    attachCanvas(node) {
      if (!node) return
      if (this._canvas !== node) {
        this.detachCanvas()
        this._canvas = node
        this._useTimer = false
        this._lost = event => { event?.preventDefault?.(); this.onCanvasError() }
        this._restored = () => { this._triedGL = false; this.measure() }
        node.addEventListener?.('webglcontextlost', this._lost)
        node.addEventListener?.('webglcontextrestored', this._restored)
      }
      if (this._renderer || this._triedGL) return
      this._triedGL = true
      try { this._renderer = createTabRenderer(node, this) }
      catch (error) { this.onCanvasError(error) }
    },
    detachCanvas() {
      if (this._canvas) {
        this._canvas.removeEventListener?.('webglcontextlost', this._lost)
        this._canvas.removeEventListener?.('webglcontextrestored', this._restored)
      }
      this._renderer?.dispose()
      this._renderer = this._canvas = null
      this._triedGL = false
    },
    onCanvasError(error) {
      if (error?.message) console.warn('[GlassTabs] ' + error.message)
      this._renderer?.dispose()
      this._renderer = null
      this._triedGL = true
      this.cancelFrame()
      if (this.data.drawing === 'webgl' && this._ready) this.setData({ drawing: '' })
      this.wake()
    },

    syncSelection(old) {
      const { choices, selected, width } = this._scene
      const motion = this._motion
      const flight = this.data.flight
      const from = choices.find(cell => cell.value === flight?.from)
      if (from && flight.to === selected.value && this._played !== flight.time && Date.now() - flight.time < 720) {
        this._played = flight.time
        if (flight.lens) motion.resume(flight.lens, width, selected)
        else {
          motion.place(center(selected) + (center(from) - center(selected)) * flight.remaining,
            selected.width + (from.width - selected.width) * flight.remaining)
          motion.settle(selected)
        }
      } else if (old && old.value !== selected.value) {
        const previous = choices.find(cell => cell.value === old.value)
        if (previous && !motion.active) motion.place(center(previous), previous.width)
        motion.settle(selected)
      } else if (!motion.active) motion.place(center(selected), selected.width)
      this.wake()
    },

    wake() {
      if (!this._ready || !this._visible || !this._motion?.active || this._cancelFrame) return
      const canvas = this._canvas
      // Present the first frame before revealing the canvas. Some clients
      // suspend canvas RAF while its view is transparent.
      if (this._renderer && this.data.drawing === 'webgl' && !this._useTimer && canvas?.requestAnimationFrame) {
        try {
          const id = canvas.requestAnimationFrame(() => this.paint())
          this._cancelFrame = () => canvas.cancelAnimationFrame?.(id)
          return
        } catch { this._useTimer = true }
      }
      const delay = this._lastFrame ? 1000 / (this._renderer ? 60 : 30) : 0
      const id = setTimeout(() => this.paint(), delay)
      this._cancelFrame = () => clearTimeout(id)
    },
    cancelFrame() {
      this._cancelFrame?.()
      this._cancelFrame = null
      this._lastFrame = 0
    },
    paint() {
      this._cancelFrame = null
      const motion = this._motion, scene = this._scene
      if (!this._ready || !this._visible || !scene || !motion.active) return
      const now = Date.now()
      const dt = this._lastFrame ? clamp((now - this._lastFrame) / 1000, .001, 1 / 30) : 1 / 60
      this._lastFrame = now
      const moving = motion.advance(dt)
      if (!motion.active) {
        this._lastFrame = 0
        if (this.data.drawing) this.setData({ drawing: '' })
        return
      }
      const selected = scene.selected
      const p = clamp(motion.open.x, -.12, 1.15)
      const bud = clamp(motion.bud.x, .001, 1.15)
      const lens = { x: motion.x.x, y: selected.top + selected.height / 2,
        width: motion.width.x * (1 + .12 * p) * bud, height: selected.height * (1 + .35 * p) * bud,
        open: clamp(p, 0, 1), unit: selected.height / 80 * bud }
      let drawn = false
      try { drawn = this._renderer?.draw(scene, motion, lens, selected) }
      catch (error) { this.onCanvasError(error) }
      if (drawn) {
        if (this.data.drawing !== 'webgl') this.setData({ drawing: 'webgl' })
      } else {
        const zoom = 1 + .12 * lens.open
        const lensStyle = 'left:' + (lens.x - lens.width / 2) + 'px;top:' + (lens.y - lens.height / 2) +
          'px;width:' + lens.width + 'px;height:' + lens.height + 'px'
        const sampleStyle = 'transform:translateX(' + (-lens.x * zoom) + 'px) scale(' + zoom + ')'
        const samples = this.data.drawing !== 'native' ? { samples: scene.cells } : {}
        this.setData({ drawing: 'native', lensStyle, sampleStyle, frost: 1 - lens.open, ...samples })
      }
      if (moving) this.wake()
      else this._lastFrame = 0
    },

    stopInteraction() {
      this.cancelFrame()
      clearTimeout(this._hold)
      clearTimeout(this._grace)
      this._finger = null
      if (this._ready && this.data.scrollLocked) this.setData({ scrollLocked: false })
      if (this._motion) this._motion.active = false
      if (this._ready && this.data.drawing) this.setData({ drawing: '' })
    },
    restoreSelection(dismiss = false) {
      clearTimeout(this._grace)
      if (!this._motion?.active || !this._scene) return
      this._motion.settle(this._scene.selected, dismiss)
      this.wake()
    },
    press(event) {
      const point = event.changedTouches?.[0] || event.touches?.[0]
      const scene = this._scene
      const cell = scene?.choices.find(item => item.value === event.currentTarget.dataset.value)
      if (!point || !cell || this._finger) return
      clearTimeout(this._grace)
      clearTimeout(this._hold)
      this._ignoreTap = 0
      const x = this.localX(point.clientX)
      const midY = cell.top + cell.height / 2
      const finger = this._finger = { id: point.identifier, start: x, x, y: clamp(point.clientY - scene.top, cell.top, cell.top + cell.height),
        clientX: point.clientX, clientY: point.clientY, scrollLeft: this._scrollLeft ?? 0, moved: false, browsing: false }
      // Embedded controls travel vertically with their page between layouts.
      if (this.data.layout !== 'auto') {
        this.createSelectorQuery().select('.lg-tabs').boundingClientRect(rail => {
          if (!rail || this._finger !== finger) return
          scene.top = rail.top
          finger.y = clamp(point.clientY - rail.top, cell.top, cell.top + cell.height)
          this._motion.lightY = finger.y - midY
        }).exec()
      }
      const motion = this._motion
      if (cell.value === scene.value || motion.active && !motion.leaving) {
        if (!motion.active) motion.place(center(scene.selected), scene.selected.width)
        motion.hold(center(scene.selected), scene.selected.width, false, x, this._finger.y - scene.selected.top - scene.selected.height / 2)
        this.wake()
      }
      if (scene.overflow > 1 || !motion.held) this._hold = setTimeout(() => {
        if (this._finger !== finger || finger.browsing) return
        if (scene.overflow > 1) this.setData({ scrollLocked: true })
        if (!motion.held) this.appear()
      }, 100)
    },
    appear() {
      const finger = this._finger
      if (!finger || !this._visible) return
      const cells = this._scene.choices
      const x = clamp(finger.x, center(cells[0]), center(cells[cells.length - 1]))
      const cell = nearest(cells, x)
      this._motion.hold(x, cell.width, true, finger.x, finger.y - cell.top - cell.height / 2)
      this.wake()
    },
    drag(event) {
      const finger = this._finger
      const point = finger && event.touches?.find(touch => touch.identifier === finger.id)
      if (!point || finger.browsing) return
      const scene = this._scene
      const dx = Math.abs(point.clientX - finger.clientX), dy = Math.abs(point.clientY - finger.clientY)
      if (this.data.layout !== 'auto' && !finger.moved &&
        (dy > 6 && dy > dx || scene.overflow > 1 && !this.data.scrollLocked && dx >= 4)) {
        this.browse()
        return
      }
      finger.x = this.localX(point.clientX)
      finger.y = point.clientY - scene.top
      if (!finger.moved && Math.abs(finger.x - finger.start) < 4) return
      finger.moved = true
      clearTimeout(this._hold)
      if (!this._motion.held) this.appear()
      const cells = scene.choices
      const x = clamp(finger.x, center(cells[0]), center(cells[cells.length - 1]))
      this._motion.follow(x, nearest(cells, x).width)
      this.wake()
    },
    release(event) {
      const finger = this._finger
      if (!finger) return
      const released = event.changedTouches?.find(point => point.identifier === finger.id)
      if (event.changedTouches?.length && !released) return
      clearTimeout(this._hold)
      this._finger = null
      if (this.data.scrollLocked) this.setData({ scrollLocked: false })
      const cancelled = event.type === 'touchcancel'
      if (cancelled || finger.moved || finger.browsing) this._ignoreTap = Date.now() + 180
      if (finger.browsing) return
      if (!cancelled && finger.moved) {
        const x = Number.isFinite(released?.clientX) ? this.localX(released.clientX) : finger.x
        const target = nearest(this._scene.choices, x)
        if (target.value !== this.data.value) { this.choose(target.value); return }
      }
      if (!this._motion.active) return
      if (this._motion.apart && !cancelled && !finger.moved) {
        this._motion.held = this._motion.dragging = false
        this._grace = setTimeout(() => this.restoreSelection(true), 80)
      } else this.restoreSelection(cancelled)
    },
    choose(value) {
      if (!this._ready || !this._visible) return
      clearTimeout(this._grace)
      if (value === this.data.value) { this.restoreSelection(); return }
      const scene = this._scene
      const target = scene?.choices.find(cell => cell.value === value)
      const detail = { value }
      if (target) {
        const motion = this._motion
        if (!motion.active) motion.place(center(scene.selected), scene.selected.width)
        detail.lens = motion.snapshot(scene.width)
        motion.settle(target)
        this.wake()
      }
      this.triggerEvent('select', detail)
    },
    tap(event) {
      if (Date.now() >= (this._ignoreTap || 0)) this.choose(event.currentTarget.dataset.value)
    },
    actionTap() { this.triggerEvent('action', { value: this.data.action.value }) },
  },
})
