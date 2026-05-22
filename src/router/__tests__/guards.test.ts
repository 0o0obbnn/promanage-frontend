/**
 * 路由守卫单元测试
 * 重点验证 fetchUserInfoRetries 在导航间的隔离性
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'

// ---- Mocks ----

const mockFetchUserInfo = vi.fn()
const mockLogout = vi.fn()
const mockRestoreFromLocalStorage = vi.fn()
const mockHasPermission = vi.fn(() => true)

vi.mock('@/stores/modules/user', () => ({
  useUserStore: vi.fn(() => ({
    isLoggedIn: true,
    userInfo: null,          // null 触发 fetchUserInfo
    userRoles: [],
    hasPermission: mockHasPermission,
    fetchUserInfo: mockFetchUserInfo,
    restoreFromLocalStorage: mockRestoreFromLocalStorage,
    logout: mockLogout
  }))
}))

vi.mock('@/utils/auth', () => ({
  getToken: vi.fn(() => 'valid-token'),
  isTokenExpired: vi.fn(() => false),
  clearAuth: vi.fn()
}))

vi.mock('ant-design-vue', () => ({
  message: { warning: vi.fn(), error: vi.fn() }
}))

// ---- Helpers ----

/** 创建轻量级 mock router，返回已注册的 beforeEach/afterEach 触发器 */
function createMockRouter() {
  const beforeEachHandlers: ((to: any, from: any, next: any) => any)[] = []
  const afterEachHandlers: ((to: any, from: any, failure?: any) => any)[] = []

  const router = {
    beforeEach: (fn: (to: any, from: any, next: any) => any) => beforeEachHandlers.push(fn),
    afterEach: (fn: (to: any, from: any, failure?: any) => any) => afterEachHandlers.push(fn),
    onError: vi.fn()
  }

  /** 模拟一次完整导航：触发 beforeEach，返回 next 的调用参数 */
  const navigate = async (to: object = {}) => {
    const next = vi.fn()
    const toRoute = {
      meta: { requiresAuth: true },
      fullPath: '/dashboard',
      name: 'Dashboard',
      ...to
    }
    // 运行所有 beforeEach
    for (const handler of beforeEachHandlers) {
      await handler(toRoute, { path: '/' }, next)
    }
    return next
  }

  /** 模拟导航完成（成功时调用 afterEach） */
  const completeNavigation = (to: object = {}) => {
    for (const handler of afterEachHandlers) {
      handler(to, { path: '/' }, undefined)
    }
  }

  return { router, navigate, completeNavigation }
}

// ---- Tests ----

describe('setupRouterGuards - retry counter isolation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // 重新 import 以重置模块级变量 fetchUserInfoRetries
    vi.resetModules()
  })

  it('resets retry counter to 0 after a successful navigation', async () => {
    // Setup: first navigation succeeds
    mockFetchUserInfo.mockResolvedValueOnce({ success: true, data: { id: 1, name: 'Alice' } })

    const { setupRouterGuards } = await import('../guards')
    const { router, navigate, completeNavigation } = createMockRouter()
    setupRouterGuards(router as any)

    // Nav 1: fetchUserInfo succeeds
    const next1 = await navigate()
    completeNavigation()

    // next should NOT redirect to Login
    const loginRedirects = next1.mock.calls.filter((c: any[]) => c[0]?.name === 'Login')
    expect(loginRedirects).toHaveLength(0)

    // Verify: second nav with fresh mock also works (counter was reset, not stuck at 0)
    mockFetchUserInfo.mockResolvedValueOnce({ success: true, data: { id: 1, name: 'Alice' } })
    const next2 = await navigate()
    const loginRedirects2 = next2.mock.calls.filter((c: any[]) => c[0]?.name === 'Login')
    expect(loginRedirects2).toHaveLength(0)
  })

  it('leaks retry counter if navigation fails but does not reach max, and resets only if afterEach cleans it up', async () => {
    // Setup: fetch fails ONCE
    mockFetchUserInfo.mockResolvedValueOnce({ success: false, error: 'network error' })

    const { setupRouterGuards } = await import('../guards')
    const { router, navigate, completeNavigation } = createMockRouter()
    setupRouterGuards(router as any)

    // Nav 1: fails once, counter = 1. Doesn't redirect.
    await navigate()
    completeNavigation()

    // Now, some other navigation happens that doesn't need fetch (e.g. to public route)
    // Actually, any navigation should reset the counter if we put it in afterEach.
    // Let's do a successful navigation to a public route.
    await navigate({ meta: { requiresAuth: false }, name: 'Public' })
    completeNavigation()

    // Nav 3 & 4: if the counter wasn't reset by the public navigation's afterEach,
    // it will start at 1. Two more failures will hit 3 and redirect to Login.
    mockFetchUserInfo.mockResolvedValueOnce({ success: false, error: 'network error' })
    mockFetchUserInfo.mockResolvedValueOnce({ success: false, error: 'network error' })
    
    await navigate()
    completeNavigation()
    const next4 = await navigate()
    completeNavigation()

    // If afterEach correctly resets the counter, it should have reset during the Public nav,
    // so Nav 3 & 4 would only bring the counter to 2. No Login redirect should happen!
    const wasRedirectedToLogin = next4.mock.calls.some((c: any[]) => c[0]?.name === 'Login')
    expect(wasRedirectedToLogin).toBe(false)
  })

  it('redirects to Forbidden when route permission check fails', async () => {
    mockHasPermission.mockReturnValue(false)
    mockFetchUserInfo.mockResolvedValueOnce({ success: true, data: { id: 1, name: 'Alice' } })

    const { setupRouterGuards } = await import('../guards')
    const { router, navigate } = createMockRouter()
    setupRouterGuards(router as any)

    const next = await navigate({
      name: 'AdminAudit',
      meta: { requiresAuth: true, permissions: ['audit:view'] }
    })

    expect(next).toHaveBeenCalledWith({ name: 'Forbidden' })
  })
})
