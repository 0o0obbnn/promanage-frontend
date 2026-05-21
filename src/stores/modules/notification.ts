/**
 * 通知状态管理
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { notification as notificationMsg } from '@/services/notificationService'
import { WebSocketClient, WebSocketMessageType, createWebSocketClient } from '@/utils/websocket-client'
import type { WebSocketMessage } from '@/types/websocket'
import { notificationApi } from '@/api/modules/notification'
import { NotificationType, NotificationPriority, type Notification, type NotificationQueryParams, type NotificationSettings, type NotificationRule } from '@/types/notification'
import type { TaskUpdateContent, DocumentUpdateContent, ChangeUpdateContent, CommentContent, MentionContent } from '@/types/websocket'
import { useCrudStore } from '@/composables/useCrudStore'
import { ok, err, type Result } from '@/types/result'
import { telemetry, EventName } from '@/services/telemetry'

/**
 * 通知Store
 */
export const useNotificationStore = defineStore('notification', () => {
  /**
   * CRUD 状态
   */
  const crud = useCrudStore<Notification, NotificationQueryParams>({
    page: 1,
    pageSize: 20,
    type: undefined,
    isRead: undefined,
    startDate: undefined,
    endDate: undefined
  })

  /**
   * 状态
   */
  const wsClient = ref<WebSocketClient | null>(null)
  const unreadCount = ref(0)
  const isConnected = ref(false)
  const audioEnabled = ref(true)
  const desktopNotificationEnabled = ref(false)
  const rules = ref<NotificationRule[]>([])

  /**
   * 计算属性
   */
  const hasUnread = computed(() => unreadCount.value > 0)

  /**
   * 连接WebSocket
   */
  const connectWebSocket = (token: string) => {
    if (wsClient.value?.isConnected()) {
      console.log('WebSocket已连接')
      return
    }

    // 获取WebSocket URL
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/ws'
    const fullUrl = `${wsUrl}/notifications`

    // 创建WebSocket客户端
    wsClient.value = createWebSocketClient({
      url: fullUrl,
      token,
      reconnectInterval: 5000,
      maxReconnectAttempts: 10,
      heartbeatInterval: 30000,
      onConnect: () => {
        isConnected.value = true
      },
      onDisconnect: () => {
        isConnected.value = false
      }
    })

    // 注册消息处理器
    wsClient.value.on(WebSocketMessageType.NOTIFICATION, handleNotificationMessage)
    wsClient.value.on(WebSocketMessageType.TASK_UPDATE, handleTaskUpdateMessage)
    wsClient.value.on(WebSocketMessageType.DOCUMENT_UPDATE, handleDocumentUpdateMessage)
    wsClient.value.on(WebSocketMessageType.CHANGE_UPDATE, handleChangeUpdateMessage)
    wsClient.value.on(WebSocketMessageType.COMMENT, handleCommentMessage)
    wsClient.value.on(WebSocketMessageType.MENTION, handleMentionMessage)

    // 连接
    wsClient.value.connect()
    // 移除 isConnected.value = true 的乐观更新，改为在 onConnect 回调中设置
  }

  /**
   * 断开WebSocket
   */
  const disconnectWebSocket = () => {
    if (wsClient.value) {
      wsClient.value.disconnect()
      wsClient.value = null
      isConnected.value = false
    }
  }

  /**
   * 处理通知消息
   */
  const handleNotificationMessage = (msg: WebSocketMessage<Notification>) => {
    const notification: Notification = msg.data
    addNotification(notification)
  }

  /**
   * 处理任务更新消息
   */
  const handleTaskUpdateMessage = (msg: WebSocketMessage<TaskUpdateContent>) => {
    console.log('任务更新:', msg.data)
    // 可以触发任务列表刷新等操作
  }

  /**
   * 处理文档更新消息
   */
  const handleDocumentUpdateMessage = (msg: WebSocketMessage<DocumentUpdateContent>) => {
    console.log('文档更新:', msg.data)
    // 可以触发文档列表刷新等操作
  }

  /**
   * 处理变更更新消息
   */
  const handleChangeUpdateMessage = (msg: WebSocketMessage<ChangeUpdateContent>) => {
    console.log('变更更新:', msg.data)
    // 可以触发变更列表刷新等操作
  }

  /**
   * 处理评论消息
   */
  const handleCommentMessage = (msg: WebSocketMessage<CommentContent>) => {
    // Convert comment to notification format
    const notification: Notification = {
      id: msg.data.commentId,
      type: NotificationType.COMMENT,
      priority: NotificationPriority.NORMAL,
      title: '新评论',
      content: msg.data.content,
      isRead: false,
      relatedId: msg.data.entityId,
      relatedType: msg.data.entityType,
      sender: msg.data.author,
      createdAt: msg.data.timestamp
    }
    addNotification(notification)
  }

  /**
   * 处理@提及消息
   */
  const handleMentionMessage = (msg: WebSocketMessage<MentionContent>) => {
    // Convert mention to notification format
    const notification: Notification = {
      id: msg.data.mentionId,
      type: NotificationType.MENTION,
      priority: NotificationPriority.HIGH,
      title: '有人@了你',
      content: msg.data.context,
      isRead: false,
      relatedId: msg.data.entityId,
      relatedType: msg.data.entityType,
      sender: msg.data.mentionedBy,
      createdAt: msg.data.timestamp
    }
    addNotification(notification)
  }

  /**
   * 添加通知
   */
  const addNotification = (notification: Notification) => {
    // 添加到列表开头
    crud.list.value.unshift(notification)
    if (crud.pagination.value) {
      crud.pagination.value.total++
    }

    // 更新未读数
    if (!notification.isRead) {
      unreadCount.value++
    }

    // 显示桌面通知
    if (desktopNotificationEnabled.value) {
      showDesktopNotification(notification)
    }

    // 播放音效
    if (audioEnabled.value) {
      playNotificationSound()
    }

    // 显示消息提示
    notificationMsg.info(notification.title, 3)
  }

  /**
   * 显示桌面通知
   */
  const showDesktopNotification = (notification: Notification) => {
    const NotificationCtor = window.Notification
    if (typeof NotificationCtor === 'function' && NotificationCtor.permission === 'granted') {
      const n = new NotificationCtor(notification.title, {
        body: notification.content,
        icon: '/logo.svg',
        tag: `notification-${notification.id}`,
        requireInteraction: notification.priority === 'URGENT'
      })

      // 点击通知时聚焦窗口
      n.onclick = () => {
        window.focus()
        n.close()
      }
    }
  }

  /**
   * 播放通知音效
   */
  const playNotificationSound = () => {
    try {
      const audio = new window.Audio('/sounds/notification.mp3')
      audio.volume = 0.5
      audio.play().catch(error => {
        console.warn('播放音效失败:', error)
      })
    } catch (error) {
      console.warn('播放音效失败:', error)
    }
  }

  /**
   * 请求桌面通知权限
   */
  const requestNotificationPermission = async () => {
    const NotificationApi = window.Notification
    if (NotificationApi?.requestPermission) {
      const permission = await NotificationApi.requestPermission()
      desktopNotificationEnabled.value = permission === 'granted'
      return permission === 'granted'
    }
    return false
  }

  /**
   * 获取通知列表
   */
  const fetchNotifications = async (params?: Partial<NotificationQueryParams>) => {
    const res = await crud.fetchList(notificationApi.getNotifications, params, '获取通知列表失败')
    if (res.success) {
      void fetchUnreadCount()
    }
    return res
  }

  /**
   * 获取未读数量
   */
  const fetchUnreadCount = async (): Promise<Result<number, string>> => {
    try {
      const res = await notificationApi.getUnreadCount()
      unreadCount.value = res.total
      return ok(res.total)
    } catch (error) {
      const msg = '获取未读数量失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 标记为已读
   */
  const markAsRead = async (id: number): Promise<Result<void, string>> => {
    try {
      await notificationApi.markAsRead(id)
      const index = crud.list.value.findIndex(n => n.id === id)
      const notification = crud.list.value[index]
      if (index !== -1 && notification && !notification.isRead) {
        crud.list.value = crud.list.value.map((n, i) =>
          i === index ? { ...n, isRead: true } : n
        )
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
      if (notification) {
        telemetry.track(EventName.NOTIFICATION_CLICKED, { notificationType: notification.type })
      }
      return ok(undefined)
    } catch (error) {
      const msg = '标记已读失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 全部已读
   */
  const markAllAsRead = async (): Promise<Result<void, string>> => {
    try {
      await notificationApi.markAllAsRead()
      crud.list.value = crud.list.value.map(n => ({ ...n, isRead: true }))
      unreadCount.value = 0
      return ok(undefined)
    } catch (error) {
      const msg = '全部已读失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 删除通知
   */
  const deleteNotification = async (id: number): Promise<Result<void, string>> => {
    try {
      await notificationApi.deleteNotification(id)
      const index = crud.list.value.findIndex(n => n.id === id)
      if (index > -1) {
        const notification = crud.list.value[index]
        if (notification && !notification.isRead) {
          unreadCount.value = Math.max(0, unreadCount.value - 1)
        }
        crud.list.value.splice(index, 1)
        if (crud.pagination.value) {
          crud.pagination.value.total--
        }
      }
      return ok(undefined)
    } catch (error) {
      const msg = '删除通知失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 批量删除通知
   */
  const batchDeleteNotifications = async (ids: number[]): Promise<Result<void, string>> => {
    try {
      await notificationApi.batchDeleteNotifications(ids)
      const removed = crud.list.value.filter(n => ids.includes(n.id))
      const unreadRemoved = removed.filter(n => !n.isRead).length
      crud.list.value = crud.list.value.filter(n => !ids.includes(n.id))
      unreadCount.value = Math.max(0, unreadCount.value - unreadRemoved)
      if (crud.pagination.value) {
        crud.pagination.value.total -= ids.length
      }
      return ok(undefined)
    } catch (error) {
      const msg = '批量删除失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 清空已读通知
   */
  const clearReadNotifications = async (): Promise<Result<void, string>> => {
    try {
      await notificationApi.clearReadNotifications()
      crud.list.value = crud.list.value.filter(n => !n.isRead)
      if (crud.pagination.value) {
        crud.pagination.value.total = crud.list.value.length
      }
      return ok(undefined)
    } catch (error) {
      const msg = '清空已读通知失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 切换音效
   */
  const toggleAudio = () => {
    audioEnabled.value = !audioEnabled.value
    localStorage.setItem('notification-audio-enabled', String(audioEnabled.value))
  }

  /**
   * 切换桌面通知
   */
  const toggleDesktopNotification = async () => {
    if (!desktopNotificationEnabled.value) {
      const granted = await requestNotificationPermission()
      if (!granted) {
        notificationMsg.warning('桌面通知权限被拒绝')
      }
    } else {
      desktopNotificationEnabled.value = false
    }
  }

  /**
   * 初始化
   */
  const init = () => {
    // 从localStorage读取设置
    const audioSetting = localStorage.getItem('notification-audio-enabled')
    if (audioSetting !== null) {
      audioEnabled.value = audioSetting === 'true'
    }

    // 检查桌面通知权限
    if ('Notification' in window && window.Notification) {
      desktopNotificationEnabled.value = window.Notification.permission === 'granted'
    }
  }

  /**
   * 获取通知设置
   */
  const fetchPreferences = async (): Promise<Result<NotificationSettings, string>> => {
    try {
      const res = await notificationApi.getNotificationSettings()
      return ok(res)
    } catch (error) {
      const msg = '获取通知设置失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 更新通知设置
   */
  const updatePreferences = async (settings: Partial<NotificationSettings>): Promise<Result<NotificationSettings, string>> => {
    try {
      const res = await notificationApi.updateNotificationSettings(settings)
      return ok(res)
    } catch (error) {
      const msg = '更新通知设置失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 获取通知规则
   */
  const fetchRules = async (): Promise<Result<NotificationRule[], string>> => {
    try {
      const res = await notificationApi.getNotificationRules()
      rules.value = res
      return ok(res)
    } catch (error) {
      const msg = '获取通知规则失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 创建通知规则
   */
  const createRule = async (rule: Omit<NotificationRule, 'id'>): Promise<Result<NotificationRule, string>> => {
    try {
      const res = await notificationApi.createNotificationRule(rule)
      rules.value.push(res)
      return ok(res)
    } catch (error) {
      const msg = '创建通知规则失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 更新通知规则
   */
  const updateRule = async (id: string, rule: Partial<NotificationRule>): Promise<Result<NotificationRule, string>> => {
    try {
      const res = await notificationApi.updateNotificationRule(id, rule)
      const idx = rules.value.findIndex(r => r.id === id)
      if (idx > -1) {
        rules.value[idx] = res
      }
      return ok(res)
    } catch (error) {
      const msg = '更新通知规则失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  /**
   * 删除通知规则
   */
  const deleteRule = async (id: string): Promise<Result<void, string>> => {
    try {
      await notificationApi.deleteNotificationRule(id)
      rules.value = rules.value.filter(r => r.id !== id)
      return ok(undefined)
    } catch (error) {
      const msg = '删除通知规则失败'
      console.error(msg, error)
      return err(msg)
    }
  }

  // 初始化
  init()

  return {
    // 状态
    wsClient,
    notifications: crud.list,
    unreadCount,
    isConnected,
    audioEnabled,
    desktopNotificationEnabled,
    hasUnread,
    loading: crud.loading,
    pagination: crud.pagination,
    queryParams: crud.queryParams,

    // 方法
    connectWebSocket,
    disconnectWebSocket,
    addNotification,
    showDesktopNotification,
    playNotificationSound,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    batchDeleteNotifications,
    clearReadNotifications,
    setQueryParams: crud.setQueryParams,
    resetQueryParams: () => crud.resetQueryParams({
      page: 1,
      pageSize: 20,
      type: undefined,
      isRead: undefined,
      startDate: undefined,
      endDate: undefined
    }),
    setPagination: crud.setPagination,
    toggleAudio,
    toggleDesktopNotification,
    requestNotificationPermission,
    fetchPreferences,
    updatePreferences,
    rules,
    fetchRules,
    createRule,
    updateRule,
    deleteRule
  }
})
