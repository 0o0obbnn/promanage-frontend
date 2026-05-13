<template>
  <div class="change-page">
    <!-- Header -->
    <div class="change-page__header">
      <div class="change-page__title">
        <h1>变更管理</h1>
        <p>追踪和管理所有变更请求</p>
      </div>
      <button class="change-page__create-btn" @click="showCreateModal = true">
        <PlusOutlined />
        新建变更
      </button>
    </div>

    <!-- Statistics -->
    <div class="change-page__stats">
      <a-row :gutter="[16, 16]">
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value">{{ stats?.total || 0 }}</span>
            <span class="stat-card__label">全部</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #fbbf24;">{{ stats?.pending || 0 }}</span>
            <span class="stat-card__label">待审批</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #818cf8;">{{ stats?.reviewing || 0 }}</span>
            <span class="stat-card__label">审核中</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #34d399;">{{ stats?.approved || 0 }}</span>
            <span class="stat-card__label">已批准</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #22d3ee;">{{ stats?.implementing || 0 }}</span>
            <span class="stat-card__label">实施中</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #94a3b8;">{{ stats?.completed || 0 }}</span>
            <span class="stat-card__label">已完成</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #f87171;">{{ stats?.rejected || 0 }}</span>
            <span class="stat-card__label">已拒绝</span>
          </div>
        </a-col>
      </a-row>
    </div>

    <!-- Filters -->
    <div class="change-page__filters">
      <div class="change-page__filter-group">
        <div class="change-page__search">
          <SearchOutlined />
          <input
            v-model="searchKeyword"
            placeholder="搜索变更标题或描述"
            @keyup.enter="handleSearch"
          />
        </div>
        <div class="change-page__filter-selects">
          <a-select v-model:value="filterStatus" placeholder="状态" allow-clear style="width: 120px" @change="handleFilterChange">
            <a-select-option value="DRAFT">草稿</a-select-option>
            <a-select-option value="PENDING">待审批</a-select-option>
            <a-select-option value="REVIEWING">审核中</a-select-option>
            <a-select-option value="APPROVED">已批准</a-select-option>
            <a-select-option value="REJECTED">已拒绝</a-select-option>
            <a-select-option value="IMPLEMENTING">实施中</a-select-option>
            <a-select-option value="COMPLETED">已完成</a-select-option>
          </a-select>
          <a-select v-model:value="filterType" placeholder="类型" allow-clear style="width: 120px" @change="handleFilterChange">
            <a-select-option value="FEATURE">功能</a-select-option>
            <a-select-option value="BUGFIX">修复</a-select-option>
            <a-select-option value="OPTIMIZATION">优化</a-select-option>
            <a-select-option value="REFACTOR">重构</a-select-option>
            <a-select-option value="CONFIG">配置</a-select-option>
          </a-select>
          <a-select v-model:value="filterPriority" placeholder="优先级" allow-clear style="width: 120px" @change="handleFilterChange">
            <a-select-option value="LOW">低</a-select-option>
            <a-select-option value="MEDIUM">中</a-select-option>
            <a-select-option value="HIGH">高</a-select-option>
            <a-select-option value="CRITICAL">紧急</a-select-option>
          </a-select>
        </div>
      </div>
    </div>

    <!-- Change List -->
    <div v-if="loading" class="change-page__loading">
      <a-spin size="large" tip="加载中..." />
    </div>

    <a-empty v-else-if="changes.length === 0" description="暂无变更请求" class="change-page__empty" />

    <div v-else class="change-page__list">
      <div
        v-for="change in changes"
        :key="change.id"
        class="change-card"
        @click="openDetail(change)"
      >
        <div class="change-card__header">
          <div class="change-card__title-row">
            <h3 class="change-card__title">{{ change.title }}</h3>
            <div class="change-card__badges">
              <span class="badge" :class="`badge--status-${change.status}`">
                <span class="badge__dot" />
                {{ statusText(change.status) }}
              </span>
              <span class="badge" :class="`badge--priority-${change.priority}`">
                {{ priorityText(change.priority) }}
              </span>
              <span class="badge badge--type">{{ typeText(change.type) }}</span>
            </div>
          </div>
          <p class="change-card__desc">{{ truncate(change.description, 120) }}</p>
        </div>

        <div class="change-card__meta">
          <div class="change-card__project">
            <FolderOutlined />
            <span>{{ change.projectName }}</span>
          </div>
          <div class="change-card__requester">
            <div class="requester-avatar">{{ change.requesterName.charAt(0) }}</div>
            <span>{{ change.requesterName }}</span>
          </div>
          <div class="change-card__date">
            <ClockCircleOutlined />
            <span>{{ formatDate(change.createdAt) }}</span>
          </div>
        </div>

        <div class="change-card__impact">
          <div class="impact-item">
            <span class="impact-label">影响模块</span>
            <div class="impact-tags">
              <span v-for="mod in change.impact.modules.slice(0, 3)" :key="mod" class="impact-tag">{{ mod }}</span>
              <span v-if="change.impact.modules.length > 3" class="impact-tag impact-tag--more">+{{ change.impact.modules.length - 3 }}</span>
            </div>
          </div>
          <div v-if="change.approvals.length > 0" class="impact-item">
            <span class="impact-label">审批进度</span>
            <div class="approval-track">
              <div
                v-for="(approval, idx) in change.approvals"
                :key="approval.id"
                class="approval-dot"
                :class="`approval-dot--${approval.status.toLowerCase()}`"
                :title="`${approval.approverName}: ${approval.status === 'PENDING' ? '待审批' : approval.status === 'APPROVED' ? '已批准' : '已拒绝'}`"
              />
            </div>
          </div>
        </div>

        <div class="change-card__actions">
          <button
            v-if="change.status === 'PENDING' || change.status === 'REVIEWING'"
            class="action-btn action-btn--primary"
            @click.stop="handleApprove(change)"
          >
            <CheckOutlined />
            审批
          </button>
          <button
            v-if="change.status === 'APPROVED'"
            class="action-btn action-btn--primary"
            @click.stop="handleImplement(change)"
          >
            <PlayCircleOutlined />
            开始实施
          </button>
          <button
            v-if="change.status === 'IMPLEMENTING'"
            class="action-btn action-btn--success"
            @click.stop="handleComplete(change)"
          >
            <CheckCircleOutlined />
            完成
          </button>
          <button class="action-btn action-btn--ghost" @click.stop="openDetail(change)">
            <EyeOutlined />
            详情
          </button>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="changes.length > 0" class="change-page__pagination">
      <a-pagination
        v-model:current="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :show-size-changer="true"
        :page-size-options="['12', '24', '48']"
        :show-total="(total: number) => `共 ${total} 条`"
        @change="handlePageChange"
        @show-size-change="handlePageSizeChange"
      />
    </div>

    <!-- Detail Modal -->
    <a-modal
      v-model:open="detailVisible"
      :title="selectedChange?.title"
      width="720px"
      :footer="null"
      class="change-detail-modal"
    >
      <div v-if="selectedChange" class="change-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-item__label">状态</span>
              <span class="badge" :class="`badge--status-${selectedChange.status}`">
                <span class="badge__dot" />
                {{ statusText(selectedChange.status) }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">类型</span>
              <span class="badge badge--type">{{ typeText(selectedChange.type) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">优先级</span>
              <span class="badge" :class="`badge--priority-${selectedChange.priority}`">{{ priorityText(selectedChange.priority) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">申请人</span>
              <span>{{ selectedChange.requesterName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">项目</span>
              <span>{{ selectedChange.projectName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">创建时间</span>
              <span>{{ formatDate(selectedChange.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>变更描述</h4>
          <p class="detail-desc">{{ selectedChange.description }}</p>
        </div>

        <div class="detail-section">
          <h4>影响分析</h4>
          <div class="detail-grid">
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">影响模块</span>
              <div class="impact-tags">
                <span v-for="mod in selectedChange.impact.modules" :key="mod" class="impact-tag">{{ mod }}</span>
              </div>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">风险点</span>
              <ul class="risk-list">
                <li v-for="risk in selectedChange.impact.risks" :key="risk">{{ risk }}</li>
              </ul>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">回滚方案</span>
              <p>{{ selectedChange.impact.rollbackPlan }}</p>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">测试策略</span>
              <p>{{ selectedChange.impact.testStrategy }}</p>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>审批记录</h4>
          <div v-if="selectedChange.approvals.length === 0" class="detail-empty">暂无审批记录</div>
          <div v-else class="approval-list">
            <div v-for="approval in selectedChange.approvals" :key="approval.id" class="approval-item">
              <div class="approval-avatar">{{ approval.approverName.charAt(0) }}</div>
              <div class="approval-info">
                <span class="approval-name">{{ approval.approverName }}</span>
                <span class="approval-status" :class="`approval-status--${approval.status.toLowerCase()}`">
                  {{ approval.status === 'PENDING' ? '待审批' : approval.status === 'APPROVED' ? '已批准' : '已拒绝' }}
                </span>
              </div>
              <span v-if="approval.comment" class="approval-comment">{{ approval.comment }}</span>
            </div>
          </div>
        </div>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { Modal, message } from 'ant-design-vue'
import {
  PlusOutlined,
  SearchOutlined,
  FolderOutlined,
  ClockCircleOutlined,
  CheckOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  EyeOutlined
} from '@ant-design/icons-vue'
import { useChangeStore } from '@/stores/modules/change'
import type { ChangeRequest, ChangeStatus, ChangeType, ChangePriority } from '@/types/change'

const changeStore = useChangeStore()

const searchKeyword = ref('')
const filterStatus = ref<ChangeStatus | undefined>(undefined)
const filterType = ref<ChangeType | undefined>(undefined)
const filterPriority = ref<ChangePriority | undefined>(undefined)
const showCreateModal = ref(false)
const detailVisible = ref(false)
const selectedChange = ref<ChangeRequest | null>(null)

const pagination = reactive({
  page: 1,
  pageSize: 12,
  total: 0
})

const { changes, statistics: stats, loading } = storeToRefs(changeStore)

onMounted(() => {
  fetchData()
})

async function fetchData() {
  const data = await changeStore.fetchChanges({
    keyword: searchKeyword.value,
    status: filterStatus.value,
    type: filterType.value,
    priority: filterPriority.value,
    page: pagination.page,
    pageSize: pagination.pageSize
  })
  if (data?.pagination) {
    pagination.total = data.pagination.total
  }
  await changeStore.fetchStatistics()
}

function handleSearch() {
  pagination.page = 1
  fetchData()
}

function handleFilterChange() {
  pagination.page = 1
  fetchData()
}

function handlePageChange(page: number) {
  pagination.page = page
  fetchData()
}

function handlePageSizeChange(_current: number, size: number) {
  pagination.pageSize = size
  pagination.page = 1
  fetchData()
}

function openDetail(change: ChangeRequest) {
  selectedChange.value = change
  detailVisible.value = true
}

function handleApprove(change: ChangeRequest) {
  Modal.confirm({
    title: '审批变更',
    content: `确定批准变更 "${change.title}" 吗？`,
    onOk: async () => {
      const result = await changeStore.approveChange(change.id, 'APPROVED')
      if (result.success) {
        message.success('变更已批准')
        fetchData()
      } else {
        message.error(result.error)
      }
    }
  })
}

function handleImplement(change: ChangeRequest) {
  Modal.confirm({
    title: '开始实施',
    content: `确定开始实施变更 "${change.title}" 吗？`,
    onOk: async () => {
      const result = await changeStore.implementChange(change.id)
      if (result.success) {
        message.success('变更已开始实施')
        fetchData()
      } else {
        message.error(result.error)
      }
    }
  })
}

function handleComplete(change: ChangeRequest) {
  Modal.confirm({
    title: '完成变更',
    content: `确定变更 "${change.title}" 已实施完成吗？`,
    onOk: async () => {
      const result = await changeStore.completeChange(change.id)
      if (result.success) {
        message.success('变更已完成')
        fetchData()
      } else {
        message.error(result.error)
      }
    }
  })
}

function statusText(status: string): string {
  const map: Record<string, string> = {
    DRAFT: '草稿', PENDING: '待审批', REVIEWING: '审核中',
    APPROVED: '已批准', REJECTED: '已拒绝', IMPLEMENTING: '实施中',
    COMPLETED: '已完成', CANCELLED: '已取消'
  }
  return map[status] || status
}

function priorityText(priority: string): string {
  const map: Record<string, string> = {
    LOW: '低', MEDIUM: '中', HIGH: '高', CRITICAL: '紧急'
  }
  return map[priority] || priority
}

function typeText(type: string): string {
  const map: Record<string, string> = {
    FEATURE: '功能', BUGFIX: '修复', OPTIMIZATION: '优化',
    REFACTOR: '重构', CONFIG: '配置', OTHER: '其他'
  }
  return map[type] || type
}

function truncate(text: string, max: number): string {
  return text.length > max ? text.slice(0, max) + '...' : text
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>

<style lang="scss" scoped>
.change-page {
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

  &__create-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: var(--radius-md);
    background: var(--accent-primary);
    color: #0f0f12;
    border: none;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
  }

  &__stats {
    margin-bottom: var(--space-5);
  }

  &__filters {
    margin-bottom: var(--space-5);
  }

  &__filter-group {
    display: flex;
    gap: var(--space-4);
    flex-wrap: wrap;
    align-items: center;
  }

  &__search {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    min-width: 280px;
    transition: border-color 0.2s ease;

    &:focus-within {
      border-color: var(--accent-primary);
    }

    :deep(.anticon) {
      color: var(--text-muted);
      font-size: 14px;
    }

    input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--text-primary);
      font-size: var(--font-size-sm);

      &::placeholder {
        color: var(--text-muted);
      }
    }
  }

  &__filter-selects {
    display: flex;
    gap: var(--space-3);
  }

  &__loading {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
  }

  &__empty {
    min-height: 300px;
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

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--space-4);
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  transition: border-color 0.2s ease;

  &:hover {
    border-color: var(--border-default);
  }

  &__value {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
    font-family: var(--font-mono);
    line-height: 1.2;
  }

  &__label {
    font-size: var(--font-size-xs);
    color: var(--text-tertiary);
    font-weight: var(--font-weight-medium);
  }
}

.change-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-5);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: var(--border-default);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  &__header {
    margin-bottom: var(--space-3);
  }

  &__title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-3);
    margin-bottom: 8px;
  }

  &__title {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    font-family: var(--font-display);
    flex: 1;
  }

  &__badges {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  &__desc {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-tertiary);
    line-height: 1.5;
  }

  &__meta {
    display: flex;
    gap: var(--space-4);
    margin-bottom: var(--space-3);
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--border-subtle);
  }

  &__project,
  &__requester,
  &__date {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--font-size-xs);
    color: var(--text-muted);

    :deep(.anticon) {
      font-size: 12px;
    }
  }

  &__requester {
    .requester-avatar {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--accent-primary);
      color: #0f0f12;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      font-weight: var(--font-weight-bold);
    }
  }

  &__impact {
    display: flex;
    gap: var(--space-5);
    margin-bottom: var(--space-3);
    flex-wrap: wrap;
  }

  &__actions {
    display: flex;
    gap: var(--space-2);
  }
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &--status-DRAFT &__dot { background: #94a3b8; }
  &--status-PENDING &__dot { background: #fbbf24; }
  &--status-REVIEWING &__dot { background: #818cf8; }
  &--status-APPROVED &__dot { background: #34d399; }
  &--status-REJECTED &__dot { background: #f87171; }
  &--status-IMPLEMENTING &__dot { background: #22d3ee; }
  &--status-COMPLETED &__dot { background: #94a3b8; }
  &--status-CANCELLED &__dot { background: #52525b; }

  &--priority-CRITICAL {
    background: rgba(248, 113, 113, 0.12);
    color: #f87171;
    border-color: rgba(248, 113, 113, 0.2);
  }
  &--priority-HIGH {
    background: rgba(251, 191, 36, 0.12);
    color: #fbbf24;
    border-color: rgba(251, 191, 36, 0.2);
  }
  &--priority-MEDIUM {
    background: rgba(34, 211, 238, 0.12);
    color: #22d3ee;
    border-color: rgba(34, 211, 238, 0.2);
  }

  &--type {
    background: var(--bg-tertiary);
    color: var(--text-tertiary);
  }
}

.impact-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);

  .impact-label {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
    white-space: nowrap;
  }
}

.impact-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.impact-tag {
  font-size: var(--font-size-xs);
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
  border: 1px solid var(--border-subtle);

  &--more {
    background: transparent;
    color: var(--text-muted);
    border: none;
  }
}

.approval-track {
  display: flex;
  gap: 4px;
}

.approval-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--bg-tertiary);
  border: 2px solid var(--border-subtle);

  &--approved {
    background: #34d399;
    border-color: #34d399;
  }
  &--rejected {
    background: #f87171;
    border-color: #f87171;
  }
  &--pending {
    background: var(--bg-tertiary);
    border-color: #fbbf24;
  }
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  border-radius: var(--radius-sm);
  background: transparent;
  border: 1px solid var(--border-subtle);
  color: var(--text-tertiary);
  font-size: var(--font-size-xs);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--border-default);
    color: var(--text-secondary);
  }

  &--primary {
    background: var(--accent-primary);
    color: #0f0f12;
    border-color: var(--accent-primary);
    font-weight: var(--font-weight-semibold);

    &:hover {
      opacity: 0.9;
    }
  }

  &--success {
    background: rgba(52, 211, 153, 0.12);
    color: #34d399;
    border-color: rgba(52, 211, 153, 0.2);

    &:hover {
      background: rgba(52, 211, 153, 0.2);
    }
  }
}

.change-detail {
  .detail-section {
    margin-bottom: var(--space-5);
    padding-bottom: var(--space-4);
    border-bottom: 1px solid var(--border-subtle);

    &:last-child {
      border-bottom: none;
      margin-bottom: 0;
    }

    h4 {
      margin: 0 0 var(--space-3);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold);
      color: var(--text-primary);
    }
  }

  .detail-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-3);

    @media (max-width: 640px) {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  .detail-item {
    display: flex;
    flex-direction: column;
    gap: 4px;

    &--full {
      grid-column: 1 / -1;
    }

    &__label {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
    }

    span:last-child,
    p {
      color: var(--text-secondary);
      font-size: var(--font-size-sm);
    }
  }

  .detail-desc {
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    line-height: 1.6;
    margin: 0;
  }

  .detail-empty {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    padding: var(--space-3);
    text-align: center;
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
  }

  .risk-list {
    margin: 0;
    padding-left: var(--space-4);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);

    li {
      margin-bottom: 4px;
    }
  }

  .approval-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .approval-item {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3);
    background: var(--bg-tertiary);
    border-radius: var(--radius-md);
  }

  .approval-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--accent-primary);
    color: #0f0f12;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: var(--font-weight-bold);
    flex-shrink: 0;
  }

  .approval-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
  }

  .approval-name {
    font-size: var(--font-size-sm);
    color: var(--text-primary);
    font-weight: var(--font-weight-medium);
  }

  .approval-status {
    font-size: var(--font-size-xs);

    &--approved { color: #34d399; }
    &--rejected { color: #f87171; }
    &--pending { color: #fbbf24; }
  }

  .approval-comment {
    font-size: var(--font-size-xs);
    color: var(--text-tertiary);
    font-style: italic;
  }
}

:deep(.change-detail-modal .ant-modal-content) {
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
}

:deep(.change-detail-modal .ant-modal-header) {
  background: var(--bg-secondary);
  border-bottom: 1px solid var(--border-subtle);
}

:deep(.change-detail-modal .ant-modal-title) {
  color: var(--text-primary);
  font-family: var(--font-display);
}

:deep(.change-detail-modal .ant-modal-close) {
  color: var(--text-tertiary);
}
</style>
