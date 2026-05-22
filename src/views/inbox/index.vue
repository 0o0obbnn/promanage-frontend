<template>
  <div class="inbox-page">
    <div>
      <h1 class="inbox-page__title">协作收件箱</h1>
      <p class="inbox-page__desc">聚合任务、审批、@提及、变更和通知待办。</p>
    </div>

    <div class="panel">
      <div class="filter-grid">
        <a-select v-model:value="filters.type" allow-clear placeholder="类型">
          <a-select-option value="TASK">任务</a-select-option>
          <a-select-option value="APPROVAL">审批</a-select-option>
          <a-select-option value="MENTION">@提及</a-select-option>
          <a-select-option value="CHANGE">变更</a-select-option>
          <a-select-option value="NOTIFICATION">通知</a-select-option>
        </a-select>
        <a-select v-model:value="filters.status" allow-clear placeholder="状态">
          <a-select-option value="PENDING">待处理</a-select-option>
          <a-select-option value="PROCESSING">处理中</a-select-option>
          <a-select-option value="DONE">已完成</a-select-option>
          <a-select-option value="ARCHIVED">已归档</a-select-option>
        </a-select>
        <a-select v-model:value="filters.priority" allow-clear placeholder="优先级">
          <a-select-option value="LOW">低</a-select-option>
          <a-select-option value="MEDIUM">中</a-select-option>
          <a-select-option value="HIGH">高</a-select-option>
          <a-select-option value="CRITICAL">紧急</a-select-option>
        </a-select>
        <a-select v-model:value="filters.assignee" allow-clear placeholder="处理人">
          <a-select-option value="me">我的待办</a-select-option>
        </a-select>
        <div class="filter-actions">
          <a-button @click="resetFilters">重置</a-button>
          <a-button type="primary" :loading="loading" @click="search">
            <SearchOutlined />
            查询
          </a-button>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="batch-actions">
        <a-space>
          <a-button :disabled="selectedRowKeys.length === 0" @click="batchClaim">
            <CheckOutlined />
            批量认领
          </a-button>
          <a-button :disabled="selectedRowKeys.length === 0" @click="batchMarkRead">
            <ReadOutlined />
            批量标记完成
          </a-button>
          <a-button danger :disabled="selectedRowKeys.length === 0" @click="batchArchive">
            <InboxOutlined />
            批量归档
          </a-button>
        </a-space>
        <span class="batch-actions__hint">待处理：{{ unreadCount }} 条</span>
      </div>

      <a-spin :spinning="loading">
        <a-table
          :columns="columns"
          :data-source="inboxItems"
          :pagination="false"
          :row-selection="rowSelection"
          row-key="id"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'priority'">
              <a-tag :color="getPriorityColor(record.priority)">{{ record.priority }}</a-tag>
            </template>
            <template v-else-if="column.key === 'status'">
              <a-tag :color="getStatusColor(record.status)">{{ record.status }}</a-tag>
            </template>
            <template v-else-if="column.key === 'entity'">
              <code>{{ record.entityType }} / {{ record.entityId }}</code>
            </template>
            <template v-else-if="column.key === 'operation'">
              <a-space size="small">
                <a-button type="link" size="small" @click="openDetail(record.id)">
                  <EyeOutlined />
                  详情
                </a-button>
                <a-button type="link" size="small" @click="openEntity(record.entityUrl)">
                  <ArrowRightOutlined />
                  跳转
                </a-button>
              </a-space>
            </template>
          </template>
        </a-table>
      </a-spin>

      <div class="pagination-wrap">
        <a-pagination
          :current="pagination.page"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          :show-size-changer="true"
          :page-size-options="['20', '50', '100']"
          :show-total="(total: number) => `共 ${total} 条`"
          @change="handlePageChange"
          @show-size-change="handlePageSizeChange"
        />
      </div>
    </div>

    <a-drawer
      v-model:open="detailVisible"
      title="收件项详情"
      width="680"
      destroy-on-close
    >
      <a-spin :spinning="loading">
        <a-empty v-if="!detail" description="暂无详情" />
        <div v-else class="detail-wrap">
          <div class="detail-item">
            <span class="detail-item__label">标题</span>
            <span>{{ detail.title }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-item__label">类型</span>
            <span>{{ detail.type }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-item__label">状态</span>
            <span>{{ detail.status }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-item__label">优先级</span>
            <span>{{ detail.priority }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-item__label">实体</span>
            <code>{{ detail.entityType }} / {{ detail.entityId }}</code>
          </div>
          <div class="detail-item">
            <span class="detail-item__label">traceId</span>
            <code>{{ detail.traceId || '-' }}</code>
          </div>
        </div>
      </a-spin>
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { ArrowRightOutlined, CheckOutlined, EyeOutlined, InboxOutlined, ReadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { useInboxStore } from '@/stores/modules/inbox'
import type { InboxItemQueryParams } from '@/api/modules/inbox'

const router = useRouter()
const inboxStore = useInboxStore()
const detailVisible = ref(false)
const selectedRowKeys = ref<number[]>([])

const loading = computed(() => inboxStore.loading)
const inboxItems = computed(() => inboxStore.inboxItems)
const pagination = computed(() => inboxStore.inboxPagination)
const detail = computed(() => inboxStore.selectedItem)
const unreadCount = computed(() => inboxStore.unreadCount)

const filters = reactive<{
  type?: InboxItemQueryParams['type']
  status?: InboxItemQueryParams['status']
  priority?: InboxItemQueryParams['priority']
  assignee?: InboxItemQueryParams['assignee']
}>({
  type: undefined,
  status: undefined,
  priority: undefined,
  assignee: 'me'
})

const columns = [
  { title: '标题', dataIndex: 'title', key: 'title' },
  { title: '类型', dataIndex: 'type', key: 'type', width: 120 },
  { title: '优先级', key: 'priority', width: 110 },
  { title: '状态', key: 'status', width: 120 },
  { title: '实体', key: 'entity', width: 180 },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
  { title: '操作', key: 'operation', width: 150 }
]

const rowSelection = computed(() => ({
  selectedRowKeys: selectedRowKeys.value,
  onChange: (keys: Array<string | number>) => {
    selectedRowKeys.value = keys
      .filter((key) => typeof key === 'number')
  }
}))

function getPriorityColor(priority: string): string {
  if (priority === 'CRITICAL') {
    return 'red'
  }
  if (priority === 'HIGH') {
    return 'orange'
  }
  if (priority === 'MEDIUM') {
    return 'blue'
  }
  return 'default'
}

function getStatusColor(status: string): string {
  if (status === 'PENDING') {
    return 'gold'
  }
  if (status === 'PROCESSING') {
    return 'blue'
  }
  if (status === 'DONE') {
    return 'green'
  }
  return 'default'
}

async function fetchItems(page: number, pageSize: number): Promise<void> {
  const result = await inboxStore.fetchInboxItems({
    page,
    pageSize,
    type: filters.type,
    status: filters.status,
    priority: filters.priority,
    assignee: filters.assignee
  })
  if (!result.success) {
    message.error(result.error)
  }
}

async function search(): Promise<void> {
  await fetchItems(1, pagination.value.pageSize)
}

async function resetFilters(): Promise<void> {
  filters.type = undefined
  filters.status = undefined
  filters.priority = undefined
  filters.assignee = 'me'
  selectedRowKeys.value = []
  await fetchItems(1, pagination.value.pageSize)
}

async function handlePageChange(page: number): Promise<void> {
  await fetchItems(page, pagination.value.pageSize)
}

async function handlePageSizeChange(_page: number, pageSize: number): Promise<void> {
  await fetchItems(1, pageSize)
}

async function batchClaim(): Promise<void> {
  const result = await inboxStore.batchClaim(selectedRowKeys.value)
  if (result.success) {
    message.success('批量认领成功')
    selectedRowKeys.value = []
  } else {
    message.error(result.error)
  }
}

async function batchMarkRead(): Promise<void> {
  const result = await inboxStore.batchMarkRead(selectedRowKeys.value)
  if (result.success) {
    message.success('批量标记完成成功')
    selectedRowKeys.value = []
  } else {
    message.error(result.error)
  }
}

async function batchArchive(): Promise<void> {
  const result = await inboxStore.batchArchive(selectedRowKeys.value)
  if (result.success) {
    message.success('批量归档成功')
    selectedRowKeys.value = []
  } else {
    message.error(result.error)
  }
}

async function openDetail(itemId: number): Promise<void> {
  detailVisible.value = true
  const result = await inboxStore.fetchInboxItemDetail(itemId)
  if (!result.success) {
    message.error(result.error)
  }
}

function openEntity(entityUrl: string): void {
  router.push(entityUrl)
}

onMounted(async () => {
  await fetchItems(1, pagination.value.pageSize)
})
</script>

<style scoped>
.inbox-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.inbox-page__title {
  margin: 0;
  font-size: var(--font-size-3xl);
  color: var(--text-primary);
}

.inbox-page__desc {
  margin: 0;
  color: var(--text-secondary);
}

.panel {
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  background: var(--surface);
  padding: 16px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.batch-actions {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.batch-actions__hint {
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
}

.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.detail-wrap {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item__label {
  font-size: var(--font-size-xs);
  color: var(--text-tertiary);
}

@media (max-width: 1200px) {
  .filter-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 768px) {
  .filter-grid {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }

  .filter-actions {
    justify-content: flex-start;
  }

  .batch-actions {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
