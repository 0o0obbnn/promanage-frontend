<template>
  <div class="notification-page">
    <!-- Header -->
    <div class="notification-page__header">
      <div class="notification-page__title">
        <h1>通知中心</h1>
        <p>查看并管理您的系统通知与工作流提醒</p>
      </div>
      <div class="notification-page__actions">
        <a-button
          data-testid="mark-all-read"
          type="primary"
          ghost
          :loading="markingAll"
          @click="handleMarkAllAsRead"
        >
          <CheckOutlined />
          全部标记已读
        </a-button>
        <a-button
          type="default"
          danger
          ghost
          :loading="clearing"
          @click="handleClearRead"
        >
          <DeleteOutlined />
          清空已读
        </a-button>
        <a-button type="default" @click="goToSettings">
          <SettingOutlined />
          设置
        </a-button>
      </div>
    </div>

    <!-- Filters -->
    <div class="notification-page__filters">
      <div class="filter-group">
        <a-select
          v-model:value="filterType"
          placeholder="通知类型"
          allow-clear
          style="width: 160px"
          @change="handleFilterChange"
        >
          <a-select-option value="SYSTEM">系统通知</a-select-option>
          <a-select-option value="TASK">任务通知</a-select-option>
          <a-select-option value="DOCUMENT">文档通知</a-select-option>
          <a-select-option value="CHANGE">变更通知</a-select-option>
          <a-select-option value="TEST">测试通知</a-select-option>
          <a-select-option value="COMMENT">评论通知</a-select-option>
          <a-select-option value="MENTION">@提及通知</a-select-option>
          <a-select-option value="APPROVAL">审批通知</a-select-option>
        </a-select>

        <a-select
          v-model:value="filterStatus"
          placeholder="阅读状态"
          allow-clear
          style="width: 140px"
          @change="handleFilterChange"
        >
          <a-select-option :value="false">未读</a-select-option>
          <a-select-option :value="true">已读</a-select-option>
        </a-select>
      </div>
    </div>

    <!-- Content List -->
    <div v-if="loading" class="notification-page__loading">
      <a-spin size="large" tip="加载中..." />
    </div>

    <div v-else-if="notifications.length === 0" class="notification-page__empty">
      <a-empty data-testid="empty-state" description="暂无通知" />
    </div>

    <div v-else class="notification-page__list">
      <div
        v-for="item in notifications"
        :key="item.id"
        class="notification-card"
        :class="{ 'notification-card--unread': !item.isRead }"
        @click="handleCardClick(item)"
      >
        <div class="notification-card__left">
          <div class="notification-card__icon" :class="`notification-card__icon--${item.type.toLowerCase()}`">
            <component :is="getIconComponent(item.type)" />
          </div>
        </div>

        <div class="notification-card__body">
          <div class="notification-card__header-row">
            <h3 class="notification-card__item-title">
              {{ item.title }}
              <span v-if="!item.isRead" class="unread-badge-dot" />
            </h3>
            <div class="notification-card__meta">
              <a-tag :color="getPriorityColor(item.priority)" class="priority-tag">
                {{ getPriorityLabel(item.priority) }}
              </a-tag>
              <a-tag class="type-tag">{{ getTypeLabel(item.type) }}</a-tag>
              <span class="time-text">{{ formatTime(item.createdAt) }}</span>
            </div>
          </div>
          <p class="notification-card__content">{{ item.content }}</p>
          <div v-if="item.sender" class="notification-card__sender">
            <span class="sender-label">发送人：</span>
            <span class="sender-name">{{ item.sender.name }}</span>
          </div>
        </div>

        <div class="notification-card__actions" @click.stop>
          <a-tooltip v-if="!item.isRead" title="标记已读">
            <a-button
              type="text"
              shape="circle"
              size="small"
              @click="handleMarkAsRead(item.id)"
            >
              <CheckOutlined />
            </a-button>
          </a-tooltip>
          <a-tooltip title="删除">
            <a-button
              type="text"
              danger
              shape="circle"
              size="small"
              @click="handleDelete(item.id)"
            >
              <DeleteOutlined />
            </a-button>
          </a-tooltip>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="notifications.length > 0" class="notification-page__pagination">
      <a-pagination
        v-model:current="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :show-size-changer="true"
        :page-size-options="['10', '20', '50']"
        :show-total="(total: number) => `共 ${total} 条`"
        @change="handlePageChange"
        @show-size-change="handlePageSizeChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { message } from 'ant-design-vue'
import {
  CheckOutlined,
  DeleteOutlined,
  SettingOutlined,
  BellOutlined,
  CheckSquareOutlined,
  FileTextOutlined,
  SyncOutlined,
  ExperimentOutlined,
  MessageOutlined,
  UserOutlined,
  AuditOutlined
} from '@ant-design/icons-vue'
import { useNotificationStore } from '@/stores/modules/notification'
import type { Notification, NotificationType, NotificationPriority } from '@/types/notification'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'

const router = useRouter()
const store = useNotificationStore()

const {
  notifications,
  loading,
  pagination,
  queryParams
} = storeToRefs(store)

const filterType = ref<NotificationType | undefined>(undefined)
const filterStatus = ref<boolean | undefined>(undefined)
const markingAll = ref(false)
const clearing = ref(false)

// Set initial query parameters
onMounted(() => {
  store.resetQueryParams()
  loadData()
})

const loadData = () => {
  store.fetchNotifications()
}

const handleFilterChange = () => {
  store.setQueryParams({
    type: filterType.value,
    isRead: filterStatus.value,
    page: 1 // reset to first page on filter change
  })
  loadData()
}

const handlePageChange = (page: number) => {
  store.setQueryParams({ page })
  loadData()
}

const handlePageSizeChange = (_current: number, size: number) => {
  store.setQueryParams({ pageSize: size, page: 1 })
  loadData()
}

const handleMarkAsRead = async (id: number) => {
  const res = await store.markAsRead(id)
  if (res.success) {
    message.success('已标记为已读')
  } else {
    message.error(res.error || '操作失败')
  }
}

const handleMarkAllAsRead = async () => {
  markingAll.value = true
  try {
    const res = await store.markAllAsRead()
    if (res.success) {
      message.success('已全部标记为已读')
    } else {
      message.error(res.error || '操作失败')
    }
  } finally {
    markingAll.value = false
  }
}

const handleDelete = async (id: number) => {
  const res = await store.deleteNotification(id)
  if (res.success) {
    message.success('删除成功')
  } else {
    message.error(res.error || '删除失败')
  }
}

const handleClearRead = async () => {
  clearing.value = true
  try {
    const res = await store.clearReadNotifications()
    if (res.success) {
      message.success('已清空所有已读通知')
    } else {
      message.error(res.error || '操作失败')
    }
  } finally {
    clearing.value = false
  }
}

const handleCardClick = async (item: Notification) => {
  if (!item.isRead) {
    await store.markAsRead(item.id)
  }
  if (item.link) {
    router.push(item.link)
  }
}

const goToSettings = () => {
  router.push('/notifications/settings')
}

// Icon mappings
const getIconComponent = (type: NotificationType) => {
  switch (type) {
    case 'SYSTEM':
      return BellOutlined
    case 'TASK':
      return CheckSquareOutlined
    case 'DOCUMENT':
      return FileTextOutlined
    case 'CHANGE':
      return SyncOutlined
    case 'TEST':
      return ExperimentOutlined
    case 'COMMENT':
      return MessageOutlined
    case 'MENTION':
      return UserOutlined
    case 'APPROVAL':
      return AuditOutlined
    default:
      return BellOutlined
  }
}

// Labels and colors
const getPriorityColor = (priority: NotificationPriority) => {
  switch (priority) {
    case 'URGENT':
      return 'red'
    case 'HIGH':
      return 'orange'
    case 'NORMAL':
      return 'blue'
    case 'LOW':
      return 'gray'
    default:
      return 'blue'
  }
}

const getPriorityLabel = (priority: NotificationPriority) => {
  switch (priority) {
    case 'URGENT':
      return '紧急'
    case 'HIGH':
      return '高'
    case 'NORMAL':
      return '普通'
    case 'LOW':
      return '低'
    default:
      return '普通'
  }
}

const getTypeLabel = (type: NotificationType) => {
  switch (type) {
    case 'SYSTEM':
      return '系统'
    case 'TASK':
      return '任务'
    case 'DOCUMENT':
      return '文档'
    case 'CHANGE':
      return '变更'
    case 'TEST':
      return '测试'
    case 'COMMENT':
      return '评论'
    case 'MENTION':
      return '提及'
    case 'APPROVAL':
      return '审批'
    default:
      return '通知'
  }
}

const formatTime = (timeStr: string) => {
  try {
    const date = parseISO(timeStr)
    return formatDistanceToNow(date, { addSuffix: true, locale: zhCN })
  } catch (e) {
    return timeStr
  }
}
</script>

<style lang="scss" scoped>
.notification-page {
  padding: var(--space-6);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-5);

    h1 {
      margin: 0;
      font-size: var(--font-size-2xl);
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      font-family: var(--font-display);
      letter-spacing: -0.02em;
    }

    p {
      margin: 4px 0 0;
      color: var(--text-tertiary);
      font-size: var(--font-size-sm);
    }
  }

  &__actions {
    display: flex;
    gap: var(--space-3);
  }

  &__filters {
    margin-bottom: var(--space-5);

    .filter-group {
      display: flex;
      gap: var(--space-4);
    }
  }

  &__loading,
  &__empty {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
    background: var(--surface);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-lg);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin-bottom: var(--space-5);
  }

  &__pagination {
    display: flex;
    justify-content: flex-end;
  }
}

.notification-card {
  display: flex;
  position: relative;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    width: 3px;
    background: transparent;
    transition: background-color 0.2s ease;
  }

  &:hover {
    border-color: var(--outline-variant);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
    background: rgba(255, 255, 255, 0.02);

    .notification-card__actions {
      opacity: 1;
    }
  }

  &--unread {
    background: rgba(129, 140, 248, 0.03);

    &::before {
      background: var(--accent-primary);
    }

    .notification-card__item-title {
      font-weight: var(--font-weight-semibold);
    }
  }

  &__left {
    margin-right: var(--space-4);
    display: flex;
    align-items: flex-start;
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-md);
    background: var(--surface-container);
    color: var(--text-secondary);
    font-size: 18px;

    &--system { color: #3b82f6; background: rgba(59, 130, 246, 0.1); }
    &--task { color: #10b981; background: rgba(16, 185, 129, 0.1); }
    &--document { color: #f59e0b; background: rgba(245, 158, 11, 0.1); }
    &--change { color: #8b5cf6; background: rgba(139, 92, 246, 0.1); }
    &--test { color: #ec4899; background: rgba(236, 72, 153, 0.1); }
    &--comment { color: #14b8a6; background: rgba(20, 184, 166, 0.1); }
    &--mention { color: #6366f1; background: rgba(99, 102, 241, 0.1); }
    &--approval { color: #ef4444; background: rgba(239, 68, 68, 0.1); }
  }

  &__body {
    flex: 1;
    min-width: 0;
  }

  &__header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
    flex-wrap: wrap;
    gap: 8px;
  }

  &__item-title {
    margin: 0;
    font-size: var(--font-size-base);
    color: var(--text-primary);
    font-weight: var(--font-weight-medium);
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .unread-badge-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-primary);
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: var(--font-size-xs);
  }

  .priority-tag,
  .type-tag {
    font-size: 10px;
    line-height: 1.5;
    padding: 0 6px;
    border-radius: 20px;
  }

  .time-text {
    color: var(--text-muted);
  }

  &__content {
    margin: 0 0 6px;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    line-height: 1.5;
  }

  &__sender {
    font-size: var(--font-size-xs);
    color: var(--text-muted);

    .sender-name {
      color: var(--text-secondary);
      font-weight: var(--font-weight-medium);
    }
  }

  &__actions {
    display: flex;
    gap: 4px;
    align-self: center;
    opacity: 0;
    transition: opacity 0.2s ease;
    margin-left: var(--space-4);
  }
}
</style>
