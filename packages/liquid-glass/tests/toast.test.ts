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
    expect(api.items.value[0].kind).toBe('default')

    vi.advanceTimersByTime(600)
    api.pause(id)
    vi.advanceTimersByTime(2000)
    expect(api.items.value).toHaveLength(1)

    api.resume(id)
    vi.advanceTimersByTime(450)
    expect(api.items.value).toHaveLength(0)
  })

  it('supports semantic helpers, data payload, pauseAll/resumeAll, and leaving transitions', () => {
    const api = createGlassToaster({ duration: 2000 })
    api.info('Info msg', { description: 'Details' })
    api.warning('Warn msg')
    api.show('From Alice', { data: { initials: 'AL' } })

    expect(api.items.value.map((x) => x.kind)).toEqual(['default', 'warning', 'info'])
    expect(api.items.value[0].data).toEqual({ initials: 'AL' })

    api.pauseAll()
    vi.advanceTimersByTime(5000)
    expect(api.items.value).toHaveLength(3)

    api.dismiss(api.items.value[0].id, 'down')
    expect(api.items.value).toHaveLength(2)
    expect(api.rendered.value.some((x) => x.leaving && x.swipeDirection === 'down')).toBe(true)

    vi.advanceTimersByTime(200)
    expect(api.rendered.value).toHaveLength(2)

    api.resumeAll()
    vi.advanceTimersByTime(2100)
    expect(api.items.value).toHaveLength(0)
  })

  it('handles promise transitions from pending/loading -> success / error (strings and objects)', async () => {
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

    const retry = vi.fn()
    const bad = api.promise(
      () => Promise.reject(new Error('boom')),
      {
        loading: 'Uploading…',
        success: { title: 'Done' },
        error: (err) => ({
          title: `Error: ${(err as Error).message}`,
          description: 'Try again',
          action: { label: 'Retry', onAction: retry },
        }),
      },
    )
    expect(api.items.value[0].kind).toBe('loading')
    await expect(bad).rejects.toThrow('boom')
    expect(api.items.value[0].kind).toBe('error')
    expect(api.items.value[0].title).toBe('Error: boom')
    expect(api.items.value[0].description).toBe('Try again')
    expect(api.items.value[0].action?.label).toBe('Retry')
  })
})
