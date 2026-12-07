import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { createGlassToaster } from '../src/logic/toast'

describe('createGlassToaster', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows, auto-dismisses, pauses and resumes toasts', () => {
    const api = createGlassToaster()
    const id = api.show('Saved', { duration: 1000 })
    expect(api.items.value).toHaveLength(1)
    expect(api.items.value[0].title).toBe('Saved')

    vi.advanceTimersByTime(600)
    api.pause(id)
    vi.advanceTimersByTime(2000)
    expect(api.items.value).toHaveLength(1)

    api.resume(id)
    vi.advanceTimersByTime(450)
    expect(api.items.value).toHaveLength(0)
  })

  it('handles promise transitions from pending -> success / error', async () => {
    const api = createGlassToaster()
    const ok = api.promise(Promise.resolve(42), {
      pending: 'Saving…',
      success: (n) => `Saved #${n}`,
      error: 'Failed',
    })
    expect(api.items.value[0].kind).toBe('pending')
    await expect(ok).resolves.toBe(42)
    expect(api.items.value[0].kind).toBe('success')
    expect(api.items.value[0].title).toBe('Saved #42')

    api.dismiss()
    expect(api.items.value).toHaveLength(0)

    const bad = api.promise(Promise.reject(new Error('boom')), {
      pending: 'Deleting…',
      success: 'Deleted',
      error: (err) => `Error: ${(err as Error).message}`,
    })
    await expect(bad).rejects.toThrow('boom')
    expect(api.items.value[0].kind).toBe('error')
    expect(api.items.value[0].title).toBe('Error: boom')
  })
})
