import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createWebHistory } from 'vue-router'
import { createPinia, setActivePinia } from 'pinia'
import Login from './Login.vue'
import { useUserStore } from '@/stores/modules/user'
import type { UserInfo } from '@/types/global'
import * as authApi from '@/api/modules/auth'
import { message } from 'ant-design-vue'

// Mock dependencies
vi.mock('@/api/modules/auth')
vi.mock('ant-design-vue', () => ({
  message: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

// Shared mock store instance so component and tests reference the same mock
const mockStore = {
  login: vi.fn(),
  userInfo: null,
  token: ''
}

// Mock useUserStore to return the shared mock
vi.mock('@/stores/modules/user', () => ({
  useUserStore: vi.fn(() => mockStore)
}))

// Mock useRoute
const mockRoute = { query: {} as Record<string, string> }
vi.mock('vue-router', async () => {
  const actual = await vi.importActual('vue-router')
  return {
    ...(actual as any),
    useRoute: () => mockRoute
  }
})

// Mock router
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: { template: '<div>Home</div>' } },
    { path: '/dashboard', component: { template: '<div>Dashboard</div>' } },
    { path: '/projects', component: { template: '<div>Projects</div>' } },
    { path: '/register', component: { template: '<div>Register</div>' } },
    { path: '/forgot-password', component: { template: '<div>Forgot</div>' } }
  ]
})

describe('LoginForm', () => {
  let wrapper: any

  beforeEach(() => {
    // Create a fresh Pinia instance for each test
    const pinia = createPinia()
    setActivePinia(pinia)

    // Reset route query
    mockRoute.query = {}

    // Reset mocks
    vi.clearAllMocks()

    // Mount component with mocked dependencies
    wrapper = mount(Login, {
      global: {
        plugins: [router, pinia],
        stubs: {
          'router-link': true,
          'a-input-password': {
            template: '<input type="password" :value="modelValue" @input="$emit(\'update:value\', $event.target.value)" :placeholder="placeholder" />',
            props: ['modelValue', 'placeholder']
          },
          'a-checkbox': {
            template: '<input type="checkbox" :checked="checked" @change="$emit(\'update:checked\', $event.target.checked)" />',
            props: ['checked']
          }
        }
      }
    })
  })

  it('renders correctly', () => {
    expect(wrapper.find('.login-container').exists()).toBe(true)
    expect(wrapper.find('.login-box').exists()).toBe(true)
    expect(wrapper.find('.login-header').exists()).toBe(true)
    expect(wrapper.find('input[placeholder="用户名"]').exists()).toBe(true)
    expect(wrapper.find('input[type="password"]').exists()).toBe(true)
    expect(wrapper.find('button[type="submit"]').exists()).toBe(true)
    expect(wrapper.text()).toContain('ProManage')
    expect(wrapper.text()).toContain('智能项目管理系统')
  })

  it('validates username field', async () => {
    const usernameInput = wrapper.find('input[placeholder="用户名"]')

    // Test empty username - rules are defined on the component
    expect(Login).toBeDefined()
    const vm = wrapper.vm
    expect(vm.rules.username).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ required: true, message: '请输入用户名' }),
        expect.objectContaining({ min: 3, message: '长度至少3个字符' })
      ])
    )

    // Test minimum length rule exists
    await usernameInput.setValue('ab')
    expect(vm.formData.username).toBe('ab')

    // Test valid username
    await usernameInput.setValue('admin')
    expect(vm.formData.username).toBe('admin')
  })

  it('validates password field', async () => {
    const passwordInput = wrapper.find('input[type="password"]')

    // Verify password rules are defined
    const vm = wrapper.vm
    expect(vm.rules.password).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ required: true, message: '请输入密码' }),
        expect.objectContaining({ min: 6, message: '密码长度至少6个字符' })
      ])
    )

    // Test minimum length input
    await passwordInput.setValue('12345')
    expect(vm.formData.password).toBe('12345')

    // Test valid password
    await passwordInput.setValue('password123')
    expect(vm.formData.password).toBe('password123')
  })

  it('submits form with valid credentials', async () => {
    const userStore = useUserStore()
    const mockResponse = {
      token: 'mock-token',
      refreshToken: 'mock-refresh-token',
      userInfo: {
        id: 1,
        username: 'admin',
        realName: '管理员',
        roles: [{ roleCode: 'ROLE_ADMIN' }]
      } as UserInfo
    }

    vi.mocked(userStore.login).mockResolvedValue(mockResponse)
    vi.mocked(authApi.getUserPermissions).mockResolvedValue(['document:view', 'project:view'])

    // Fill in form with valid credentials
    await wrapper.find('input[placeholder="用户名"]').setValue('admin')
    await wrapper.find('input[type="password"]').setValue('password123')

    // Submit form by calling handleSubmit directly (a-form @finish handler)
    await wrapper.vm.handleSubmit()
    await flushPromises()

    // Verify login was called with correct credentials
    expect(userStore.login).toHaveBeenCalledWith('admin', 'password123', false)
    expect(message.success).toHaveBeenCalledWith('登录成功')
  })

  it('handles login failure', async () => {
    const userStore = useUserStore()
    const errorMessage = '用户名或密码错误'

    vi.mocked(userStore.login).mockRejectedValue(new Error(errorMessage))

    // Fill in form with invalid credentials
    await wrapper.find('input[placeholder="用户名"]').setValue('invalid')
    await wrapper.find('input[type="password"]').setValue('invalid')

    // Submit form by calling handleSubmit directly
    await wrapper.vm.handleSubmit()
    await flushPromises()

    // Verify error message is shown
    expect(message.error).toHaveBeenCalledWith(errorMessage)
  })

  it('shows loading state during login', async () => {
    const userStore = useUserStore()
    let resolveLogin: (value: any) => void

    // Create a promise that we can resolve later
    const loginPromise = new Promise(resolve => {
      resolveLogin = resolve
    })

    vi.mocked(userStore.login).mockReturnValue(loginPromise)

    // Fill in form
    await wrapper.find('input[placeholder="用户名"]').setValue('admin')
    await wrapper.find('input[type="password"]').setValue('password123')

    // Submit form by calling handleSubmit directly
    const submitPromise = wrapper.vm.handleSubmit()

    // Loading should be true while login is in progress
    expect(wrapper.vm.loading).toBe(true)

    // Resolve login promise
    resolveLogin({
      token: 'mock-token',
      refreshToken: 'mock-refresh-token',
      userInfo: { id: 1, username: 'admin' }
    })

    await submitPromise
    await flushPromises()

    // Loading should be false after login completes
    expect(wrapper.vm.loading).toBe(false)
  })

  it('remembers login state when checkbox is checked', async () => {
    const userStore = useUserStore()
    const mockResponse = {
      token: 'mock-token',
      refreshToken: 'mock-refresh-token',
      userInfo: { id: 1, username: 'admin' }
    }

    vi.mocked(userStore.login).mockResolvedValue(mockResponse)
    vi.mocked(authApi.getUserPermissions).mockResolvedValue(['document:view'])

    // Check remember me checkbox via vm
    wrapper.vm.rememberMe = true

    // Fill in form
    await wrapper.find('input[placeholder="用户名"]').setValue('admin')
    await wrapper.find('input[type="password"]').setValue('password123')

    // Submit form by calling handleSubmit directly
    await wrapper.vm.handleSubmit()
    await flushPromises()

    // Verify login was called with rememberMe = true
    expect(userStore.login).toHaveBeenCalledWith('admin', 'password123', true)
  })

  it('redirects to specified route after login', async () => {
    const userStore = useUserStore()
    const mockResponse = {
      token: 'mock-token',
      refreshToken: 'mock-refresh-token',
      userInfo: { id: 1, username: 'admin' }
    }

    vi.mocked(userStore.login).mockResolvedValue(mockResponse)
    vi.mocked(authApi.getUserPermissions).mockResolvedValue(['document:view'])

    // Set up route with redirect query
    mockRoute.query = { redirect: '/projects' }

    // Fill in form
    await wrapper.find('input[placeholder="用户名"]').setValue('admin')
    await wrapper.find('input[type="password"]').setValue('password123')

    // Submit form by calling handleSubmit directly
    await wrapper.vm.handleSubmit()
    await flushPromises()

    // Verify router push was called with redirect path
    expect(router.currentRoute.value.path).toBe('/projects')
  })

  it('redirects to dashboard by default when no redirect specified', async () => {
    const userStore = useUserStore()
    const mockResponse = {
      token: 'mock-token',
      refreshToken: 'mock-refresh-token',
      userInfo: { id: 1, username: 'admin' }
    }

    vi.mocked(userStore.login).mockResolvedValue(mockResponse)
    vi.mocked(authApi.getUserPermissions).mockResolvedValue(['document:view'])

    // Ensure no redirect query
    mockRoute.query = {}

    // Fill in form
    await wrapper.find('input[placeholder="用户名"]').setValue('admin')
    await wrapper.find('input[type="password"]').setValue('password123')

    // Submit form by calling handleSubmit directly
    await wrapper.vm.handleSubmit()
    await flushPromises()

    // Verify router push was called with default path
    expect(router.currentRoute.value.path).toBe('/dashboard')
  })
})