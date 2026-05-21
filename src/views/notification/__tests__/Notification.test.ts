import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createI18n } from 'vue-i18n'
import NotificationIndex from '../index.vue'

// Mock api/modules/notification
vi.mock('@/api/modules/notification', () => {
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
        types: {}
      })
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
        types: {}
      })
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
    'zh-CN': {
      notification: {
        title: '通知中心',
        empty: '暂无通知',
        markAllAsRead: '全部已读',
        markedAll: 'OK',
        settings: '设置'
      }
    }
  }
})

describe('Notification Center', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders title and shows empty state when no items', async () => {
    const wrapper = mount(NotificationIndex, {
      global: {
        plugins: [createPinia(), i18n],
        stubs: {
          'a-empty': {
            template: '<div data-testid="empty-state">No notifications</div>'
          },
          'a-button': true,
          'a-tag': true,
          'a-select': true,
          'a-select-option': true,
          'a-spin': true
        }
      }
    })
    await wrapper.vm.$nextTick()
    // Wait for async load to finish
    await new Promise((resolve) => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('通知中心')
    expect(wrapper.find('[data-testid="empty-state"]').exists()).toBe(true)
  })

  it('exposes mark-all-read button', async () => {
    const wrapper = mount(NotificationIndex, {
      global: {
        plugins: [createPinia(), i18n],
        stubs: {
          'a-empty': true,
          'a-button': {
            template: '<button><slot /></button>'
          },
          'a-tag': true,
          'a-select': true,
          'a-select-option': true,
          'a-spin': true
        }
      }
    })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[data-testid="mark-all-read"]').exists()).toBe(true)
  })
})
