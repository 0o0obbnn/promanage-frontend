import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { telemetry, EventName } from '../index'

describe('telemetry SDK', () => {
  beforeEach(() => {
    telemetry.reset()
    vi.useFakeTimers()
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true })
  })
  
  afterEach(() => {
    vi.useRealTimers()
  })

  it('queues event without immediate flush when under batch size', () => {
    telemetry.track(EventName.DOCUMENT_CREATED, { documentType: 'requirement' })
    expect(telemetry.queueSize()).toBe(1)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('flushes when queue reaches batch size (50)', () => {
    for (let i = 0; i < 50; i++) {
      telemetry.track(EventName.SEARCH_PERFORMED, {})
    }
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    expect(telemetry.queueSize()).toBe(0)
  })

  it('flushes on interval', () => {
    telemetry.init()
    telemetry.track(EventName.TASK_COMPLETED, {})
    vi.advanceTimersByTime(10000)
    expect(globalThis.fetch).toHaveBeenCalled()
  })

  it('silently swallows flush failure', async () => {
    globalThis.fetch = vi.fn().mockRejectedValueOnce(new Error('network'))
    telemetry.track(EventName.DOCUMENT_CREATED, {})
    await expect(telemetry.flush()).resolves.not.toThrow()
  })
})
