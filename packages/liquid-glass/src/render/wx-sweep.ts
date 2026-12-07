import { nextTick } from 'vue'
import { glassWindow } from '../logic/platform'
import type { NativeTurn } from '../logic/native-sweep'
import { nativeWave } from './native-wave'
import { paintBackdrop, readBackdrop, wxCanvas } from './wx-backdrop'

type Canvas = HTMLCanvasElement & { requestAnimationFrame?: (f: () => void) => number }
export type WaveOverlay = { mode: 'off' | 'gl' | 'ring'; mirror?: string; ringStyle?: string }
type Overlay = (state: WaveOverlay) => void
const frame = () => new Promise<void>((resolve) => setTimeout(resolve, 18))
const snap = async (w: number, h: number, density: number, flipX: boolean, flipY: boolean) => {
  const nodes = await readBackdrop(undefined, true)
  const region = nodes.find((node) => node.dataset.lgScene)
  const image = await paintBackdrop(nodes, { left: 0, top: 0, width: w, height: h }, density, '#f7f8fb')
  if (!flipX && !flipY) return { image, region }
  const copy = wxCanvas('2d', image.width, image.height),
    ctx = copy.getContext('2d')!
  ctx.translate(flipX ? image.width : 0, flipY ? image.height : 0)
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1)
  ctx.drawImage(image, 0, 0)
  return { image: copy, region }
}

// An onscreen WebGL2 canvas is mounted only for a transition. Page and control touches remain native.
export async function wxSweep(
  turn: NativeTurn,
  query: () => Promise<Canvas | undefined>,
  show: Overlay,
  alive: () => boolean,
) {
  const box = await turn.origin?.measure?.()
  if (!alive()) return
  const { width, height } = glassWindow()
  const x = box ? box.left + box.width / 2 : width / 2,
    y = box ? box.top + box.height / 2 : height / 2
  const mirror = 'scale(' + (turn.from === 'right' ? -1 : 1) + ',' + (turn.from === 'top' ? -1 : 1) + ')'
  let wave: ReturnType<typeof nativeWave> | undefined
  try {
    if (turn.look !== 'wave') throw new Error('Band requested')
    show({ mode: 'gl', mirror })
    await nextTick()
    const canvas = await query()
    if (!canvas || !alive()) throw new Error('No wave surface')
    const density = Math.min(1.5, uni.getSystemInfoSync().pixelRatio || 1, 1400 / Math.max(width, height))
    canvas.width = Math.max(2, Math.round(width * density))
    canvas.height = Math.max(2, Math.round(height * density))
    wave = nativeWave(canvas, width, height, box, turn.from, {
      upload(gl, source) {
        const picture = source as HTMLCanvasElement
        const pixels = picture.getContext('2d')!.getImageData(0, 0, picture.width, picture.height)
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          picture.width,
          picture.height,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          new Uint8Array(pixels.data.buffer),
        )
      },
    })
    const prior = await snap(width, height, density, wave.flipX, wave.flipY)
    wave.setScreen(prior.image, 'content')
    if (prior.region) wave.hold(prior.region)
    if (!alive()) return
    await turn.change()
    await frame()
    if (!alive()) return
    wave.setScreen((await snap(width, height, density, wave.flipX, wave.flipY)).image, 'revealed')
    const start = Date.now()
    while (alive() && wave.draw(Date.now() - start)) await frame()
  } catch {
    if (!alive()) return
    const radius = Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)))
    show({
      mode: 'ring',
      ringStyle: 'left:' + x + 'px;top:' + y + 'px;width:' + radius * 2 + 'px;height:' + radius * 2 + 'px',
    })
    await turn.change()
    await new Promise((resolve) => setTimeout(resolve, 760))
  } finally {
    wave?.dispose()
    if (alive()) show({ mode: 'off' })
  }
}
