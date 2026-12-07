import { describe, expect, it } from 'vitest'
import { clamp, lerp, stepSpring, SPRINGS, glassTempo, setGlassTempo } from '../src/render/engine'

describe('physics & engine utilities', () => {
  it('clamps and interpolates values accurately', () => {
    expect(clamp(1.5)).toBe(1)
    expect(clamp(-2, 0, 10)).toBe(0)
    expect(lerp(10, 20, 0.25)).toBe(12.5)
  })

  it('converges spring to target', () => {
    const s = { x: 0, v: 0 }
    let moving = true
    for (let i = 0; i < 300 && moving; i++) {
      moving = stepSpring(s, 1, SPRINGS.dropletOut, 1 / 60)
    }
    expect(moving).toBe(false)
    expect(s.x).toBe(1)
    expect(s.v).toBe(0)
  })

  it('updates global glass tempo', () => {
    setGlassTempo('quick')
    expect(glassTempo()).toBe('quick')
    setGlassTempo('default')
    expect(glassTempo()).toBe('default')
  })
})
