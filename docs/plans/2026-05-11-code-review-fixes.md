# Code Review Fixes Implementation Plan

> For agentic workers: Use executing-plans skill. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Fix 6 confirmed bugs from code review using TDD (RED → GREEN → REFACTOR).

**Tech Stack:** Vue 3, TypeScript, Pinia, Vitest, jsdom

**Test runner:** `npx vitest run <file> --reporter=verbose`

---

## Task 1: [C2] WebSocket token — URL → 首帧认证

**Files:**
- Modify: `src/utils/websocket.ts`
- Test: `src/utils/__tests__/websocket.test.ts`

- [x] Step 1: 确认问题 `grep -n "token=" src/utils/websocket.ts`
- [x] Step 2: 在 `websocket.test.ts` 中写测试：URL 不含 token，onopen 后发送 auth 帧
- [x] Step 3: `npx vitest run src/utils/__tests__/websocket.test.ts` → 预期 FAIL
- [x] Step 4: 修改 `websocket.ts` connect()：URL 去掉 token，onopen 中 send auth 帧
- [x] Step 5: `npx vitest run src/utils/__tests__/websocket.test.ts` → 预期 PASS
- [x] Step 6: `git commit -m "fix(security): send WebSocket auth token as first frame, not in URL"`

**测试代码 (Step 2):**
```typescript
// src/utils/__tests__/websocket.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { WebSocketManager } from '../websocket'

const mockWsInstances: any[] = []
const MockWS = vi.fn((url: string) => {
  const inst = {
    url, readyState: 0, send: vi.fn(), close: vi.fn(),
    onopen: null as any, onclose: null as any, onerror: null as any,
    triggerOpen() { this.readyState = 1; this.onopen?.(new Event('open')) }
  }
  mockWsInstances.push(inst)
  return inst
})
global.WebSocket = MockWS as any

describe('WebSocketManager token security', () => {
  beforeEach(() => { vi.clearAllMocks(); mockWsInstances.length = 0 })

  it('does not include token in WebSocket URL', () => {
    const mgr = new WebSocketManager({ url: 'ws://localhost/ws', token: 'secret', onMessage: () => {} })
    mgr.connect()
    expect(mockWsInstances[0].url).not.toContain('secret')
    mgr.disconnect()
  })

  it('sends auth frame as first message after connection opens', () => {
    const mgr = new WebSocketManager({ url: 'ws://localhost/ws', token: 'secret', onMessage: () => {} })
    mgr.connect()
    mockWsInstances[0].triggerOpen()
    const firstCall = JSON.parse(mockWsInstances[0].send.mock.calls[0][0])
    expect(firstCall.type).toBe('auth')
    expect(firstCall.token).toBe('secret')
    mgr.disconnect()
  })
})
```

**实现修改 (Step 4):**
```typescript
// websocket.ts connect() 方法中
// 旧: const url = `${this.options.url}?token=${this.options.token}`;
// 新:
this.ws = new WebSocket(this.options.url);

// onopen 回调：
this.ws.onopen = () => {
  console.log('WebSocket连接成功');
  this.ws!.send(JSON.stringify({ type: 'auth', token: this.options.token }));
  this.startHeartbeat();
  this.options.onConnect();
};
```

---

## Task 2: [H1] 路由守卫模块级重试计数器

**Files:**
- Modify: `src/router/guards.ts`
- Test: `src/router/__tests__/guards.test.ts` (新建)

- [x] Step 1: 写测试：两次独立导航，第二次不受第一次失败计数影响
- [x] Step 2: `npx vitest run src/router/__tests__/guards.test.ts` → FAIL
- [x] Step 3: 在 `guards.ts` 的 `router.afterEach` 中添加 `fetchUserInfoRetries = 0`
- [x] Step 4: `npx vitest run src/router/__tests__/guards.test.ts` → PASS
- [x] Step 5: `git commit -m "fix(router): reset fetchUserInfo retry counter after each navigation"`

**测试代码 (Step 1):**
```typescript
// src/router/__tests__/guards.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/stores/modules/user', () => ({
  useUserStore: vi.fn(() => ({
    isLoggedIn: true, userInfo: null, userRoles: [],
    hasPermission: vi.fn(() => true),
    fetchUserInfo: vi.fn().mockRejectedValue(new Error('fail')),
    restoreFromLocalStorage: vi.fn(),
    logout: vi.fn()
  }))
}))
vi.mock('@/utils/auth', () => ({
  getToken: vi.fn(() => 'token'),
  isTokenExpired: vi.fn(() => false),
  clearAuth: vi.fn()
}))
vi.mock('ant-design-vue', () => ({ message: { warning: vi.fn(), error: vi.fn() } }))

describe('router guards retry counter', () => {
  it('resets retry count after successful navigation', async () => {
    const { setupRouterGuards } = await import('../guards')
    const afterEachHooks: Function[] = []
    const beforeEachHooks: Function[] = []
    const router = {
      beforeEach: (fn: Function) => beforeEachHooks.push(fn),
      afterEach: (fn: Function) => afterEachHooks.push(fn),
      onError: vi.fn()
    }
    setupRouterGuards(router as any)

    const to = { meta: { requiresAuth: true }, fullPath: '/d', name: 'Dashboard' }
    const runNav = async () => {
      const next = vi.fn()
      await beforeEachHooks[0](to, {}, next)
      // simulate successful navigation
      afterEachHooks[0]?.(to, {}, undefined)
      return next
    }

    // 前3次 fetchUserInfo 失败
    await runNav(); await runNav(); const n1 = await runNav()
    // 第3次应触发登出重定向
    expect(n1.mock.calls.some((c: any[]) => c[0]?.name === 'Login')).toBe(true)

    // 模拟第4次：fetchUserInfo 恢复正常
    const { useUserStore } = await import('@/stores/modules/user')
    vi.mocked(useUserStore).mockReturnValue({
      isLoggedIn: true, userInfo: null, userRoles: [],
      hasPermission: vi.fn(() => true),
      fetchUserInfo: vi.fn().mockResolvedValue({ id: 1 }),
      restoreFromLocalStorage: vi.fn(), logout: vi.fn()
    } as any)

    const n2 = await runNav()
    // 第4次不应因残留计数立即重定向到Login
    expect(n2.mock.calls.every((c: any[]) => c[0]?.name !== 'Login')).toBe(true)
  })
})
```

**实现修改 (Step 3):** 在 `guards.ts` 的 `router.afterEach` 回调中添加：
```typescript
router.afterEach(() => {
  fetchUserInfoRetries = 0
})
```

---

## Task 3: [H5] isConnected 乐观更新

**Files:**
- Modify: `src/stores/modules/notification.ts`
- Test: `src/stores/modules/__tests__/notification.spec.ts`

- [x] Step 1: 在 `notification.spec.ts` 添加测试：connect() 后 isConnected 仍为 false
- [x] Step 2: `npx vitest run src/stores/modules/__tests__/notification.spec.ts` → FAIL
- [x] Step 3: 修改 `notification.ts`：删除 `isConnected.value = true`，改由 onConnect/onDisconnect 回调设置
- [x] Step 4: `npx vitest run src/stores/modules/__tests__/notification.spec.ts` → PASS
- [x] Step 5: `git commit -m "fix(notification): set isConnected only after WebSocket onopen fires"`

**测试代码 (Step 1):**
```typescript
// 在 notification.spec.ts 现有 describe 中添加：
it('isConnected is false until WebSocket onopen fires', () => {
  // wsClient mock 的 connect() 不触发 onConnect
  const store = useNotificationStore()
  store.connectWebSocket('token')
  expect(store.isConnected).toBe(false)
})
```

**实现修改 (Step 3):** 在 `notification.ts` 的 `createWebSocketClient` 调用中：
```typescript
wsClient.value = createWebSocketClient({
  url: fullUrl, token,
  reconnectInterval: 5000,
  maxReconnectAttempts: 10,
  heartbeatInterval: 30000,
  onConnect: () => { isConnected.value = true },      // 新增
  onDisconnect: () => { isConnected.value = false }   // 新增
})
// ...
wsClient.value.connect()
// 删除: isConnected.value = true
```

---

## Task 4: [H6] applyFilters 丢弃多选值

**Files:**
- Modify: `src/stores/modules/task.ts`, `src/types/task.d.ts`
- Test: `src/stores/modules/__tests__/task.test.ts` (新建)

- [x] Step 1: 写测试：设置多个 assignees，断言 API 收到全部 IDs
- [x] Step 2: `npx vitest run src/stores/modules/__tests__/task.test.ts` → FAIL
- [x] Step 3: 修改 `applyFilters`：`assigneeIds = [...assignees]`, `priorities = [...priorities]`
- [x] Step 4: 更新 `TaskQueryParams` 类型：添加 `assigneeIds?: number[]`, `priorities?: TaskPriority[]`
- [x] Step 5: `npx vitest run src/stores/modules/__tests__/task.test.ts` → PASS
- [x] Step 6: `git commit -m "fix(task): pass all selected assignees and priorities in applyFilters"`

**测试代码 (Step 1):**
```typescript
// src/stores/modules/__tests__/task.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

vi.mock('@/api/modules/task', () => ({
  getTaskList: vi.fn().mockResolvedValue({ list: [], total: 0, page: 1, pageSize: 50, totalPages: 0 })
}))
vi.mock('@/services/notification', () => ({ showSuccess: vi.fn(), showError: vi.fn() }))

describe('useTaskStore applyFilters', () => {
  beforeEach(() => { setActivePinia(createPinia()) })

  it('passes all assignee IDs when multiple selected', async () => {
    const { useTaskStore } = await import('../task')
    const { getTaskList } = await import('@/api/modules/task')
    const store = useTaskStore()
    store.setFilterParams({ assignees: [1, 2, 3] })
    await store.applyFilters()
    expect(vi.mocked(getTaskList)).toHaveBeenCalledWith(
      expect.objectContaining({ assigneeIds: [1, 2, 3] })
    )
  })

  it('passes all priorities when multiple selected', async () => {
    const { useTaskStore } = await import('../task')
    const { getTaskList } = await import('@/api/modules/task')
    const store = useTaskStore()
    store.setFilterParams({ priorities: ['high', 'medium'] as any })
    await store.applyFilters()
    expect(vi.mocked(getTaskList)).toHaveBeenCalledWith(
      expect.objectContaining({ priorities: ['high', 'medium'] })
    )
  })
})
```

**实现修改 (Step 3):**
```typescript
// task.ts applyFilters 函数
const applyFilters = async () => {
  const params: Partial<TaskQueryParams> = {}
  if (filterParams.value.assignees.length > 0) {
    params.assigneeIds = [...filterParams.value.assignees]  // 全部 IDs
  }
  if (filterParams.value.priorities.length > 0) {
    params.priorities = [...filterParams.value.priorities]  // 全部优先级
  }
  if (filterParams.value.tags.length > 0) {
    params.tags = filterParams.value.tags
  }
  setQueryParams(params)
  await fetchTasks()
}
```

---

## Task 5: [M4] tokenRefreshManager 使用常量

**Files:**
- Modify: `src/utils/tokenRefreshManager.ts`
- Test: `src/utils/__tests__/tokenRefreshManager.test.ts` (新建)

- [x] Step 1: 写测试：setItem 用 TOKEN_KEY/REFRESH_TOKEN_KEY 常量而非硬编码字符串
- [x] Step 2: `npx vitest run src/utils/__tests__/tokenRefreshManager.test.ts` → FAIL
- [x] Step 3: 在 `tokenRefreshManager.ts` 中 import TOKEN_KEY/REFRESH_TOKEN_KEY，替换硬编码 key
- [x] Step 4: `npx vitest run src/utils/__tests__/tokenRefreshManager.test.ts` → PASS
- [x] Step 5: `git commit -m "fix(auth): use TOKEN_KEY/REFRESH_TOKEN_KEY constants in tokenRefreshManager"`

**测试代码 (Step 1):**
```typescript
// src/utils/__tests__/tokenRefreshManager.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { TOKEN_KEY, REFRESH_TOKEN_KEY } from '../auth'

vi.mock('../storage', () => ({
  SecureStorage: { setItem: vi.fn(), getItem: vi.fn(), removeItem: vi.fn() }
}))

describe('TokenRefreshManager key constants', () => {
  beforeEach(() => { vi.clearAllMocks() })

  it('uses TOKEN_KEY constant when storing token', async () => {
    const { TokenRefreshManager } = await import('../tokenRefreshManager')
    const { SecureStorage } = await import('../storage')
    const mgr = new TokenRefreshManager()
    await mgr.refresh(() => Promise.resolve({ token: 'new-tok', refreshToken: 'new-ref' }))
    expect(vi.mocked(SecureStorage.setItem)).toHaveBeenCalledWith(TOKEN_KEY, 'new-tok', false)
  })

  it('uses REFRESH_TOKEN_KEY constant when storing refreshToken', async () => {
    const { TokenRefreshManager } = await import('../tokenRefreshManager')
    const { SecureStorage } = await import('../storage')
    const mgr = new TokenRefreshManager()
    await mgr.refresh(() => Promise.resolve({ token: 'new-tok', refreshToken: 'new-ref' }))
    expect(vi.mocked(SecureStorage.setItem)).toHaveBeenCalledWith(REFRESH_TOKEN_KEY, 'new-ref', false)
  })
})
```

**实现修改 (Step 3):**
```typescript
// tokenRefreshManager.ts 顶部添加：
import { TOKEN_KEY, REFRESH_TOKEN_KEY } from '@/utils/auth'

// 替换第 39-40 行：
SecureStorage.setItem(TOKEN_KEY, token, false)
SecureStorage.setItem(REFRESH_TOKEN_KEY, refreshToken, false)
```

---

## Task 6: [M1] dompurify → dependencies

- [x] Step 1: `npm install dompurify` (移至 dependencies)
- [x] Step 2: `grep -A2 '"dompurify"' package.json` → 确认在 dependencies
- [x] Step 3: `npx vue-tsc --noEmit -p tsconfig.app.json` → 无错误
- [x] Step 4: `git commit -m "fix(deps): move dompurify from devDependencies to dependencies"`

---

## 全量验证

```bash
npx vitest run --reporter=verbose
npx vue-tsc --noEmit -p tsconfig.app.json
```
