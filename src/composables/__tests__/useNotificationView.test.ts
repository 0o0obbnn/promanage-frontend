import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref, reactive, computed } from 'vue'
import { setActivePinia, createPinia } from 'pinia'
import { message } from 'ant-design-vue'

vi.mock('@/types/notification', () => ({
  NotificationType: { SYSTEM: 'SYSTEM', TASK: 'TASK', DOCUMENT: 'DOCUMENT', CHANGE: 'CHANGE', TEST: 'TEST', COMMENT: 'COMMENT', MENTION: 'MENTION', APPROVAL: 'APPROVAL' },
  NotificationPriority: { LOW: 'LOW', NORMAL: 'NORMAL', HIGH: 'HIGH', URGENT: 'URGENT' }
}))

vi.mock('vue', async () => {
  const actual = await vi.importActual<typeof import('vue')>('vue')
  return {
    ...actual,
    onMounted: vi.fn()
  }
})

vi.mock('ant-design-vue', async () => {
  const actual = await vi.importActual<typeof import('ant-design-vue')>('ant-design-vue')
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    }
  }
})

const createMockNotificationStore = () => {
  const notifications = ref<Notification[]>([])
  const loading = ref(false)
  const pagination = ref({ page: 1, pageSize: 20, total: 0, totalPages: 0 })
  const unreadCount = ref(0)
  const queryParams = ref<Record<string, any>>({ page: 1, pageSize: 20 })

  return reactive({
    notifications,
    loading,
    pagination,
    unreadCount,
    queryParams,
    setPagination: vi.fn(),
    setQueryParams: vi.fn(),
    fetchNotifications: vi.fn().mockResolvedValue({ success: true }),
    fetchUnreadCount: vi.fn().mockResolvedValue({ success: true }),
    markAsRead: vi.fn().mockResolvedValue({ success: true }),
    markAllAsRead: vi.fn().mockResolvedValue({ success: true }),
    deleteNotification: vi.fn().mockResolvedValue({ success: true }),
    batchDeleteNotifications: vi.fn().mockResolvedValue({ success: true }),
    clearReadNotifications: vi.fn().mockResolvedValue({ success: true }),
    resetQueryParams: vi.fn()
  })
}

let mockNotificationStore = createMockNotificationStore()

vi.mock('@/stores/modules/notification', () => ({
  useNotificationStore: vi.fn(() => mockNotificationStore)
}))

import { useNotificationView } from '@/composables/useNotificationView'

describe('useNotificationView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockNotificationStore = createMockNotificationStore()
    vi.clearAllMocks()
  })

  it('exposes notifications, loading, pagination, unreadCount, queryParams from store', () => {
    const view = useNotificationView()
    expect(view.notifications).toBeDefined()
    expect(view.loading).toBeDefined()
    expect(view.pagination).toBeDefined()
    expect(view.unreadCount).toBeDefined()
    expect(view.queryParams).toBeDefined()
  })

  it('handleSearch resets to page 1 and loads data', () => {
    const view = useNotificationView()
    view.handleSearch()
    expect(mockNotificationStore.setPagination).toHaveBeenCalledWith(1, 20)
    expect(mockNotificationStore.fetchNotifications).toHaveBeenCalled()
  })

  it('handleReset resets store and local state', () => {
    const view = useNotificationView()
    view.selectedRowKeys.value = [1, 2]

    view.handleReset()

    expect(mockNotificationStore.resetQueryParams).toHaveBeenCalled()
    expect(view.selectedRowKeys.value).toEqual([])
    expect(view.dateRange.value).toBeNull()
    expect(mockNotificationStore.fetchNotifications).toHaveBeenCalled()
  })

  it('handleTableChange updates pagination and loads data', () => {
    const view = useNotificationView()
    view.handleTableChange({ current: 2, pageSize: 50 })
    expect(mockNotificationStore.setPagination).toHaveBeenCalledWith(2, 50)
    expect(mockNotificationStore.fetchNotifications).toHaveBeenCalled()
  })

  it('handleMarkAsRead calls store and shows success message', async () => {
    const view = useNotificationView()
    mockNotificationStore.markAsRead.mockResolvedValue({ success: true })

    const notification = {
      id: 1,
      type: 'SYSTEM',
      priority: 'NORMAL',
      title: 'Test',
      content: 'Content',
      isRead: false,
      createdAt: '2024-01-01T00:00:00Z'
    } as any

    await view.handleMarkAsRead(notification)

    expect(mockNotificationStore.markAsRead).toHaveBeenCalledWith(1)
    expect(message.success).toHaveBeenCalledWith('已标记为已读')
  })

  it('handleMarkAsRead shows error on failure', async () => {
    const view = useNotificationView()
    mockNotificationStore.markAsRead.mockResolvedValue({ success: false, error: '失败' })

    await view.handleMarkAsRead({ id: 2 } as any)

    expect(message.error).toHaveBeenCalledWith('失败')
  })

  it('handleMarkAllAsRead calls store and shows success message', async () => {
    const view = useNotificationView()
    mockNotificationStore.markAllAsRead.mockResolvedValue({ success: true })

    await view.handleMarkAllAsRead()

    expect(mockNotificationStore.markAllAsRead).toHaveBeenCalled()
    expect(message.success).toHaveBeenCalledWith('已全部标记为已读')
  })

  it('handleMarkAllAsRead shows error on failure', async () => {
    const view = useNotificationView()
    mockNotificationStore.markAllAsRead.mockResolvedValue({ success: false, error: '全部已读失败' })

    await view.handleMarkAllAsRead()

    expect(message.error).toHaveBeenCalledWith('全部已读失败')
  })

  it('handleDelete calls store deleteNotification', async () => {
    const view = useNotificationView()
    mockNotificationStore.deleteNotification.mockResolvedValue({ success: true })

    await view.handleDelete(1)

    expect(mockNotificationStore.deleteNotification).toHaveBeenCalledWith(1)
    expect(message.success).toHaveBeenCalledWith('删除成功')
  })

  it('handleDelete shows error on failure', async () => {
    const view = useNotificationView()
    mockNotificationStore.deleteNotification.mockResolvedValue({ success: false, error: '删除失败' })

    await view.handleDelete(2)

    expect(message.error).toHaveBeenCalledWith('删除失败')
  })

  it('handleBatchDelete calls store and clears selection on success', async () => {
    const view = useNotificationView()
    view.selectedRowKeys.value = [1, 2, 3]
    mockNotificationStore.batchDeleteNotifications.mockResolvedValue({ success: true })

    await view.handleBatchDelete()

    expect(mockNotificationStore.batchDeleteNotifications).toHaveBeenCalledWith([1, 2, 3])
    expect(view.selectedRowKeys.value).toEqual([])
    expect(message.success).toHaveBeenCalledWith('删除成功')
    expect(mockNotificationStore.fetchUnreadCount).toHaveBeenCalled()
  })

  it('handleBatchDelete does nothing when no rows selected', async () => {
    const view = useNotificationView()
    view.selectedRowKeys.value = []

    await view.handleBatchDelete()

    expect(mockNotificationStore.batchDeleteNotifications).not.toHaveBeenCalled()
  })

  it('handleClearRead calls store and shows success message', async () => {
    const view = useNotificationView()
    mockNotificationStore.clearReadNotifications.mockResolvedValue({ success: true })

    await view.handleClearRead()

    expect(mockNotificationStore.clearReadNotifications).toHaveBeenCalled()
    expect(message.success).toHaveBeenCalledWith('已清空已读通知')
  })

  it('handleClearRead shows error on failure', async () => {
    const view = useNotificationView()
    mockNotificationStore.clearReadNotifications.mockResolvedValue({ success: false, error: '清空失败' })

    await view.handleClearRead()

    expect(message.error).toHaveBeenCalledWith('清空失败')
  })

  it('selectedRowKeys local state works', () => {
    const view = useNotificationView()
    expect(view.selectedRowKeys.value).toEqual([])

    view.rowSelection.value.onChange!([5, 6] as any)
    expect(view.selectedRowKeys.value).toEqual([5, 6])
  })

  it('getTypeName returns correct display names', () => {
    const view = useNotificationView()
    expect(view.getTypeName('SYSTEM')).toBe('系统通知')
    expect(view.getTypeName('TASK')).toBe('任务通知')
    expect(view.getTypeName('DOCUMENT')).toBe('文档通知')
    expect(view.getTypeName('CHANGE')).toBe('变更通知')
    expect(view.getTypeName('TEST')).toBe('测试通知')
    expect(view.getTypeName('COMMENT')).toBe('评论通知')
    expect(view.getTypeName('MENTION')).toBe('@提及')
    expect(view.getTypeName('APPROVAL')).toBe('审批通知')
    expect(view.getTypeName('UNKNOWN')).toBe('UNKNOWN')
  })

  it('getTypeColor returns correct colors', () => {
    const view = useNotificationView()
    expect(view.getTypeColor('SYSTEM')).toBe('blue')
    expect(view.getTypeColor('TASK')).toBe('green')
    expect(view.getTypeColor('DOCUMENT')).toBe('purple')
    expect(view.getTypeColor('CHANGE')).toBe('orange')
    expect(view.getTypeColor('TEST')).toBe('cyan')
    expect(view.getTypeColor('COMMENT')).toBe('magenta')
    expect(view.getTypeColor('MENTION')).toBe('gold')
    expect(view.getTypeColor('APPROVAL')).toBe('geekblue')
    expect(view.getTypeColor('UNKNOWN')).toBe('default')
  })

  it('formatDate formats ISO date string correctly', () => {
    const view = useNotificationView()
    const result = view.formatDate('2024-03-15T08:30:00Z')
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)
  })
})
