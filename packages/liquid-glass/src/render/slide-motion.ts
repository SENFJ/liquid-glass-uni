// GlassSlideToConfirm interaction and springs, bilalgursen/liquid-glass@240f035 (MIT).
// Coordinates and velocities are CSS px and px/ms on every input backend.
import { SPRINGS, clamp, lerp, stepSpring, type Spring } from './engine'
export { CONTROL_HEIGHT as SLIDE_HEIGHT } from '../static/control-size.js'

export type SlideOptions = {
  state: 'idle' | 'pending' | 'success' | 'error'
  threshold: number
  disabled: boolean
  hint: boolean
  shimmers: boolean
  fill: boolean
  mirror: boolean
  customIcon: boolean
  resetToken?: number
}
export const HINT_EVERY = 4200
const FLICK = { from: 0.5, speed: 0.6, window: 80 }
const HOME = { omega: 22, zeta: 0.75 }
const DRAW = { omega: 13.4, zeta: 1 }
const TAIL = { omega: 17, zeta: 0.8 }
const MEMBRANE = { omega: 24, zeta: 0.32 }
const SPIN = { omega: 18, zeta: 1 }
const DISSOLVE = { omega: 40, zeta: 1 }
const MORPH = { omega: 20, zeta: 1 }
const SWAP = { omega: 30, zeta: 1 }
export const SLIDE_CHEVRON = [9.5, 5.5, 16, 12, 9.5, 18.5]
export const SLIDE_CHECK = [4.5, 12.75, 10.5, 18.75, 19.5, 5.25]
export function slideMark(k: number) {
  return SLIDE_CHEVRON.map((n, i) => +lerp(n, SLIDE_CHECK[i], k).toFixed(2))
}
export function slidePath(k: number) {
  const p = slideMark(k)
  return `M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}`
}

export function createSlideMotion(initial: SlideOptions, confirm: () => void, light?: () => void) {
  let options = initial,
    travel = 1,
    diameter = 40,
    pad = 4
  let input: 'none' | 'drag' | 'hold' | 'keys' = 'none'
  let locked = initial.state === 'pending' || initial.state === 'success'
  let arrived = locked,
    reopening = false,
    homing = false,
    touched = false
  let greeted = initial.state === 'success',
    goal = 0,
    grab = 0,
    finger = -1,
    hold = 0,
    keys = 0
  let trail: { x: number; t: number }[] = []
  const spring = (at = 0): Spring => ({ x: at, v: 0 })
  const x = spring(),
    tail = spring(),
    press = spring(),
    swell = spring(),
    collapse = spring(+locked)
  const spin = spring(),
    dissolve = spring(),
    morph = spring(),
    swap = spring(),
    popX = spring(),
    popY = spring()
  const available = () =>
    !locked && !options.disabled && options.state !== 'pending' && options.state !== 'success'
  const commit = () => {
    locked = true
    input = 'none'
    finger = -1
    trail = []
  }
  function size(width: number, height: number, thumb: number) {
    travel = Math.max(1, width - height)
    diameter = thumb
    pad = (height - thumb) / 2
    if (arrived && input === 'none') x.x = tail.x = travel
  }
  function cancel() {
    input = 'none'
    finger = -1
    trail = []
  }
  function update(value: SlideOptions) {
    const wasBusy = options.state === 'pending' || options.state === 'success'
    const reset = options.resetToken !== value.resetToken
    options = value
    if (reset) {
      cancel()
      touched = false
      if (locked) {
        arrived = false
        reopening = true
      } else homing = true
    }
    if (value.disabled) cancel()
    if (locked && ((wasBusy && value.state === 'idle') || value.state === 'error')) {
      arrived = false
      reopening = true
      cancel()
    }
  }
  function down(id: number, local: number, t: number) {
    if (!available() || input === 'drag' || local < pad + x.x - 10 || local > pad + x.x + diameter + 10)
      return false
    touched = true
    finger = id
    input = 'drag'
    grab = local - x.x
    goal = x.x
    trail = [{ x: x.x, t }]
    return true
  }
  function move(id: number, local: number, t: number) {
    if (id !== finger || input !== 'drag') return false
    goal = local - grab
    trail.push({ x: goal, t })
    while (trail.length > 2 && t - trail[0].t > FLICK.window) trail.shift()
    if (goal >= travel) commit()
    return true
  }
  function up(id: number, t: number, cancelled: boolean) {
    if (id !== finger || input !== 'drag') return false
    const way = clamp(goal / travel),
      first = trail[0],
      elapsed = t - first.t
    const speed = elapsed > 0 && elapsed <= FLICK.window * 2 ? (goal - first.x) / elapsed : 0
    if (!cancelled && (way >= options.threshold || (way >= FLICK.from && speed >= FLICK.speed))) commit()
    else cancel()
    return true
  }
  function key(key: string, repeat: boolean) {
    if (!available() || input === 'drag') return false
    const steps: Record<string, number> = {
      ArrowRight: 0.1,
      ArrowUp: 0.1,
      ArrowLeft: -0.1,
      ArrowDown: -0.1,
      PageUp: 0.25,
      PageDown: -0.25,
    }
    const holding = key === ' ' || key === 'Enter'
    if (!(key in steps) && !holding && key !== 'Home' && key !== 'End') return false
    touched = true
    if (holding) {
      if (!repeat) {
        input = 'hold'
        hold = clamp(x.x / travel)
      }
    } else {
      keys = key === 'Home' ? 0 : key === 'End' ? 1 : clamp((input === 'keys' ? keys : 0) + steps[key])
      input = 'keys'
      if (keys >= 0.999) commit()
      else if (keys <= 0.001) input = 'none'
    }
    return true
  }
  function releaseKey(blur = false) {
    if (input === 'hold' || (blur && input === 'keys')) input = 'none'
  }
  function nudge() {
    if (touched || !options.hint || !available() || input !== 'none') return false
    x.v = 8 * diameter
    return true
  }
  function step(dt: number, still: boolean, lens: boolean) {
    let target = locked ? travel : 0
    if (input === 'drag')
      target = goal < 0 ? (pad * goal) / (diameter / 2 - goal) : Math.min(goal, travel)
    if (input === 'keys') target = keys * travel
    if (input === 'hold') {
      hold = still ? 1 : Math.min(1, hold + dt / 0.9)
      target = hold * travel
      if (hold >= 1) commit()
    }
    let moving = false
    const advance = (s: Spring, to: number, shape: typeof HOME) => {
      if (still) {
        s.x = to
        s.v = 0
        return false
      }
      const active = stepSpring(s, to, shape, dt)
      if (active) moving = true
      return active
    }
    const following = input === 'drag' || input === 'hold'
    if (input !== 'none') homing = false
    if (!advance(x, target, following ? SPRINGS.drag : homing ? HOME : SPRINGS.slide)) homing = false
    const clear = lens && !still && (following || Math.abs(x.x - target) > diameter * 0.06)
    advance(press, +clear, SPRINGS.press)
    advance(tail, x.x, TAIL)
    advance(swell, +(!still && following), MEMBRANE)
    if (locked && !arrived && !reopening && Math.abs(x.x - travel) <= diameter * 0.06) {
      arrived = true
      touched = true
      confirm()
    }
    advance(collapse, +arrived, DRAW)
    if (reopening && collapse.x <= 0.09) {
      reopening = locked = false
      moving = homing = true
    }
    const confirmed = options.state === 'success' && input === 'none' && collapse.x > 0.99
    if (confirmed && !greeted && !still) {
      popX.v += 29
      popY.v += 18.7
      light?.()
    }
    greeted = confirmed
    const spinning = options.state === 'pending' && collapse.x > 0.6
    const dissolved = confirmed || (options.state !== 'success' && dissolve.x > 0.5 && collapse.x > 0.75)
    advance(spin, +spinning, spinning ? SPIN : DISSOLVE)
    advance(dissolve, +dissolved, DISSOLVE)
    advance(morph, +confirmed, MORPH)
    advance(swap, +dissolved, options.customIcon ? SWAP : DISSOLVE)
    advance(popX, 0, SPRINGS.hoverX)
    advance(popY, 0, SPRINGS.hoverY)
    return {
      moving: moving || (input === 'hold' && !still),
      clear: clear || (locked && !options.fill && press.x > 0.5),
    }
  }
  return {
    x,
    tail,
    press,
    swell,
    collapse,
    spin,
    dissolve,
    morph,
    swap,
    popX,
    popY,
    get input() {
      return input
    },
    get options() {
      return options
    },
    get travel() {
      return travel
    },
    size,
    down,
    move,
    up,
    key,
    releaseKey,
    cancel,
    update,
    step,
    nudge,
  }
}
