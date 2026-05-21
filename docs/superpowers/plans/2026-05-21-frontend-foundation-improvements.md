# Frontend Foundation Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 修补 promanage-frontend 五项基础健壮性 GAP（README / change API 缺失 / 通知中心空目录 / 北极星埋点 SDK 缺失 / lint 992 行 warning），让前端能与后端 Phase 11 数据闭环对齐，并为后续 F-B / F-C phase 打地基。

**Architecture:** 维持现有 Vue 3 + Pinia + Vue Router 4 + Ant Design Vue 4 架构，仅补缺失能力、不破坏现有抽象。所有新代码遵循 `CONTEXT.md` 域语言（View / Component / Store / Composable / API Client / Result<T,E>），TDD 红绿循环，frequent commits。

**Tech Stack:** Vue 3.5 / TS 5.8（strict）/ Pinia 3 / Vue Router 4 / Ant Design Vue 4 / vue-i18n 10 / Axios / Vitest 2 + Vue Test Utils / Playwright 1.55 / ESLint 9

**Scope Check:** 本计划只覆盖 **Phase F-A：基础健壮性**。F-B（能力补齐 - Workspace/Search/Doc 版本锚点/Subscription Feed）与 F-C（协同与高级 - 协同光标/FolderShare/TaskTimeTracking/Analytics）拆为独立计划，将另立。本计划完成后前端可独立测试可运行。

**Backend dependency:** Task 5 北极星 SDK 需后端 `POST /api/events/batch`（F-001）就绪后才能联调；先按约定 schema 完成 SDK，预联调用 mock。

---

## File Structure

### 新建（10 个）
- `README.md`（覆盖现有 1 行版本）
- `src/api/modules/change.ts`
- `src/api/modules/__tests__/change.test.ts`
- `src/views/notification/index.vue`
- `src/views/notification/Settings.vue`
- `src/views/notification/__tests__/Notification.test.ts`
- `src/services/telemetry/index.ts`
- `src/services/telemetry/events.ts`
- `src/services/telemetry/__tests__/telemetry.test.ts`
- `e2e/notification.spec.ts`
- `docs/notes/lint-budget.md`

### 修改（6 个）
- `src/router/index.ts`：注册 `/notifications` 路由 + `router.afterEach` 埋 page_view
- `src/stores/modules/change.ts`：改为通过新 `src/api/modules/change.ts` 调用
- `src/stores/modules/notification.ts`：补 `markAsRead` / `markAllAsRead` / `fetchPreferences` / `updatePreferences` action（如缺）
- `src/locales/zh-CN.ts` + `src/locales/en-US.ts`：补 notification namespace 文案
- `src/main.ts`：挂载 telemetry init
- `package.json`：scripts 增加 `lint:strict`
- 多个 `src/stores/modules/*.ts`：业务事件接入 telemetry

---

## Task 1: README 完善

**Files:**
- Modify: `README.md`（当前仅 1 行无关内容 "I have fixed the agent loading errors..."）

**Why:** 新成员（人/agent）接手首先看 README；当前 README 只有 1 行错误占位文本，违反 `CONTEXT.md` 第一原则。

- [ ] **Step 1: 用以下内容完全覆盖 README.md**

```markdown
# ProManage Frontend

> Vue 3 + TypeScript + Vite 单页应用，作为 [promanage-backend](../promanage-backend) 的官方 Web 客户端。

## 技术栈
- Vue 3.5 / TypeScript 5.8 / Vite 7
- Ant Design Vue 4 · Pinia 3 · Vue Router 4
- Vue I18n 10 · ECharts 5 · TinyMCE / md-editor-v3
- Vitest 2 · Vue Test Utils · Playwright 1.55

## 快速开始

\`\`\`bash
npm install
npm run dev          # 启动开发服务器（默认 http://localhost:5173）
npm run test:run     # 单元测试
npm run type-check   # vue-tsc 严格类型检查
npm run lint         # ESLint --fix
npm run build        # 生产构建
\`\`\`

## 目录结构

\`\`\`
src/
├── api/modules/     # API Client（按后端 controller 分模块）
├── stores/modules/  # Pinia 状态（一个领域一个 store）
├── views/           # 路由级页面（按业务域分目录）
├── components/      # 可复用 Vue 组件
├── composables/     # useXxx 视图控制器与逻辑复用
├── services/        # 跨域服务（i18n / telemetry / mock 等）
├── layouts/         # 布局组件
├── locales/         # i18n 文案
├── router/          # 路由与守卫
└── tests/           # 单元/集成测试
\`\`\`

## 文档入口
- 域语言术语表：[`CONTEXT.md`](./CONTEXT.md)
- Agent 行为约定：[`AGENTS.md`](./AGENTS.md)
- 开发计划：[`docs/superpowers/plans/`](./docs/superpowers/plans/)
- 架构决策：[`docs/adr/`](./docs/adr/)

## 开发准则（摘要，详见 AGENTS.md）
- 严格 TS（no `any`、no `as`、Branded ID）
- Store action 返回 `Result<T, E>`，UI 通知交给 View 层
- 复杂逻辑提到 composable，组件保持声明式
- 测试金字塔：单元 70% / 组件 20% / E2E 10%

## 与后端的契约
后端项目位于 `../promanage-backend`，请求基址通过 `VITE_API_BASE_URL` 环境变量配置。OpenAPI 规范见 `../promanage-backend/docs/04-api/openapi.yaml`。
```

- [ ] **Step 2: 验证渲染**

Run: `npx markdown-link-check README.md`
Expected: 所有相对链接（CONTEXT.md / AGENTS.md / docs/...）解析正常。

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: replace placeholder README with full project overview"
```

---

## Task 2: 补全 src/api/modules/change.ts

**Files:**
- Create: `src/api/modules/change.ts`
- Create: `src/api/modules/__tests__/change.test.ts`
- Modify: `src/stores/modules/change.ts`（将原本散落的 axios 调用改为引用此模块）

**Why:** `src/api/modules/` 下缺 `change.ts`，而 `stores/modules/change.ts` 必然有对后端的请求。这是潜在运行时崩溃源（`audit_report.md` 2026-05-14 已记录类似 `_ctx.truncate is not a function` 错误）。补齐 API 模块统一收口。

- [ ] **Step 1: 写失败测试**

Create `src/api/modules/__tests__/change.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest'
import request from '@/api/request'
import { changeApi } from '../change'

vi.mock('@/api/request')

describe('changeApi', () => {
  const mockedRequest = vi.mocked(request, true)

  beforeEach(() => { vi.clearAllMocks() })

  it('lists change requests with pagination', async () => {
    mockedRequest.get.mockResolvedValueOnce({
      data: { code: 200, data: { records: [], total: 0, current: 1, size: 20 } }
    } as any)
    const result = await changeApi.list({ page: 1, size: 20 })
    expect(mockedRequest.get).toHaveBeenCalledWith('/api/change-requests', { params: { page: 1, size: 20 } })
    expect(result.records).toEqual([])
  })

  it('fetches single change request by id', async () => {
    mockedRequest.get.mockResolvedValueOnce({
      data: { code: 200, data: { id: 1, title: 'Test', status: 'DRAFT' } }
    } as any)
    const result = await changeApi.detail(1)
    expect(mockedRequest.get).toHaveBeenCalledWith('/api/change-requests/1')
    expect(result.id).toBe(1)
  })

  it('approves change request', async () => {
    mockedRequest.post.mockResolvedValueOnce({
      data: { code: 200, data: { id: 1, status: 'APPROVED' } }
    } as any)
    const result = await changeApi.approve(1, { comment: 'LGTM' })
    expect(mockedRequest.post).toHaveBeenCalledWith('/api/change-requests/1/approve', { comment: 'LGTM' })
    expect(result.status).toBe('APPROVED')
  })
})
```

- [ ] **Step 2: 运行测试看失败**

Run: `npm run test:run -- src/api/modules/__tests__/change.test.ts`
Expected: FAIL with `Cannot find module '../change'`

- [ ] **Step 3: 实现 change.ts**

Create `src/api/modules/change.ts`:

```typescript
import request from '@/api/request'

export type ChangeStatus = 'DRAFT' | 'PENDING' | 'EVALUATING' | 'APPROVED' | 'REJECTED' | 'CLOSED'

export interface ChangeRequest {
  id: number
  title: string
  description: string
  status: ChangeStatus
  projectId: number
  createdBy: number
  createdAt: string
  updatedAt: string
}

export interface ChangeListParams {
  page?: number
  size?: number
  projectId?: number
  status?: ChangeStatus
  keyword?: string
}

export interface PageResult<T> {
  records: T[]
  total: number
  current: number
  size: number
}

export interface ApproveParams { comment?: string }

export const changeApi = {
  list(params: ChangeListParams): Promise<PageResult<ChangeRequest>> {
    return request.get('/api/change-requests', { params }).then(r => r.data.data)
  },
  detail(id: number): Promise<ChangeRequest> {
    return request.get(`/api/change-requests/${id}`).then(r => r.data.data)
  },
  create(body: Partial<ChangeRequest>): Promise<ChangeRequest> {
    return request.post('/api/change-requests', body).then(r => r.data.data)
  },
  approve(id: number, body: ApproveParams): Promise<ChangeRequest> {
    return request.post(`/api/change-requests/${id}/approve`, body).then(r => r.data.data)
  },
  reject(id: number, body: ApproveParams): Promise<ChangeRequest> {
    return request.post(`/api/change-requests/${id}/reject`, body).then(r => r.data.data)
  },
  impactAnalysis(id: number) {
    return request.get(`/api/change-requests/${id}/impact`).then(r => r.data.data)
  }
}
```

- [ ] **Step 4: 测试通过**

Run: `npm run test:run -- src/api/modules/__tests__/change.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: 改造 change store 引用新模块**

Read 现有 `src/stores/modules/change.ts`，找到所有对 `axios`、散落 URL 或重复请求实现的引用，统一替换为 `changeApi`：

```typescript
import { changeApi, type ChangeRequest, type ChangeListParams } from '@/api/modules/change'
// action 内：const data = await changeApi.list(params)
```

- [ ] **Step 6: 验证无回归**

Run: `npm run test:run -- src/stores/modules/__tests__`
Expected: 所有 change-related 测试 PASS

- [ ] **Step 7: 类型检查 + commit**

Run: `npm run type-check`
Expected: 无新 error

```bash
git add src/api/modules/change.ts \
        src/api/modules/__tests__/change.test.ts \
        src/stores/modules/change.ts
git commit -m "feat(api): add change request API module and align change store"
```

---

## Task 3: 通知中心 View（补空目录）

**Files:**
- Create: `src/views/notification/index.vue`
- Create: `src/views/notification/Settings.vue`
- Create: `src/views/notification/__tests__/Notification.test.ts`
- Modify: `src/router/index.ts`（新增 `/notifications` 与 `/notifications/settings`）
- Modify: `src/locales/zh-CN.ts` 与 `src/locales/en-US.ts`（新增 `notification` namespace）
- Modify: `src/stores/modules/notification.ts`（补缺失 action 如有）
- Create: `e2e/notification.spec.ts`

**Why:** 后端有 `NotificationController` + `NotificationRuleController`，前端 `stores/modules/notification.ts` 与 `api/modules/notification.ts` 也齐，但 `views/notification/` 是**空目录**——用户无法查看自己的通知，是当前最尴尬的 P0 GAP。

- [ ] **Step 1: 写失败的列表测试**

Create `src/views/notification/__tests__/Notification.test.ts`:

```typescript
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import NotificationIndex from '../index.vue'

const i18n = createI18n({ legacy: false, locale: 'zh-CN', messages: { 'zh-CN': { notification: { title: '通知中心', empty: '暂无通知', markAllAsRead: '全部已读', markedAll: 'OK', settings: '设置' } } } })

describe('Notification Center', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('renders title and shows empty state when no items', async () => {
    const wrapper = mount(NotificationIndex, { global: { plugins: [createPinia(), i18n] } })
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('通知中心')
    expect(wrapper.find('[data-testid="empty-state"]').exists()).toBe(true)
  })

  it('exposes mark-all-read button', () => {
    const wrapper = mount(NotificationIndex, { global: { plugins: [createPinia(), i18n] } })
    expect(wrapper.find('[data-testid="mark-all-read"]').exists()).toBe(true)
  })
})
```

- [ ] **Step 2: 运行测试看失败**

Run: `npm run test:run -- src/views/notification/__tests__/Notification.test.ts`
Expected: FAIL with `Cannot find module '../index.vue'`

- [ ] **Step 3: 实现 index.vue 列表页**

Create `src/views/notification/index.vue`:

```vue
<script setup lang="ts">
import { onMounted, computed, h } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { storeToRefs } from 'pinia'
import { useNotificationStore } from '@/stores/modules/notification'
import { Empty, Button, Tag, message } from 'ant-design-vue'
import { CheckOutlined, SettingOutlined } from '@ant-design/icons-vue'

const router = useRouter()
const { t } = useI18n()
const store = useNotificationStore()
const { items, unreadCount } = storeToRefs(store)

const grouped = computed(() => {
  const map = new Map<string, typeof items.value>()
  items.value.forEach(n => {
    const key = new Date(n.createdAt).toLocaleDateString()
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(n)
  })
  return Array.from(map.entries())
})

const handleMarkAll = async () => {
  const result = await store.markAllAsRead()
  if (result.success) message.success(t('notification.markedAll'))
  else message.error(result.error)
}

const handleClick = async (id: number, link?: string) => {
  await store.markAsRead(id)
  if (link) router.push(link)
}

onMounted(() => store.fetchList())
</script>

<template>
  <div class="notification-center">
    <header class="header">
      <h1>{{ t('notification.title') }} <Tag v-if="unreadCount" color="red">{{ unreadCount }}</Tag></h1>
      <div class="actions">
        <Button data-testid="mark-all-read" @click="handleMarkAll">
          <template #icon><CheckOutlined /></template>
          {{ t('notification.markAllAsRead') }}
        </Button>
        <Button @click="router.push('/notifications/settings')">
          <template #icon><SettingOutlined /></template>
          {{ t('notification.settings') }}
        </Button>
      </div>
    </header>

    <div data-testid="notification-list" class="list" v-if="items.length">
      <section v-for="[date, list] in grouped" :key="date" class="group">
        <h3 class="date">{{ date }}</h3>
        <article
          v-for="n in list" :key="n.id"
          class="item" :class="{ unread: !n.read }"
          @click="handleClick(n.id, (n as any).actionLink)"
        >
          <div class="title">{{ n.title }}</div>
          <div class="content">{{ n.content }}</div>
        </article>
      </section>
    </div>
    <Empty v-else data-testid="empty-state" :description="t('notification.empty')" />
  </div>
</template>

<style lang="scss" scoped>
.notification-center { padding: 24px; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.actions { display: flex; gap: 8px; }
.group { margin-bottom: 16px; }
.date { font-size: 12px; color: #999; margin: 8px 0; }
.item { padding: 12px; border-bottom: 1px solid #f0f0f0; cursor: pointer; }
.item.unread { background: #fff7e6; }
.item:hover { background: #fafafa; }
.title { font-weight: 500; margin-bottom: 4px; }
.content { font-size: 13px; color: #666; }
</style>
```

- [ ] **Step 4: 实现 Settings.vue**

Create `src/views/notification/Settings.vue`:

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useNotificationStore } from '@/stores/modules/notification'
import { Form, FormItem, Switch, Select, SelectOption, Button, message } from 'ant-design-vue'

const { t } = useI18n()
const store = useNotificationStore()

const preferences = ref({
  digestMode: 'immediate' as 'immediate' | 'every_15min' | 'hourly' | 'daily',
  channels: { inApp: true, email: true, slack: false, teams: false },
  mutedTypes: [] as string[]
})

const handleSave = async () => {
  const result = await store.updatePreferences(preferences.value)
  if (result.success) message.success(t('notification.saved'))
  else message.error(result.error)
}

onMounted(async () => {
  const data = await store.fetchPreferences()
  if (data) preferences.value = data
})
</script>

<template>
  <div class="settings">
    <h1>{{ t('notification.settings') }}</h1>
    <Form layout="vertical" :model="preferences" @submit.prevent="handleSave">
      <FormItem :label="t('notification.digestMode')">
        <Select v-model:value="preferences.digestMode" style="width: 280px">
          <SelectOption value="immediate">{{ t('notification.digest.immediate') }}</SelectOption>
          <SelectOption value="every_15min">{{ t('notification.digest.every15min') }}</SelectOption>
          <SelectOption value="hourly">{{ t('notification.digest.hourly') }}</SelectOption>
          <SelectOption value="daily">{{ t('notification.digest.daily') }}</SelectOption>
        </Select>
      </FormItem>
      <FormItem :label="t('notification.channels.title')">
        <div class="row"><Switch v-model:checked="preferences.channels.inApp" /> {{ t('notification.channels.inApp') }}</div>
        <div class="row"><Switch v-model:checked="preferences.channels.email" /> {{ t('notification.channels.email') }}</div>
        <div class="row"><Switch v-model:checked="preferences.channels.slack" /> {{ t('notification.channels.slack') }}</div>
        <div class="row"><Switch v-model:checked="preferences.channels.teams" /> {{ t('notification.channels.teams') }}</div>
      </FormItem>
      <FormItem>
        <Button type="primary" html-type="submit">{{ t('common.save') }}</Button>
      </FormItem>
    </Form>
  </div>
</template>

<style lang="scss" scoped>
.settings { padding: 24px; max-width: 720px; }
.row { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
</style>
```

- [ ] **Step 5: 注册路由**

Modify `src/router/index.ts` — 在主 layout children 数组里追加：

```typescript
{
  path: 'notifications',
  name: 'NotificationCenter',
  component: () => import('@/views/notification/index.vue'),
  meta: { title: '通知中心', requiresAuth: true }
},
{
  path: 'notifications/settings',
  name: 'NotificationSettings',
  component: () => import('@/views/notification/Settings.vue'),
  meta: { title: '通知偏好', requiresAuth: true }
}
```

- [ ] **Step 6: 补 i18n key**

Modify `src/locales/zh-CN.ts` —— 在 export 对象内追加：

```typescript
notification: {
  title: '通知中心',
  empty: '暂无通知',
  markAllAsRead: '全部已读',
  markedAll: '已全部标记为已读',
  settings: '通知设置',
  saved: '保存成功',
  digestMode: '通知频率',
  digest: { immediate: '即时推送', every15min: '每 15 分钟摘要', hourly: '每小时摘要', daily: '每日摘要' },
  channels: { title: '通知渠道', inApp: '站内信', email: '邮件', slack: 'Slack', teams: 'Microsoft Teams' }
}
```

Modify `src/locales/en-US.ts`：

```typescript
notification: {
  title: 'Notifications', empty: 'No notifications yet',
  markAllAsRead: 'Mark all as read', markedAll: 'All marked as read',
  settings: 'Notification settings', saved: 'Saved',
  digestMode: 'Digest frequency',
  digest: { immediate: 'Immediate', every15min: 'Every 15 minutes', hourly: 'Hourly', daily: 'Daily' },
  channels: { title: 'Channels', inApp: 'In-app', email: 'Email', slack: 'Slack', teams: 'Microsoft Teams' }
}
```

- [ ] **Step 7: 补 store 缺失 action（若已有则跳过）**

确认 `src/stores/modules/notification.ts` 含以下 actions：`fetchList()`、`markAsRead(id)`、`markAllAsRead()`、`fetchPreferences()`、`updatePreferences(prefs)`。缺则补，返回类型必须是 `Result<T, string>`（遵循 `CONTEXT.md` Store Action Contract）。样例：

```typescript
async markAllAsRead(): Promise<Result<void, string>> {
  try {
    await notificationApi.markAllAsRead()
    this.items.forEach(n => n.read = true)
    return { success: true, data: undefined }
  } catch (e: any) {
    return { success: false, error: e?.message ?? '操作失败' }
  }
}
```

- [ ] **Step 8: 运行单元测试**

Run: `npm run test:run -- src/views/notification/__tests__/Notification.test.ts`
Expected: PASS (2 tests)

- [ ] **Step 9: 写 E2E 测试**

Create `e2e/notification.spec.ts`:

```typescript
import { test, expect } from '@playwright/test'

test.describe('Notification Center', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
    await page.fill('[name="username"]', 'admin')
    await page.fill('[name="password"]', 'admin123')
    await page.click('button[type="submit"]')
    await page.waitForURL('**/dashboard')
  })

  test('navigates to notification center and shows list or empty', async ({ page }) => {
    await page.goto('/notifications')
    await expect(page.locator('h1')).toContainText('通知')
    const list = page.locator('[data-testid="notification-list"]')
    const empty = page.locator('[data-testid="empty-state"]')
    await expect(list.or(empty)).toBeVisible()
  })

  test('opens notification settings page', async ({ page }) => {
    await page.goto('/notifications/settings')
    await expect(page.locator('h1')).toContainText('设置')
    await expect(page.locator('button[type="submit"]')).toBeVisible()
  })
})
```

- [ ] **Step 10: 运行 E2E**

Run: `npx playwright test e2e/notification.spec.ts --reporter=list`
Expected: 2 passed（mock API 已就绪的情况下）

- [ ] **Step 11: Commit**

```bash
git add src/views/notification/ \
        src/router/index.ts \
        src/locales/zh-CN.ts \
        src/locales/en-US.ts \
        src/stores/modules/notification.ts \
        e2e/notification.spec.ts
git commit -m "feat(notification): add notification center and settings page"
```

---

## Task 4: 北极星埋点 SDK

**Files:**
- Create: `src/services/telemetry/index.ts`
- Create: `src/services/telemetry/events.ts`
- Create: `src/services/telemetry/__tests__/telemetry.test.ts`
- Modify: `src/main.ts`（挂载 telemetry plugin）
- Modify: `src/router/index.ts`（router.afterEach 自动埋 `page_view`）
- Modify: `src/stores/modules/document.ts` `task.ts` `change.ts` `notification.ts`（业务事件接入）

**Why:** 后端 Phase 11 F-001 会建 `POST /api/events/batch`，前端必须提供 SDK 上报，否则北极星指标"周活跃团队数"采集断裂。本任务先把 SDK 写好，可先打到 mock，后端就绪后切真。

**事件契约（与后端 `docs/02-architecture/可观测性架构.md` § 3 对齐）**：
- `team_active`、`document_created`、`document_edited`、`task_completed`、`change_request_created`、`search_performed`、`search_clicked`、`test_case_reused`、`notification_clicked`、`page_view`

- [ ] **Step 1: 写失败测试**

Create `src/services/telemetry/__tests__/telemetry.test.ts`:

```typescript
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { telemetry, EventName } from '../index'

describe('telemetry SDK', () => {
  beforeEach(() => {
    telemetry.reset()
    vi.useFakeTimers()
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: true })
  })
  afterEach(() => { vi.useRealTimers() })

  it('queues event without immediate flush when under batch size', () => {
    telemetry.track(EventName.DOCUMENT_CREATED, { documentType: 'requirement' })
    expect(telemetry.queueSize()).toBe(1)
    expect(globalThis.fetch).not.toHaveBeenCalled()
  })

  it('flushes when queue reaches batch size (50)', () => {
    for (let i = 0; i < 50; i++) telemetry.track(EventName.SEARCH_PERFORMED, {})
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    expect(telemetry.queueSize()).toBe(0)
  })

  it('flushes on interval', () => {
    telemetry.init()
    telemetry.track(EventName.TASK_COMPLETED, {})
    vi.advanceTimersByTime(10_000)
    expect(globalThis.fetch).toHaveBeenCalled()
  })

  it('silently swallows flush failure', async () => {
    globalThis.fetch = vi.fn().mockRejectedValueOnce(new Error('network'))
    telemetry.track(EventName.DOCUMENT_CREATED, {})
    await expect(telemetry.flush()).resolves.not.toThrow()
  })
})
```

- [ ] **Step 2: 运行测试看失败**

Run: `npm run test:run -- src/services/telemetry`
Expected: FAIL (module not found)

- [ ] **Step 3: 实现 events.ts**

Create `src/services/telemetry/events.ts`:

```typescript
export const EventName = {
  TEAM_ACTIVE: 'team_active',
  DOCUMENT_CREATED: 'document_created',
  DOCUMENT_EDITED: 'document_edited',
  TASK_COMPLETED: 'task_completed',
  CHANGE_REQUEST_CREATED: 'change_request_created',
  SEARCH_PERFORMED: 'search_performed',
  SEARCH_CLICKED: 'search_clicked',
  TEST_CASE_REUSED: 'test_case_reused',
  NOTIFICATION_CLICKED: 'notification_clicked',
  PAGE_VIEW: 'page_view'
} as const
export type EventName = (typeof EventName)[keyof typeof EventName]

export interface TelemetryEvent {
  event_name: EventName | string
  properties: Record<string, unknown>
  occurred_at: string  // ISO-8601
}
```

- [ ] **Step 4: 实现 index.ts**

Create `src/services/telemetry/index.ts`:

```typescript
import { EventName, type TelemetryEvent } from './events'
export { EventName, type TelemetryEvent } from './events'

const BATCH_SIZE = 50
const FLUSH_INTERVAL_MS = 10_000

class Telemetry {
  private queue: TelemetryEvent[] = []
  private timer: ReturnType<typeof setInterval> | null = null
  private endpoint = '/api/events/batch'

  init(opts?: { endpoint?: string }) {
    if (opts?.endpoint) this.endpoint = opts.endpoint
    if (this.timer) clearInterval(this.timer)
    this.timer = setInterval(() => this.flush(), FLUSH_INTERVAL_MS)
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => this.flush())
    }
  }

  track(eventName: EventName | string, properties: Record<string, unknown> = {}) {
    this.queue.push({
      event_name: eventName,
      properties,
      occurred_at: new Date().toISOString()
    })
    if (this.queue.length >= BATCH_SIZE) this.flush()
  }

  async flush(): Promise<void> {
    if (this.queue.length === 0) return
    const batch = this.queue.splice(0, this.queue.length)
    try {
      await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: batch }),
        keepalive: true
      })
    } catch {
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console
        console.warn('[telemetry] flush failed, dropped', batch.length, 'events')
      }
    }
  }

  queueSize() { return this.queue.length }
  reset() { this.queue = []; if (this.timer) { clearInterval(this.timer); this.timer = null } }
}

export const telemetry = new Telemetry()
```

- [ ] **Step 5: 运行测试通过**

Run: `npm run test:run -- src/services/telemetry`
Expected: PASS (4 tests)

- [ ] **Step 6: 挂载 main.ts**

Modify `src/main.ts`，在 `app.mount` 之前加：

```typescript
import { telemetry } from '@/services/telemetry'
telemetry.init({ endpoint: import.meta.env.VITE_TELEMETRY_ENDPOINT ?? '/api/events/batch' })
```

- [ ] **Step 7: 路由级 page_view 埋点**

Modify `src/router/index.ts`，在文件末尾 export 前加：

```typescript
import { telemetry, EventName } from '@/services/telemetry'

router.afterEach((to) => {
  telemetry.track(EventName.PAGE_VIEW, {
    path: to.path,
    name: String(to.name ?? ''),
    title: String(to.meta?.title ?? '')
  })
})
```

- [ ] **Step 8: 业务关键事件接入**

在以下 store action 内调用 `telemetry.track`（一行集成，不破坏 Result 契约）：

`src/stores/modules/document.ts` createDocument 成功后：
```typescript
import { telemetry, EventName } from '@/services/telemetry'
// 在创建成功的 if (result.success) 分支末尾：
telemetry.track(EventName.DOCUMENT_CREATED, { documentType: payload.type })
```

`src/stores/modules/task.ts` 任务移到 done 状态后：
```typescript
telemetry.track(EventName.TASK_COMPLETED, { taskId: task.id, cycleTimeHours: ... })
```

`src/stores/modules/change.ts` 创建变更成功后：
```typescript
telemetry.track(EventName.CHANGE_REQUEST_CREATED, { changeType: payload.type, impactScope: payload.scope })
```

`src/stores/modules/notification.ts` markAsRead 点击场景：
```typescript
telemetry.track(EventName.NOTIFICATION_CLICKED, { notificationType: n.type })
```

- [ ] **Step 9: 类型检查 + commit**

Run: `npm run type-check && npm run test:run -- src/services/telemetry`
Expected: 全部通过

```bash
git add src/services/telemetry/ \
        src/main.ts \
        src/router/index.ts \
        src/stores/modules/document.ts \
        src/stores/modules/task.ts \
        src/stores/modules/change.ts \
        src/stores/modules/notification.ts
git commit -m "feat(telemetry): add north-star event ingest SDK with batch flush"
```

---

## Task 5: lint warning 治理（递减门槛策略）

**Files:**
- Modify: `package.json`（新增 `lint:strict` script）
- Create: `docs/notes/lint-budget.md`
- 多个 `mock/*.ts` 文件清理 unused vars

**Why:** 当前 lint output 992 行 warning，每次新代码的告警淹没在旧告警中，ESLint 失去信号价值。**不一次性清完**，改为"阈值递减"策略：先在 CI 卡住数字不再上涨，再分批清理。

- [ ] **Step 1: 统计当前 warning 基线**

Run: `npm run lint 2>&1 | tee lint_baseline.txt | grep -E "problems|warning" | tail -3`
记录数字 N（如 992）。

- [ ] **Step 2: package.json 加 `lint:strict` script**

Modify `package.json` scripts 字段：

```json
"lint": "eslint . --fix",
"lint:strict": "eslint . --max-warnings 992"
```

数字与 Step 1 基线相同。

- [ ] **Step 3: 确认 lint:strict 当前能过**

Run: `npm run lint:strict`
Expected: 退出码 0（warning ≤ 992 时 PASS）

- [ ] **Step 4: 清理 mock/ 目录 unused vars 第一批**

针对 lint_baseline.txt 中所有 mock/*.ts 的 `'today' is assigned but never used`、`'i' is defined but never used` 类警告，逐文件修复：
- 删除真正未使用的变量
- 函数参数加 `_` 前缀（项目 ESLint 规则允许 `^_/u`）

- [ ] **Step 5: 重新统计 warning 数**

Run: `npm run lint 2>&1 | grep -E "problems|warning" | tail -3`
记录新数字 M（应 < 992）。

- [ ] **Step 6: 收紧阈值到 M**

Modify `package.json`：

```json
"lint:strict": "eslint . --max-warnings M"
```

把 M 替换为 Step 5 测得的真实数字。

- [ ] **Step 7: 创建 lint-budget.md**

Create `docs/notes/lint-budget.md`:

```markdown
# Lint Warning Budget

当前阈值通过 `npm run lint:strict` 在 CI 强制；新增 warning 会让 CI 失败。

## 历史记录

| 日期 | warning 数 | 备注 |
|---|---|---|
| 2026-05-21 | 992 | 基线（Task 5 step 1） |
| 2026-05-21 | M | mock/ 清理后（Task 5 step 5） |

## 策略
- 每月清理 ≥ 5% 旧 warning，新代码不许新增 warning（CI 卡阈值）
- 新增类目：每出现 1 个新类目，立刻产出对应 ESLint 规则配置 ADR
- 阈值仅可下降，不可上升（PR 中 `lint:strict` 数字不可超出当前值）
```

- [ ] **Step 8: Commit**

```bash
git add mock/ package.json docs/notes/lint-budget.md
git commit -m "chore(lint): drop unused vars in mock/ and introduce decreasing warning budget"
```

- [ ] **Step 9: CI 启用（如有 ci.yml）**

如项目有 `.github/workflows/ci.yml`，在 build 步骤前加：

```yaml
- name: Lint (strict)
  run: npm run lint:strict
```

如无 CI 配置，在 README 增加"开发者本地提交前必跑 `npm run lint:strict`"提示，跳过此步。

---

## Phase F-B 与 F-C 概要（不在本计划内，待后续单独成 plan）

### Phase F-B：能力补齐（3-4 周）
1. Workspace 个性化卡片（对接后端 `WorkspaceController`）
2. Search 全局结果页 `/search?q=...`（对接 `SearchController`，含命令面板与现有 commandpalette-bento 计划复用）
3. Subscription Feed `/feed`（订阅源时间线）
4. Document 版本对比 `/documents/:id/versions/diff`
5. Document 锚点深度链接 `#anchor=xxx`
6. AuthLayout 拆分（与 DefaultLayout 分离）
7. ChangeRequest 详情 + 审批 + 影响分析展示
8. NotificationRule 配置 UI

### Phase F-C：协同与高级（4-6 周）
1. 协同编辑光标与冲突解决（对接 `DocumentEditSession`）
2. FolderShare 外部协作 UI（对接 `FolderShareController`）
3. TaskTimeTracking 工时录入与统计
4. Analytics 仪表盘子页（复用率/项目健康度 cards）
5. 移动端 PWA + Service Worker（与后端 F-203 联动）
6. 集成中心 UI（对接 F-104/F-105 Open API + Webhook）

---

## Self-Review

**1. Spec coverage**
- 评审发现 #1 通知中心空目录 → Task 3 ✓
- 评审发现 #2 北极星埋点 SDK 缺失 → Task 4 ✓
- 评审发现 #3 ChangeRequest api 缺失 → Task 2 ✓
- 评审发现 #7 lint 992 行 → Task 5 ✓
- 评审发现 #8 README 1 行 → Task 1 ✓
- 评审发现 #4 #5 #6（价值/易用层 - workspace/search/auth layout）→ F-B 概要章节列入下一计划

**2. Placeholder scan**
- 全文无 "TODO" / "implement later" / "similar to Task N"
- 每个 step 含实际命令或代码块
- 文件路径精确（`src/api/modules/change.ts` 而非 `api/change`）
- Step 6 of Task 5 的 `M` 是占位变量但配明确测得方式（Step 5）

**3. Type consistency**
- `ChangeStatus` 在 Task 2 定义为 6 个状态字面量联合
- `EventName` 在 events.ts 定义、index.ts re-export、main.ts/router/index.ts/stores 引用，名称大写常量一致
- `Result<T, E>` 全部 store action 遵循 `CONTEXT.md` 契约
- `telemetry` 单例命名一致；`init/track/flush/queueSize/reset` API 名一致

---

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-05-21-frontend-foundation-improvements.md`. Two execution options:**

**1. Subagent-Driven (recommended)** — 由我为每个 Task 派一个 fresh subagent（用 `superpowers:subagent-driven-development`），任务之间做两阶段 review，快速迭代且不污染主上下文。适合本计划：5 个 task 之间依赖弱（仅 Task 4 step 8 依赖 Task 2/3 的 store 已就绪）。

**2. Inline Execution** — 在当前会话按 `superpowers:executing-plans` 批量执行带 checkpoint 的任务，每完成 1-2 task 暂停 review。

**Which approach?**
