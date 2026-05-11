import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock storage before importing TokenRefreshManager
vi.mock('../storage', () => ({
  SecureStorage: {
    setItem: vi.fn(),
    getItem: vi.fn(),
    removeItem: vi.fn()
  }
}))

describe('TokenRefreshManager - uses auth constants for storage keys', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('uses TOKEN_KEY constant (not hardcoded "token") when storing token', async () => {
    const { TokenRefreshManager } = await import('../tokenRefreshManager')
    const { SecureStorage } = await import('../storage')

    const TOKEN_KEY = 'token' // expected constant value from auth.ts

    const mgr = new TokenRefreshManager()
    await mgr.refresh(() => Promise.resolve({ token: 'new-access', refreshToken: 'new-refresh' }))

    // Should be called with the constant, not rely on order to infer correctness
    const tokenCall = vi.mocked(SecureStorage.setItem).mock.calls.find(
      (c) => c[1] === 'new-access'
    )
    expect(tokenCall?.[0]).toBe(TOKEN_KEY)
  })

  it('uses REFRESH_TOKEN_KEY constant (not hardcoded "refreshToken") when storing refreshToken', async () => {
    const { TokenRefreshManager } = await import('../tokenRefreshManager')
    const { SecureStorage } = await import('../storage')

    const REFRESH_TOKEN_KEY = 'refreshToken' // expected constant value from auth.ts

    const mgr = new TokenRefreshManager()
    await mgr.refresh(() => Promise.resolve({ token: 'new-access', refreshToken: 'new-refresh' }))

    const refreshTokenCall = vi.mocked(SecureStorage.setItem).mock.calls.find(
      (c) => c[1] === 'new-refresh'
    )
    expect(refreshTokenCall?.[0]).toBe(REFRESH_TOKEN_KEY)
  })

  it('stores tokens WITHOUT encryption (encrypt=false) to match auth.ts behavior', async () => {
    const { TokenRefreshManager } = await import('../tokenRefreshManager')
    const { SecureStorage } = await import('../storage')

    const mgr = new TokenRefreshManager()
    await mgr.refresh(() => Promise.resolve({ token: 'new-access', refreshToken: 'new-refresh' }))

    // auth.ts uses setItem(key, value, false) — no encryption for tokens
    const tokenCall = vi.mocked(SecureStorage.setItem).mock.calls.find(
      (c) => c[1] === 'new-access'
    )
    const refreshCall = vi.mocked(SecureStorage.setItem).mock.calls.find(
      (c) => c[1] === 'new-refresh'
    )
    // Third argument must be false (not undefined/true)
    expect(tokenCall?.[2]).toBe(false)
    expect(refreshCall?.[2]).toBe(false)
  })
})
