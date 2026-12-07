import { onBeforeUnmount, onMounted, ref } from 'vue'
import { clamp, PULL, rubberBand, SPRINGS, stepSpring } from '../render/engine'
import { useMeasure, type Box } from './platform'

// No DOM or pointer capture in the mini program. Measure once per press and keep
// the original pull limits, spring frequency, damping and stretch in logical px.
export function useButtonTouch(enabled: () => boolean, pull: () => boolean, selector = '.lg-button') {
  const measure = useMeasure(selector),
    contact = ref({ dx: 0, dy: 0, x: 0, y: 0, down: 0 }),
    transform = ref('')
  const x = { x: 0, v: 0 },
    y = { x: 0, v: 0 },
    swell = { x: 0, v: 0 }
  let box: Box | undefined,
    id: number | undefined,
    ox = 0,
    oy = 0,
    px = 0,
    py = 0,
    turn = 0,
    last = 0
  let pulseUntil = 0,
    releasePulse: ReturnType<typeof setTimeout> | undefined
  let frame: ReturnType<typeof setTimeout> | undefined
  function tick() {
    frame = undefined
    if (!box) return
    const now = Date.now(),
      dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
    last = now
    const size = Math.max(box.width, box.height),
      small = size <= PULL.smallUntil
    const reach = small
      ? PULL.smallReach + PULL.smallReachPerPx * size
      : Math.min(PULL.reachMax, PULL.reach + PULL.reachPerPx * size)
    const tracking = id !== undefined && enabled(),
      stretch = tracking && pull()
    const dx = small ? px - ox : px - clamp(px, box.left, box.right),
      dy = small ? py - oy : py - clamp(py, box.top, box.bottom)
    const spring = tracking
      ? { omega: (2 * Math.PI) / (PULL.follow + PULL.followPerPx * size), zeta: 1 }
      : { omega: (2 * Math.PI) / PULL.release, zeta: 1 - PULL.releaseBounce }
    const mx = stepSpring(x, stretch ? rubberBand(dx, reach, PULL.resistance) : 0, spring, dt),
      my = stepSpring(y, stretch ? rubberBand(dy, reach, PULL.resistance) : 0, spring, dt)
    const press = stepSpring(swell, Number(tracking || now < pulseUntil), SPRINGS.press, dt)
    const most = small ? PULL.smallStretchMax : PULL.stretchMax
    const along = (s: typeof x, length: number) =>
      Math.min(
        most,
        (PULL.stretch * Math.abs(s.x)) / Math.max(1, length) + PULL.stretchPerSpeed * Math.abs(s.v),
      )
    const kx = along(x, box.width),
      ky = along(y, box.height),
      grow = 1 + 0.055 * swell.x
    contact.value = { dx: x.x, dy: y.x, x: px - box.left, y: py - box.top, down: Math.max(0, swell.x) }
    transform.value =
      'translate(' +
      x.x.toFixed(2) +
      'px,' +
      y.x.toFixed(2) +
      'px) scale(' +
      ((grow * (1 + kx)) / Math.sqrt(1 + ky)).toFixed(4) +
      ',' +
      ((grow * (1 + ky)) / Math.sqrt(1 + kx)).toFixed(4) +
      ')'
    if (mx || my || press) wake()
    else if (!tracking && now >= pulseUntil) {
      transform.value = ''
      last = 0
    }
  }
  function wake() {
    if (!frame) frame = setTimeout(tick, 16)
  }
  function pulse(seconds: number) {
    if (!box) return
    px = box.left + box.width / 2
    py = box.top + box.height / 2
    pulseUntil = Date.now() + seconds * 1000
    clearTimeout(releasePulse)
    releasePulse = setTimeout(wake, seconds * 1000)
    wake()
  }
  let disposed = false
  onMounted(async () => {
    const measured = await measure()
    if (!disposed && id === undefined) box = measured
  })
  function down(e: any) {
    if (id !== undefined || !enabled() || !e.touches?.length) return
    const t = e.touches[0],
      revision = ++turn
    id = t.identifier
    last = 0
    ox = px = t.clientX
    oy = py = t.clientY
    // A fast tap may finish before the async WXML measurement returns.
    if (box) {
      clearTimeout(frame)
      tick()
    }
    measure().then((rect) => {
      if (rect && turn === revision) {
        box = rect
        last = 0
        wake()
      }
    })
  }
  function move(e: any) {
    const t = (Array.from(e.changedTouches || []) as any[]).find((t) => t.identifier === id)
    if (t) {
      px = t.clientX
      py = t.clientY
      wake()
    }
  }
  function end(e: any) {
    if (
      id === undefined ||
      (e.type !== 'touchcancel' &&
        !(Array.from(e.changedTouches || []) as any[]).some((t) => t.identifier === id))
    )
      return
    id = undefined
    turn++
    wake()
  }
  onBeforeUnmount(() => {
    clearTimeout(releasePulse)
    disposed = true
    ++turn
    clearTimeout(frame)
  })
  return { transform, contact, down, move, end, pulse }
}

/** App and H5 receive pointer events in the renderer. WXML sends touch samples to its lens. */
export function useNativePress(selector: string, enabled: () => boolean) {
  let motion: ReturnType<typeof useButtonTouch> | undefined
  // #ifdef MP-WEIXIN
  motion = useButtonTouch(enabled, () => true, selector)
  // #endif
  return {
    pulse: (seconds: number) => motion?.pulse(seconds),
    style: () => motion?.transform.value,
    contact: () => motion?.contact.value,
    down: (event: any) => motion?.down(event),
    move: (event: any) => motion?.move(event),
    end: (event: any) => motion?.end(event),
  }
}
