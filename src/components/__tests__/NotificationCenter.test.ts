import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, config } from '@vue/test-utils'
import { ref, defineComponent, h } from 'vue'
import NotificationCenter from '../NotificationCenter.vue'
import { useNotificationStore } from '@/stores/modules/notification'

// Mock dayjs
vi.mock('dayjs', () => {
  const dayjs = (date?: any) => ({
    fromNow: () => '1小时前',
    format: (fmt: string) => '2024-01-01 00:00:00'
  })
  dayjs.extend = vi.fn()
  dayjs.locale = vi.fn()
  return { default: dayjs }
})

// Mock dayjs plugins
vi.mock('dayjs/plugin/relativeTime', () => ({ default: {} }))
vi.mock('dayjs/locale/zh-cn', () => ({ default: {} }))

// Mock router
const mockPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

// Mock notification store
vi.mock('@/stores/modules/notification', () => ({
  useNotificationStore: vi.fn()
}))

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
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const createMockStore = (overrides: any = {}) => ({
    notifications: overrides.notifications ?? [
      {
        id: 1,
        type: 'TASK',
        priority: 'NORMAL',
        title: 'Test Notification',
        content: 'Test content',
        isRead: false,
        createdAt: '2024-01-01T00:00:00Z',
        link: '/tasks/1',
        relatedId: 1,
        relatedType: 'TASK'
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
    audioEnabled: true,
    desktopNotificationEnabled: true
  })

  const mountComponent = (storeOverrides: any = {}) => {
    const mockStore = createMockStore(storeOverrides)
    vi.mocked(useNotificationStore).mockReturnValue(mockStore)

    return { wrapper: mount(NotificationCenter), mockStore }
  }

  it('should render correctly', () => {
    const { wrapper } = mountComponent()
    expect(wrapper.exists()).toBe(true)
  })

  it('should display unread count badge', async () => {
    const { wrapper } = mountComponent()

    await new Promise(resolve => setTimeout(resolve, 50))

    const vm = wrapper.vm as any
    expect(vm.unreadCount).toBeGreaterThanOrEqual(0)
  })

  it('should fetch notifications when dropdown opens', async () => {
    const { wrapper, mockStore } = mountComponent()

    const vm = wrapper.vm as any
    vm.dropdownVisible = true
    await wrapper.vm.$nextTick()

    await new Promise(resolve => setTimeout(resolve, 50))

    expect(mockStore.fetchNotifications).toHaveBeenCalled()
  })

  it('should mark notification as read when clicked', async () => {
    const { wrapper, mockStore } = mountComponent()

    const vm = wrapper.vm as any
    const notification = {
      id: 1,
      type: 'TASK',
      priority: 'NORMAL',
      title: 'Test',
      content: 'Test',
      isRead: false,
      createdAt: '2024-01-01'
    }

    await vm.handleNotificationClick(notification)

    expect(mockStore.markAsRead).toHaveBeenCalledWith(1)
  })

  it('should mark all as read', async () => {
    const { wrapper, mockStore } = mountComponent()

    const vm = wrapper.vm as any
    await vm.handleMarkAllAsRead()

    expect(mockStore.markAllAsRead).toHaveBeenCalled()
  })

  it('should delete notification', async () => {
    const { wrapper, mockStore } = mountComponent()

    const vm = wrapper.vm as any
    await vm.handleDelete(1)

    expect(mockStore.deleteNotification).toHaveBeenCalledWith(1)
  })

  it('should filter notifications by read status', async () => {
    const { wrapper } = mountComponent({
      notifications: [
        { id: 1, isRead: false, type: 'TASK', priority: 'NORMAL', title: 'Test 1', content: 'Test', createdAt: '2024-01-01', link: '/tasks/1' },
        { id: 2, isRead: true, type: 'TASK', priority: 'NORMAL', title: 'Test 2', content: 'Test', createdAt: '2024-01-01', link: '/tasks/2' }
      ]
    })

    const vm = wrapper.vm as any
    vm.filterType = 'unread'
    await wrapper.vm.$nextTick()

    expect(vm.filteredNotifications.length).toBe(1)
    expect(vm.filteredNotifications[0].id).toBe(1)
  })

  it('should navigate to related page when notification is clicked', async () => {
    const { wrapper } = mountComponent()

    const vm = wrapper.vm as any
    const notification = {
      id: 1,
      type: 'TASK',
      priority: 'NORMAL',
      title: 'Test',
      content: 'Test',
      isRead: true,
      relatedId: 123,
      relatedType: 'TASK',
      createdAt: '2024-01-01'
    }

    await vm.handleNotificationClick(notification)

    expect(mockPush).toHaveBeenCalledWith('/tasks/123')
  })
})
