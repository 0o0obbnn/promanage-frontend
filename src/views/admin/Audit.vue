<template>
  <div class="admin-page">
    <div>
      <h1 class="admin-page__title">审计中心</h1>
      <p class="admin-page__desc">按人、动作、资源与 traceId 检索关键审计记录。</p>
    </div>

    <div class="panel">
      <div class="filter-grid">
        <a-input v-model:value="filters.actorName" placeholder="操作人" allow-clear />
        <a-input v-model:value="filters.action" placeholder="动作（如 role.update）" allow-clear />
        <a-input v-model:value="filters.resourceType" placeholder="资源类型" allow-clear />
        <a-input v-model:value="filters.resourceId" placeholder="资源 ID" allow-clear />
        <a-input v-model:value="filters.traceId" placeholder="traceId" allow-clear />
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
      <a-spin :spinning="loading">
        <a-table :columns="columns" :data-source="auditLogs" :pagination="false" row-key="id">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'result'">
              <a-tag :color="record.result === 'SUCCESS' ? 'green' : 'red'">
                {{ record.result }}
              </a-tag>
            </template>
            <template v-else-if="column.key === 'action'">
              <code>{{ record.action }}</code>
            </template>
            <template v-else-if="column.key === 'resource'">
              <span>{{ record.resourceType }} / {{ record.resourceId }}</span>
            </template>
            <template v-else-if="column.key === 'operation'">
              <a-button type="link" size="small" @click="openDetail(record.id)">
                <EyeOutlined />
                详情
              </a-button>
            </template>
          </template>
        </a-table>
      </a-spin>

      <div class="pagination-wrap">
        <a-pagination
          v-model:current="pagination.page"
          v-model:page-size="pagination.pageSize"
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
      title="审计详情"
      width="760"
      destroy-on-close
    >
      <a-spin :spinning="loadingDetail">
        <a-empty v-if="!detail" description="暂无详情" />
        <div v-else class="detail-wrap">
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-item__label">操作人</span>
              <span>{{ detail.actorName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">动作</span>
              <code>{{ detail.action }}</code>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">资源</span>
              <span>{{ detail.resourceType }} / {{ detail.resourceId }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">结果</span>
              <a-tag :color="detail.result === 'SUCCESS' ? 'green' : 'red'">
                {{ detail.result }}
              </a-tag>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">时间</span>
              <span>{{ detail.createdAt }}</span>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">traceId</span>
              <code>{{ detail.traceId || '-' }}</code>
            </div>
          </div>

          <div class="json-block">
            <h4>Before</h4>
            <pre>{{ beforeJson }}</pre>
          </div>
          <div class="json-block">
            <h4>After</h4>
            <pre>{{ afterJson }}</pre>
          </div>
        </div>
      </a-spin>
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { EyeOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { useSystemStore } from '@/stores/modules/system'

const systemStore = useSystemStore()
const loadingDetail = ref(false)
const detailVisible = ref(false)

const loading = computed(() => systemStore.loading)
const auditLogs = computed(() => systemStore.auditLogs)
const detail = computed(() => systemStore.currentAuditLog)
const pagination = computed(() => systemStore.auditPagination)

const filters = reactive({
  actorName: '',
  action: '',
  resourceType: '',
  resourceId: '',
  traceId: ''
})

const columns = [
  { title: '时间', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
  { title: '操作人', dataIndex: 'actorName', key: 'actorName', width: 120 },
  { title: '动作', dataIndex: 'action', key: 'action', width: 180 },
  { title: '资源', key: 'resource', width: 170 },
  { title: '结果', key: 'result', width: 100 },
  { title: '操作', key: 'operation', width: 100 }
]

const beforeJson = computed(() => {
  if (!detail.value?.beforeJson) {
    return '-'
  }
  return JSON.stringify(detail.value.beforeJson, null, 2)
})

const afterJson = computed(() => {
  if (!detail.value?.afterJson) {
    return '-'
  }
  return JSON.stringify(detail.value.afterJson, null, 2)
})

async function fetchLogs(page: number, pageSize: number): Promise<void> {
  const result = await systemStore.fetchAuditLogs({
    page,
    pageSize,
    actorName: filters.actorName || undefined,
    action: filters.action || undefined,
    resourceType: filters.resourceType || undefined,
    resourceId: filters.resourceId || undefined,
    traceId: filters.traceId || undefined
  })
  if (!result.success) {
    message.error(result.error)
  }
}

async function search(): Promise<void> {
  await fetchLogs(1, pagination.value.pageSize)
}

async function resetFilters(): Promise<void> {
  filters.actorName = ''
  filters.action = ''
  filters.resourceType = ''
  filters.resourceId = ''
  filters.traceId = ''
  await fetchLogs(1, pagination.value.pageSize)
}

async function handlePageChange(page: number): Promise<void> {
  await fetchLogs(page, pagination.value.pageSize)
}

async function handlePageSizeChange(_page: number, pageSize: number): Promise<void> {
  await fetchLogs(1, pageSize)
}

async function openDetail(logId: number): Promise<void> {
  detailVisible.value = true
  loadingDetail.value = true
  try {
    const result = await systemStore.fetchAuditLogDetail(logId)
    if (!result.success) {
      message.error(result.error)
    }
  } finally {
    loadingDetail.value = false
  }
}

onMounted(async () => {
  await fetchLogs(1, pagination.value.pageSize)
})
</script>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.admin-page__title {
  margin: 0;
  font-size: var(--font-size-3xl);
  color: var(--text-primary);
}

.admin-page__desc {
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
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.pagination-wrap {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.detail-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-item--full {
  grid-column: 1 / -1;
}

.detail-item__label {
  font-size: var(--font-size-xs);
  color: var(--text-tertiary);
}

.json-block h4 {
  margin: 0 0 8px;
  font-size: var(--font-size-sm);
}

.json-block pre {
  margin: 0;
  padding: 12px;
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-base);
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
  max-height: 220px;
  overflow: auto;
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

  .detail-grid {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }
}
</style>
