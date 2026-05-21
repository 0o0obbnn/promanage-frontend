import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import NotificationSettingsView from '../Settings.vue'

// Mock api/modules/notification
vi.mock('@/api/modules/notification', () => {
  const mockRules = [
    {
      id: 'rule-1',
      name: '测试过滤规则',
      trigger: {
        field: 'priority',
        operator: 'EQUALS',
        value: 'URGENT'
      },
      channels: ['push', 'email'],
      enabled: true
    }
  ]

  return {
    notificationApi: {
      getNotifications: vi.fn().mockResolvedValue({
        list: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0
      }),
      getUnreadCount: vi.fn().mockResolvedValue({
        total: 0,
        byType: {}
      }),
      getNotificationSettings: vi.fn().mockResolvedValue({
        emailEnabled: true,
        pushEnabled: true,
        types: {
          SYSTEM: true,
          TASK: true
        }
      }),
      updateNotificationSettings: vi.fn().mockResolvedValue({
        emailEnabled: true,
        pushEnabled: true,
        types: {
          SYSTEM: true,
          TASK: true
        }
      }),
      getNotificationRules: vi.fn().mockResolvedValue(mockRules),
      createNotificationRule: vi.fn().mockImplementation((rule) => Promise.resolve({ ...rule, id: 'new-rule-id' })),
      updateNotificationRule: vi.fn().mockImplementation((id, rule) => Promise.resolve({ id, ...rule })),
      deleteNotificationRule: vi.fn().mockResolvedValue(undefined)
    },
    default: {
      getNotifications: vi.fn().mockResolvedValue({
        list: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 0
      }),
      getUnreadCount: vi.fn().mockResolvedValue({
        total: 0,
        byType: {}
      }),
      getNotificationSettings: vi.fn().mockResolvedValue({
        emailEnabled: true,
        pushEnabled: true,
        types: {
          SYSTEM: true,
          TASK: true
        }
      }),
      updateNotificationSettings: vi.fn().mockResolvedValue({
        emailEnabled: true,
        pushEnabled: true,
        types: {
          SYSTEM: true,
          TASK: true
        }
      }),
      getNotificationRules: vi.fn().mockResolvedValue(mockRules),
      createNotificationRule: vi.fn().mockImplementation((rule) => Promise.resolve({ ...rule, id: 'new-rule-id' })),
      updateNotificationRule: vi.fn().mockImplementation((id, rule) => Promise.resolve({ id, ...rule })),
      deleteNotificationRule: vi.fn().mockResolvedValue(undefined)
    }
  }
})

// Mock vue-router
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn()
  })
}))

const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  messages: {
    'zh-CN': {}
  }
})

describe('Notification Settings', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders settings title and switches', async () => {
    const wrapper = mount(NotificationSettingsView, {
      global: {
        plugins: [createPinia(), i18n],
        stubs: {
          'a-button': true,
          'a-switch': true,
          'a-form': true,
          'a-form-item': true,
          'a-spin': true
        }
      }
    })
    await wrapper.vm.$nextTick()
    // Wait for async load to finish
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('通知设置')
    expect(wrapper.text()).toContain('接收通道')
    expect(wrapper.text()).toContain('关注的事件')
  })

  it('renders customized notification rules', async () => {
    const wrapper = mount(NotificationSettingsView, {
      global: {
        plugins: [createPinia(), i18n],
        stubs: {
          'a-button': true,
          'a-switch': true,
          'a-form': true,
          'a-form-item': true,
          'a-spin': true,
          'a-modal': true,
          'a-select': true,
          'a-select-option': true,
          'a-input': true,
          'a-checkbox': true,
          'a-checkbox-group': true,
          'a-row': true,
          'a-col': true
        }
      }
    })
    await wrapper.vm.$nextTick()
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('过滤与转发规则')
    expect(wrapper.text()).toContain('测试过滤规则')
    expect(wrapper.text()).toContain('当满足条件')
    expect(wrapper.text()).toContain('分发至通道')
  })
})
