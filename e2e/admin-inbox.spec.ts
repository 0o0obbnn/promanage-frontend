import { expect, test, type Page, type Route } from '@playwright/test'

const E2E_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjQxMDI0NDQ4MDAsInN1YiI6ImUyZSJ9.mock'

function apiOk<T>(data: T) {
  return {
    code: 200,
    message: 'ok',
    data,
    timestamp: Date.now()
  }
}

async function fulfillOk<T>(route: Route, data: T): Promise<void> {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(apiOk(data))
  })
}

async function mountAuthMock(
  page: Page,
  options: {
    permissions: string[]
    roleCode: string
    roleName: string
  }
): Promise<void> {
  const userInfo = {
    id: 100,
    username: 'e2e-user',
    email: 'e2e@example.com',
    status: 1,
    createTime: '2026-05-22T00:00:00Z',
    updateTime: '2026-05-22T00:00:00Z',
    roles: [
      {
        id: 1,
        roleCode: options.roleCode,
        roleName: options.roleName
      }
    ]
  }

  await page.route('**/auth/me', async (route) => {
    await fulfillOk(route, userInfo)
  })

  await page.route('**/auth/permissions', async (route) => {
    await fulfillOk(route, options.permissions)
  })

  await page.addInitScript((token: string) => {
    localStorage.clear()
    localStorage.setItem('token', token)
  }, E2E_JWT)
}

test.describe('系统管理与收件箱关键链路', () => {
  test('admin 权限流: 无权限跳转 403，有权限可查看审计详情', async ({ page }) => {
    await mountAuthMock(page, {
      roleCode: 'ROLE_DEVELOPER',
      roleName: '开发',
      permissions: ['project:view']
    })

    await page.goto('/admin/audit')
    await expect(page).toHaveURL(/\/403$/)
    await expect(page.getByText('抱歉，您没有权限访问此页面')).toBeVisible()

    await page.unroute('**/auth/me')
    await page.unroute('**/auth/permissions')

    await mountAuthMock(page, {
      roleCode: 'ROLE_PROJECT_MANAGER',
      roleName: '项目经理',
      permissions: ['system:view', 'audit:view']
    })

    await page.route('**/api/v1/admin/audit-logs?**', async (route) => {
      await fulfillOk(route, {
        list: [
          {
            id: 1,
            actorName: 'alice',
            action: 'role.update',
            resourceType: 'role',
            resourceId: 'R-1',
            result: 'SUCCESS',
            traceId: 'trace-admin-001',
            createdAt: '2026-05-22 09:00:00'
          }
        ],
        total: 1,
        page: 1,
        pageSize: 20,
        totalPages: 1
      })
    })

    await page.route('**/api/v1/admin/audit-logs/1', async (route) => {
      await fulfillOk(route, {
        id: 1,
        actorName: 'alice',
        action: 'role.update',
        resourceType: 'role',
        resourceId: 'R-1',
        result: 'SUCCESS',
        traceId: 'trace-admin-001',
        createdAt: '2026-05-22 09:00:00',
        beforeJson: { roleName: 'viewer' },
        afterJson: { roleName: 'editor' }
      })
    })

    await page.goto('/admin/audit')
    await expect(page).toHaveURL(/\/admin\/audit$/)
    await expect(page.getByRole('heading', { name: '审计中心' })).toBeVisible()
    await expect(page.getByText('role.update')).toBeVisible()

    await page.getByRole('button', { name: '详情' }).first().click()
    await expect(page.getByText('审计详情')).toBeVisible()
    await expect(page.getByText('trace-admin-001')).toBeVisible()
  })

  test('inbox 处理流: 高风险审批二次确认 + 转交', async ({ page }) => {
    await mountAuthMock(page, {
      roleCode: 'ROLE_PROJECT_MANAGER',
      roleName: '项目经理',
      permissions: ['approval:view']
    })

    const approvals = [
      {
        id: 99,
        title: '高风险变更审批',
        riskLevel: 'CRITICAL',
        sourceType: 'CHANGE',
        sourceId: 'CHG-99',
        assigneeName: 'alice',
        createdAt: '2026-05-22 10:00:00'
      },
      {
        id: 100,
        title: '任务审批转交',
        riskLevel: 'MEDIUM',
        sourceType: 'TASK',
        sourceId: 'TASK-100',
        assigneeName: 'bob',
        createdAt: '2026-05-22 10:05:00'
      }
    ]

    await page.route('**/api/v1/inbox/approvals?**', async (route) => {
      await fulfillOk(route, {
        list: approvals,
        total: approvals.length,
        page: 1,
        pageSize: 20,
        totalPages: 1
      })
    })

    await page.route('**/api/v1/inbox/approvals/99/approve', async (route) => {
      const payload = route.request().postDataJSON() as { confirmToken?: string }
      if (payload.confirmToken !== 'CONFIRM') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            code: 400,
            message: 'invalid confirm token',
            data: null,
            timestamp: Date.now()
          })
        })
        return
      }
      const index = approvals.findIndex((item) => item.id === 99)
      if (index >= 0) {
        approvals.splice(index, 1)
      }
      await fulfillOk(route, { success: true })
    })

    await page.route('**/api/v1/inbox/approvals/100/reassign', async (route) => {
      const index = approvals.findIndex((item) => item.id === 100)
      if (index >= 0) {
        approvals.splice(index, 1)
      }
      await fulfillOk(route, { success: true })
    })

    await page.goto('/inbox/approvals')
    await expect(page).toHaveURL(/\/inbox\/approvals$/)
    await expect(page.getByRole('heading', { name: '审批处理台' })).toBeVisible()
    await expect(page.getByText('高风险变更审批')).toBeVisible()
    await expect(page.getByText('任务审批转交')).toBeVisible()

    await page.getByRole('button', { name: '通过' }).first().click()
    await expect(page.getByText('高风险审批通过确认')).toBeVisible()
    await page.getByPlaceholder('请输入 CONFIRM').fill('CONFIRM')
    await page.getByRole('button', { name: '确认提交' }).click()
    await expect(page.getByText('高风险变更审批')).toHaveCount(0)

    await page.getByRole('button', { name: '转交' }).first().click()
    await expect(page.locator('.ant-modal-title', { hasText: '审批转交' })).toBeVisible()
    await page.getByPlaceholder('请输入正整数 ID').fill('1001')
    await page.getByRole('button', { name: '确认转交' }).click()
    await expect(page.getByText('任务审批转交')).toHaveCount(0)
  })
})
