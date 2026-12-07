// GlassAccordion tile springs, bilalgursen/liquid-glass@240f035 (MIT).
export type Spring = { x: number; v: number; to: number }
export const tileSpring = (x: number): Spring => ({ x, v: 0, to: x })

/** One step of a spring on a mass of 1, in slices of a quarter of a millisecond at most (coarser ones lose some of the bounce). Returns whether it still moves. */
export function stepTile(s: Spring, stiffness: number, damping: number, dt: number) {
  if (s.x === s.to && s.v === 0) return false
  const slices = Math.max(1, Math.ceil(dt / 0.00025))
  const h = dt / slices
  for (let i = 0; i < slices; i++) {
    s.v += (-stiffness * (s.x - s.to) - damping * s.v) * h
    s.x += s.v * h
  }
  if (Math.abs(s.x - s.to) < 0.05 && Math.abs(s.v) < 0.5) {
    s.x = s.to
    s.v = 0
    return false
  }
  return true
}

export function tileFeel(quick: boolean, bounce: boolean) {
  return { k: quick ? 545 : 300, c: quick ? (bounce ? 35 : 47) : bounce ? 20 : 35 }
}
