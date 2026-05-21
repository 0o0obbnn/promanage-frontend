import { test, expect } from '@playwright/test'

test.describe('通知中心功能', () => {
  const timestamp = Date.now()
  const username = `notif_user_${timestamp}`
  const email = `notif_${timestamp}@example.com`
  const password = 'TestPassword123'

  test.beforeEach(async ({ page }) => {
    // 注册并登录一个新账户，确保进入受保护区域
    await page.goto('/register')
    await page.waitForLoadState('networkidle')

    // 使用位置和类型索引定位输入框 (完全语言/文案无关)
    const usernameInput = page.locator('input').nth(0)
    const emailInput = page.locator('input').nth(1)
    const passwordInput = page.locator('input[type="password"]').nth(0)
    const confirmPasswordInput = page.locator('input[type="password"]').nth(1)
    const agreementCheckbox = page.locator('input[type="checkbox"]')
    const submitBtn = page.locator('button[type="submit"]')

    await usernameInput.fill(username)
    await emailInput.fill(email)
    await passwordInput.fill(password)
    await confirmPasswordInput.fill(password)
    await agreementCheckbox.check()
    await submitBtn.click()

    await page.waitForTimeout(2000)

    // 登录
    await page.goto('/login')
    await page.waitForLoadState('networkidle')
    
    const loginUsernameInput = page.locator('input').nth(0)
    const loginPasswordInput = page.locator('input[type="password"]').nth(0)
    const loginSubmitBtn = page.locator('button[type="submit"]')

    await loginUsernameInput.fill(username)
    await loginPasswordInput.fill(password)
    await loginSubmitBtn.click()

    await page.waitForURL(/\/(dashboard|home)/)
  })

  test('应该能访问通知中心页面并展示标题和操作按钮', async ({ page }) => {
    await page.goto('/notifications')
    await page.waitForLoadState('networkidle')

    // 检查页面标题
    const title = page.locator('.notification-page__header h1')
    await expect(title).toContainText(/通知中心|Notification Center/i)

    // 检查基本操作按钮
    const markAllBtn = page.locator('[data-testid="mark-all-read"]')
    await expect(markAllBtn).toBeVisible()

    const clearReadBtn = page.locator('button', { hasText: /清空已读|Clear Read/i })
    await expect(clearReadBtn).toBeVisible()

    const settingsBtn = page.locator('button', { hasText: /设置|Settings/i })
    await expect(settingsBtn).toBeVisible()
  })

  test('应该能从通知中心导航到设置页面', async ({ page }) => {
    await page.goto('/notifications')
    await page.waitForLoadState('networkidle')

    // 点击设置按钮跳转
    const settingsBtn = page.locator('button', { hasText: /设置|Settings/i })
    await settingsBtn.click()
    await page.waitForURL(/\/notifications\/settings/)

    // 验证设置页面标题
    const title = page.locator('.settings-header h1')
    await expect(title).toContainText(/通知设置|Notification Settings/i)
    
    // 验证部分标题 (避免模糊文本引起的 strict mode violation)
    const channelSection = page.locator('.section-title', { hasText: /接收通道|Channels/i })
    await expect(channelSection).toBeVisible()
    
    const eventSection = page.locator('.section-title', { hasText: /关注的事件|Events/i })
    await expect(eventSection).toBeVisible()
  })
})
