import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { nextTick, ref, defineComponent, h } from 'vue'
import NotificationCenter from './NotificationCenter.vue'
import { useNotificationStore } from '@/stores/modules/notification'
import { message } from 'ant-design-vue'

// Mock dayjs
vi.mock('dayjs', () => ({
  default: vi.fn((time: string) => ({
    fromNow: vi.fn(() => '2小时前')
  })),
  extend: vi.fn(),
  locale: vi.fn()
}))

// Mock notification store
vi.mock('@/stores/modules/notification', () => ({
  useNotificationStore: vi.fn()
}))

// Mock notification API
vi.mock('@/api/modules/notification', () => ({
  notificationApi: {
    clearReadNotifications: vi.fn()
  }
}))

// Mock router
const mockPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

// Mock Ant Design Vue
vi.mock('ant-design-vue', async () => {
  const actual = await vi.importActual('ant-design-vue')
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn()
    },
    Empty: {
      PRESENTED_IMAGE_SIMPLE: 'simple-empty-image'
    }
  }
})

const renderSlot = (slots: Record<string, any>, name = 'default', props?: any) => {
  return slots[name]?.(props)
}

// Override global stubs for NotificationCenter-specific components
config.global.stubs = {
  ...config.global.stubs,
  'a-dropdown': defineComponent({
    props: ['open', 'trigger', 'placement', 'overlayClassName'],
    emits: ['update:open'],
    setup(props, { slots, emit }) {
      return () => h('div', { class: 'mock-a-dropdown' }, [
        renderSlot(slots),
        renderSlot(slots, 'overlay')
      ])
    }
  }),
  'a-badge': defineComponent({
    props: ['count', 'overflowCount', 'offset'],
    setup(props, { slots }) {
      return () => h('div', { class: 'mock-a-badge', 'data-count': props.count }, renderSlot(slots))
    }
  }),
  'a-list': defineComponent({
    props: ['dataSource', 'split'],
    setup(props, { slots }) {
      return () => h('div', { class: 'mock-a-list' },
        props.dataSource?.map((item: any) =>
          h('div', { key: item.id, class: 'list-item-wrapper' }, renderSlot(slots, 'renderItem', { item }))
        ) ?? []
      )
    }
  }),
  'a-list-item': defineComponent({
    setup(_, { slots, attrs }) {
      return () => h('div', { class: ['mock-a-list-item', attrs.class].flat().filter(Boolean).join(' ') }, renderSlot(slots))
    }
  }),
  'a-list-item-meta': defineComponent({
    setup(_, { slots }) {
      return () => h('div', { class: 'mock-a-list-item-meta' }, [
        renderSlot(slots, 'avatar'),
        renderSlot(slots, 'title'),
        renderSlot(slots, 'description')
      ])
    }
  }),
  'a-tag': defineComponent({
    props: ['color', 'size'],
    setup(props, { slots }) {
      return () => h('span', { class: `mock-a-tag ant-tag-${props.color || 'default'}` }, renderSlot(slots))
    }
  }),
  'a-radio-group': defineComponent({
    props: ['value', 'buttonStyle', 'size'],
    emits: ['update:value'],
    setup(props, { slots }) {
      return () => h('div', { class: 'mock-a-radio-group' }, renderSlot(slots))
    }
  }),
  'a-radio-button': defineComponent({
    props: ['value'],
    setup(props, { slots }) {
      return () => h('label', { class: 'mock-a-radio-button' }, renderSlot(slots))
    }
  }),
  'a-tooltip': defineComponent({
    props: ['title'],
    setup(_, { slots }) {
      return () => h('div', { class: 'mock-a-tooltip' }, renderSlot(slots))
    }
  }),
  'a-empty': defineComponent({
    props: ['image', 'description'],
    setup(props) {
      return () => h('div', { class: 'empty-state' }, props.description)
    }
  }),
  'a-spin': true,
  'a-space': true,
  'a-button': {
    template: '<button><slot /></button>',
    props: ['type', 'size', 'disabled', 'danger', 'block']
  },
  'BellOutlined': defineComponent({
    setup(_, { attrs }) {
      return () => h('span', { ...attrs, class: 'bell-outlined' })
    }
  }),
  'SoundOutlined': defineComponent({
    setup() {
      return () => h('span', { class: 'sound-outlined' })
    }
  }),
  'NotificationIcon': defineComponent({
    props: ['type', 'priority'],
    setup(props) {
      return () => h('span', { class: 'notification-icon-stub', 'data-type': props.type, 'data-priority': props.priority })
    }
  })
}

describe('NotificationCenter', () => {
  let wrapper: any

  const createMockStore = (overrides: any = {}) => ({
    notifications: overrides.notifications ?? [
      {
        id: 1,
        title: '测试通知1',
        content: '这是测试通知内容1',
        type: 'TASK',
        priority: 'HIGH',
        isRead: false,
        createdAt: '2023-10-10T10:00:00Z',
        link: '/tasks/1',
        relatedId: 1,
        relatedType: 'TASK'
      },
      {
        id: 2,
        title: '测试通知2',
        content: '这是测试通知内容2',
        type: 'DOCUMENT',
        priority: 'MEDIUM',
        isRead: true,
        createdAt: '2023-10-09T15:30:00Z',
        link: '/documents/2',
        relatedId: 2,
        relatedType: 'DOCUMENT'
      }
    ],
    unreadCount: overrides.unreadCount ?? 1,
    fetchNotifications: vi.fn(),
    fetchUnreadCount: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    deleteNotification: vi.fn(),
    toggleAudio: vi.fn(),
    toggleDesktopNotification: vi.fn(),
    audioEnabled: overrides.audioEnabled ?? true,
    desktopNotificationEnabled: overrides.desktopNotificationEnabled ?? true
  })

  const mountComponent = (storeOverrides: any = {}) => {
    const mockStore = createMockStore(storeOverrides)
    vi.mocked(useNotificationStore).mockReturnValue(mockStore)

    const w = mount(NotificationCenter)
    wrapper = w
    return { wrapper: w, mockStore }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount()
    }
  })

  it('renders correctly', () => {
    const { wrapper } = mountComponent()
    expect(wrapper.find('.notification-icon').exists()).toBe(true)
    expect(wrapper.find('.mock-a-badge').exists()).toBe(true)
    expect(wrapper.find('.mock-a-dropdown').exists()).toBe(true)
  })

  it('displays unread count badge', () => {
    const { wrapper } = mountComponent()
    const badge = wrapper.find('.mock-a-badge')
    expect(badge.exists()).toBe(true)
    expect(badge.attributes('data-count')).toBe('1')
  })

  it('filters notifications correctly', async () => {
    const { wrapper } = mountComponent()

    // Open dropdown
    wrapper.vm.dropdownVisible = true
    await nextTick()

    // Initially shows all notifications
    expect(wrapper.vm.filteredNotifications).toHaveLength(2)

    // Filter to unread only
    wrapper.vm.filterType = 'unread'
    await nextTick()

    expect(wrapper.vm.filteredNotifications).toHaveLength(1)
    expect(wrapper.vm.filteredNotifications[0].id).toBe(1)
  })

  it('shows empty state when no notifications', async () => {
    const { wrapper } = mountComponent({ notifications: [] })
    wrapper.vm.dropdownVisible = true
    await nextTick()

    expect(wrapper.find('.empty-state').exists()).toBe(true)
    expect(wrapper.text()).toContain('暂无通知')
  })

  it('formats time correctly', () => {
    const { wrapper } = mountComponent()
    const time = wrapper.vm.formatTime('2023-10-10T10:00:00Z')
    expect(time).toBe('2小时前')
  })

  it('handles notification click', async () => {
    const { wrapper, mockStore } = mountComponent()

    // Open dropdown
    wrapper.vm.dropdownVisible = true
    await nextTick()

    // Click on first notification
    const notificationItems = wrapper.findAll('.notification-item')
    expect(notificationItems.length).toBeGreaterThan(0)
    await notificationItems[0].trigger('click')
    await nextTick()

    expect(mockStore.markAsRead).toHaveBeenCalledWith(1)
    expect(mockPush).toHaveBeenCalledWith('/tasks/1')
    expect(wrapper.vm.dropdownVisible).toBe(false)
  })

  it('navigates to related item when no link provided', async () => {
    const { wrapper } = mountComponent({
      notifications: [
        {
          id: 3,
          title: '测试通知3',
          content: '这是测试通知内容3',
          type: 'CHANGE',
          priority: 'LOW',
          isRead: false,
          createdAt: '2023-10-08T12:00:00Z',
          link: null,
          relatedId: 3,
          relatedType: 'CHANGE'
        }
      ]
    })
    wrapper.vm.dropdownVisible = true
    await nextTick()

    const notificationItems = wrapper.findAll('.notification-item')
    expect(notificationItems.length).toBeGreaterThan(0)
    await notificationItems[0].trigger('click')
    await nextTick()

    expect(mockPush).toHaveBeenCalledWith('/changes/3')
  })

  it('marks all as read', async () => {
    const { wrapper, mockStore } = mountComponent()

    await wrapper.vm.handleMarkAllAsRead()

    expect(mockStore.markAllAsRead).toHaveBeenCalled()
    expect(message.success).toHaveBeenCalledWith('已全部标记为已读')
  })

  it('deletes notification', async () => {
    const { wrapper, mockStore } = mountComponent()

    await wrapper.vm.handleDelete(1)

    expect(mockStore.deleteNotification).toHaveBeenCalledWith(1)
    expect(message.success).toHaveBeenCalledWith('删除成功')
  })

  it('clears read notifications', async () => {
    const { notificationApi } = await import('@/api/modules/notification')
    vi.mocked(notificationApi.clearReadNotifications).mockResolvedValue(undefined)

    const { wrapper } = mountComponent()

    await wrapper.vm.handleClearRead()

    expect(notificationApi.clearReadNotifications).toHaveBeenCalled()
    expect(message.success).toHaveBeenCalledWith('已清空已读通知')
  })

  it('loads more notifications', async () => {
    const { wrapper } = mountComponent()

    // Set total > notifications.length so hasMore is true
    wrapper.vm.total = 100
    wrapper.vm.loading = false
    await nextTick()

    expect(wrapper.vm.hasMore).toBe(true)

    await wrapper.vm.loadMore()

    expect(wrapper.vm.currentPage).toBe(2)
  })

  it('handles scroll to load more', async () => {
    const { wrapper, mockStore } = mountComponent()

    // Mock scroll event (scrollHeight - scrollTop - clientHeight < 50 triggers load)
    const mockScrollEvent = {
      target: {
        scrollTop: 351,
        scrollHeight: 400,
        clientHeight: 50
      }
    }

    // Set hasMore to true
    wrapper.vm.total = 100
    wrapper.vm.loading = false
    await nextTick()

    // Trigger scroll
    wrapper.vm.handleScroll(mockScrollEvent)

    // Should load more when near bottom
    expect(wrapper.vm.currentPage).toBe(2)
    expect(mockStore.fetchNotifications).toHaveBeenCalled()
  })

  it('toggles audio settings', async () => {
    const { wrapper, mockStore } = mountComponent()

    wrapper.vm.notificationStore.toggleAudio()
    expect(mockStore.toggleAudio).toHaveBeenCalled()
  })

  it('toggles desktop notification settings', async () => {
    const { wrapper, mockStore } = mountComponent()

    wrapper.vm.notificationStore.toggleDesktopNotification()
    expect(mockStore.toggleDesktopNotification).toHaveBeenCalled()
  })

  it('navigates to all notifications page', async () => {
    const { wrapper } = mountComponent()

    await wrapper.vm.viewAll()

    expect(mockPush).toHaveBeenCalledWith('/notifications')
    expect(wrapper.vm.dropdownVisible).toBe(false)
  })

  it('watches filter type changes', async () => {
    const { wrapper, mockStore } = mountComponent()

    // Change filter type
    wrapper.vm.filterType = 'unread'
    await nextTick()

    expect(wrapper.vm.currentPage).toBe(1)
    expect(mockStore.fetchNotifications).toHaveBeenCalled()
  })

  it('watches dropdown visibility', async () => {
    const { wrapper, mockStore } = mountComponent()

    // Open dropdown
    wrapper.vm.dropdownVisible = true
    await nextTick()

    expect(wrapper.vm.currentPage).toBe(1)
    expect(mockStore.fetchNotifications).toHaveBeenCalled()
  })

  it('displays priority tags correctly', async () => {
    const { wrapper } = mountComponent()

    // Open dropdown
    wrapper.vm.dropdownVisible = true
    await nextTick()

    // Check for HIGH tag (orange color from mock data)
    const highTags = wrapper.findAll('.ant-tag-orange')
    expect(highTags.length).toBeGreaterThan(0)
  })
})
