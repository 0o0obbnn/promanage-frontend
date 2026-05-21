/**
 * View controller for notification/index.vue
 * Consolidates notification list UI state, filters, table config, and event handlers.
 */
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { message } from 'ant-design-vue'
import type { TableColumnsType, TableProps } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/modules/notification'
import type { Notification, NotificationType, NotificationQueryParams } from '@/types/notification'
import {
  getNotificationTypeName as getTypeName,
  getNotificationTypeColor as getTypeColor,
  formatDateTime as formatDate
} from '@/utils/display'

export function useNotificationView() {
  const notificationStore = useNotificationStore()
  const router = useRouter()

  const {
    notifications,
    loading,
    pagination: storePagination,
    unreadCount,
    queryParams
  } = storeToRefs(notificationStore)

  // Local UI state
  const selectedRowKeys = ref<number[]>([])
  const dateRange = ref<[Dayjs, Dayjs] | null>(null)

  // Pagination config for a-table
  const pagination = computed(() => ({
    current: queryParams.value.page,
    pageSize: queryParams.value.pageSize,
    total: storePagination.value.total,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 条`
  }))

  // Row selection config
  const rowSelection = computed(() => ({
    selectedRowKeys: selectedRowKeys.value,
    onChange: (keys: number[]) => {
      selectedRowKeys.value = keys as number[]
    }
  }))

  // Table columns
  const columns: TableColumnsType = [
    {
      title: '标题',
      key: 'title',
      dataIndex: 'title',
      width: 300
    },
    {
      title: '内容',
      key: 'content',
      dataIndex: 'content',
      ellipsis: true
    },
    {
      title: '类型',
      key: 'type',
      dataIndex: 'type',
      width: 100
    },
    {
      title: '状态',
      key: 'isRead',
      dataIndex: 'isRead',
      width: 80
    },
    {
      title: '时间',
      key: 'createdAt',
      dataIndex: 'createdAt',
      width: 180
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right'
    }
  ]

  // Data loading
  const loadData = async () => {
    const res = await notificationStore.fetchNotifications()
    if (!res.success) {
      message.error(res.error)
    }
  }

  const loadUnreadCount = async () => {
    const res = await notificationStore.fetchUnreadCount()
    if (!res.success) {
      console.error(res.error)
    }
  }

  // Event handlers
  const handleTableChange: TableProps['onChange'] = (pag) => {
    notificationStore.setPagination(pag.current || 1, pag.pageSize || 20)
    loadData()
  }

  const handleDateChange = (dates: [Dayjs, Dayjs] | null) => {
    if (dates) {
      notificationStore.setQueryParams({
        startDate: dates[0].format('YYYY-MM-DD'),
        endDate: dates[1].format('YYYY-MM-DD')
      })
    } else {
      notificationStore.setQueryParams({
        startDate: undefined,
        endDate: undefined
      })
    }
  }

  const handleSearch = () => {
    notificationStore.setPagination(1, queryParams.value.pageSize || 20)
    loadData()
  }

  const handleReset = () => {
    notificationStore.resetQueryParams()
    dateRange.value = null
    selectedRowKeys.value = []
    loadData()
  }

  const handleMarkAsRead = async (notification: Notification) => {
    const res = await notificationStore.markAsRead(notification.id)
    if (res.success) {
      message.success('已标记为已读')
    } else {
      message.error(res.error)
    }
  }

  const handleMarkAllAsRead = async () => {
    const res = await notificationStore.markAllAsRead()
    if (res.success) {
      message.success('已全部标记为已读')
    } else {
      message.error(res.error)
    }
  }

  const handleView = (notification: Notification) => {
    if (!notification.isRead) {
      void handleMarkAsRead(notification)
    }

    if (notification.link) {
      router.push(notification.link)
    } else if (notification.relatedId && notification.relatedType) {
      const routeMap: Record<string, string> = {
        TASK: `/tasks/${notification.relatedId}`,
        DOCUMENT: `/documents/${notification.relatedId}`,
        CHANGE: `/changes/${notification.relatedId}`,
        TEST: `/tests/${notification.relatedId}`
      }
      const route = routeMap[notification.relatedType]
      if (route) {
        router.push(route)
      }
    }
  }

  const handleDelete = async (id: number) => {
    const res = await notificationStore.deleteNotification(id)
    if (res.success) {
      message.success('删除成功')
    } else {
      message.error(res.error)
    }
  }

  const handleBatchDelete = async () => {
    if (selectedRowKeys.value.length === 0) return
    const res = await notificationStore.batchDeleteNotifications(selectedRowKeys.value)
    if (res.success) {
      selectedRowKeys.value = []
      message.success('删除成功')
      void loadUnreadCount()
    } else {
      message.error(res.error)
    }
  }

  const handleClearRead = async () => {
    const res = await notificationStore.clearReadNotifications()
    if (res.success) {
      message.success('已清空已读通知')
    } else {
      message.error(res.error)
    }
  }

  onMounted(() => {
    void loadData()
    void loadUnreadCount()
  })

  return {
    // Store refs
    notifications,
    loading,
    pagination,
    unreadCount,
    queryParams,
    // Local state
    selectedRowKeys,
    dateRange,
    rowSelection,
    columns,
    // Utilities
    getTypeName,
    getTypeColor,
    formatDate,
    // Actions
    handleTableChange,
    handleDateChange,
    handleSearch,
    handleReset,
    handleMarkAsRead,
    handleMarkAllAsRead,
    handleView,
    handleDelete,
    handleBatchDelete,
    handleClearRead
  }
}
