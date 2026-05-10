import { mount, config } from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { defineComponent, h } from 'vue';
import NotificationCenter from '../NotificationCenter.vue';
import { useNotificationStore } from '@/stores/modules/notification';
import { useRouter } from 'vue-router';

// Mock the store
vi.mock('@/stores/modules/notification', () => ({
  useNotificationStore: vi.fn(),
}));

// Mock the router
vi.mock('vue-router', () => ({
  useRouter: vi.fn(),
}));

const mockNotifications = [
  { id: 1, title: 'Task Due', content: 'Your task is due tomorrow', isRead: false, type: 'TASK', priority: 'HIGH', createdAt: new Date().toISOString(), link: '/tasks/1' },
  { id: 2, title: 'New Document', content: 'A new document was shared', isRead: true, type: 'DOCUMENT', priority: 'NORMAL', createdAt: new Date().toISOString(), link: '/documents/2' },
];

const renderSlot = (slots: Record<string, any>, name = 'default', props?: any) => {
  return slots[name]?.(props);
};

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
      ]);
    }
  }),
  'a-badge': defineComponent({
    props: ['count', 'overflowCount', 'offset'],
    setup(props, { slots }) {
      return () => h('div', { class: 'mock-a-badge', 'data-count': props.count }, renderSlot(slots));
    }
  }),
  'a-list': defineComponent({
    props: ['dataSource', 'split'],
    setup(props, { slots }) {
      return () => h('div', { class: 'mock-a-list' },
        props.dataSource?.map((item: any) =>
          h('div', { key: item.id, class: 'list-item-wrapper' }, renderSlot(slots, 'renderItem', { item }))
        ) ?? []
      );
    }
  }),
  'a-list-item': defineComponent({
    setup(_, { slots, attrs }) {
      return () => h('div', { class: ['mock-a-list-item', attrs.class].flat().filter(Boolean).join(' ') }, renderSlot(slots));
    }
  }),
  'a-list-item-meta': defineComponent({
    setup(_, { slots }) {
      return () => h('div', { class: 'mock-a-list-item-meta' }, [
        renderSlot(slots, 'avatar'),
        renderSlot(slots, 'title'),
        renderSlot(slots, 'description')
      ]);
    }
  }),
  'a-tag': defineComponent({
    props: ['color', 'size'],
    setup(props, { slots }) {
      return () => h('span', { class: `mock-a-tag ant-tag-${props.color || 'default'}` }, renderSlot(slots));
    }
  }),
  'a-radio-group': defineComponent({
    props: ['value', 'buttonStyle', 'size'],
    emits: ['update:value'],
    setup(props, { slots }) {
      return () => h('div', { class: 'mock-a-radio-group' }, renderSlot(slots));
    }
  }),
  'a-radio-button': defineComponent({
    props: ['value'],
    setup(props, { slots }) {
      return () => h('label', { class: 'mock-a-radio-button' }, renderSlot(slots));
    }
  }),
  'a-tooltip': defineComponent({
    props: ['title'],
    setup(_, { slots }) {
      return () => h('div', { class: 'mock-a-tooltip' }, renderSlot(slots));
    }
  }),
  'a-empty': defineComponent({
    props: ['image', 'description'],
    setup(props) {
      return () => h('div', { class: 'empty-state' }, props.description);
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
      return () => h('span', { ...attrs, class: 'bell-outlined' });
    }
  }),
  'SoundOutlined': defineComponent({
    setup() {
      return () => h('span', { class: 'sound-outlined' });
    }
  }),
  'NotificationIcon': defineComponent({
    props: ['type', 'priority'],
    setup(props) {
      return () => h('span', { class: 'notification-icon-stub', 'data-type': props.type, 'data-priority': props.priority });
    }
  })
};

describe('NotificationCenter.vue', () => {
  let mockRouter: any;

  const createMockStore = (overrides: any = {}) => ({
    // Pinia setup store unwraps refs automatically
    notifications: overrides.notifications ?? mockNotifications,
    unreadCount: overrides.unreadCount ?? 1,
    audioEnabled: overrides.audioEnabled ?? true,
    desktopNotificationEnabled: overrides.desktopNotificationEnabled ?? true,
    fetchNotifications: vi.fn().mockResolvedValue(void 0),
    fetchUnreadCount: vi.fn().mockResolvedValue(void 0),
    markAsRead: vi.fn().mockResolvedValue(void 0),
    markAllAsRead: vi.fn().mockResolvedValue(void 0),
    deleteNotification: vi.fn().mockResolvedValue(void 0),
    toggleAudio: vi.fn(),
    toggleDesktopNotification: vi.fn(),
  });

  const mountComponent = (storeOverrides: any = {}) => {
    const mockStore = createMockStore(storeOverrides);
    vi.mocked(useNotificationStore).mockReturnValue(mockStore);

    return { wrapper: mount(NotificationCenter), mockStore };
  };

  beforeEach(() => {
    mockRouter = {
      push: vi.fn(),
    };
    vi.mocked(useRouter).mockReturnValue(mockRouter);
  });

  it('renders the notification icon and badge with unread count', () => {
    const { wrapper } = mountComponent();
    expect(wrapper.find('.notification-icon').exists()).toBe(true);
  });

  it('fetches notifications when the dropdown becomes visible', async () => {
    const { wrapper, mockStore } = mountComponent();

    wrapper.vm.dropdownVisible = true;
    await wrapper.vm.$nextTick();

    expect(mockStore.fetchNotifications).toHaveBeenCalled();
  });

  it('displays a list of notifications', async () => {
    const { wrapper } = mountComponent();
    wrapper.vm.dropdownVisible = true;
    await wrapper.vm.$nextTick();

    const items = wrapper.findAll('.notification-item');
    expect(items.length).toBe(2);
    expect(wrapper.text()).toContain('Task Due');
    expect(wrapper.text()).toContain('A new document was shared');
  });

  it('shows an empty state when there are no notifications', async () => {
    const { wrapper } = mountComponent({ notifications: [] });
    wrapper.vm.dropdownVisible = true;
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.empty-state').exists()).toBe(true);
    expect(wrapper.text()).toContain('暂无通知');
  });

  it('filters for unread notifications when "unread" tab is clicked', async () => {
    const { wrapper } = mountComponent();
    wrapper.vm.dropdownVisible = true;
    await wrapper.vm.$nextTick();

    wrapper.vm.filterType = 'unread';
    await wrapper.vm.$nextTick();

    expect(wrapper.vm.filteredNotifications.length).toBe(1);
    expect(wrapper.vm.filteredNotifications[0].title).toBe('Task Due');
  });

  it('calls markAsRead and navigates when a notification is clicked', async () => {
    const { wrapper, mockStore } = mountComponent();
    wrapper.vm.dropdownVisible = true;
    await wrapper.vm.$nextTick();

    const firstItem = wrapper.find('.notification-item');
    expect(firstItem.exists()).toBe(true);
    await firstItem.trigger('click');

    expect(mockStore.markAsRead).toHaveBeenCalledWith(mockNotifications[0].id);
    expect(mockRouter.push).toHaveBeenCalledWith(mockNotifications[0].link);
  });

  it('calls markAllAsRead when "全部已读" button is clicked', async () => {
    const { wrapper, mockStore } = mountComponent();
    wrapper.vm.dropdownVisible = true;
    await wrapper.vm.$nextTick();

    await wrapper.vm.handleMarkAllAsRead();

    expect(mockStore.markAllAsRead).toHaveBeenCalled();
  });

  it('calls deleteNotification when "删除" button is clicked', async () => {
    const { wrapper, mockStore } = mountComponent();
    wrapper.vm.dropdownVisible = true;
    await wrapper.vm.$nextTick();

    await wrapper.vm.handleDelete(mockNotifications[0].id);

    expect(mockStore.deleteNotification).toHaveBeenCalledWith(mockNotifications[0].id);
  });

  it('navigates to the notifications page when "查看全部通知" is clicked', async () => {
    const { wrapper } = mountComponent();
    await wrapper.vm.$nextTick();

    await wrapper.vm.viewAll();

    expect(mockRouter.push).toHaveBeenCalledWith('/notifications');
  });
});
