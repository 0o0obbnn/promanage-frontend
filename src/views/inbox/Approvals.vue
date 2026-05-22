<template>
  <div class="inbox-page">
    <div>
      <h1 class="inbox-page__title">审批处理台</h1>
      <p class="inbox-page__desc">集中处理审批事项，支持高风险动作二次确认。</p>
    </div>

    <div class="panel">
      <div class="filter-grid">
        <a-select v-model:value="filters.riskLevel" allow-clear placeholder="风险等级">
          <a-select-option value="LOW">LOW</a-select-option>
          <a-select-option value="MEDIUM">MEDIUM</a-select-option>
          <a-select-option value="HIGH">HIGH</a-select-option>
          <a-select-option value="CRITICAL">CRITICAL</a-select-option>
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
      <a-spin :spinning="loading">
        <a-table :columns="columns" :data-source="approvals" :pagination="false" row-key="id">
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'riskLevel'">
              <a-tag :color="getRiskColor(record.riskLevel)">{{ record.riskLevel }}</a-tag>
            </template>
            <template v-else-if="column.key === 'source'">
              <code>{{ record.sourceType }} / {{ record.sourceId }}</code>
            </template>
            <template v-else-if="column.key === 'operation'">
              <a-space size="small">
                <a-button type="link" size="small" @click="triggerApprove(record)">
                  <CheckOutlined />
                  通过
                </a-button>
                <a-button danger type="link" size="small" @click="triggerReject(record)">
                  <CloseOutlined />
                  拒绝
                </a-button>
                <a-button type="link" size="small" @click="openReassign(record)">
                  <SwapOutlined />
                  转交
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

    <a-modal
      v-model:open="highRiskAction.visible"
      :title="highRiskAction.actionType === 'APPROVE' ? '高风险审批通过确认' : '高风险审批拒绝确认'"
      :confirm-loading="highRiskAction.submitting"
      ok-text="确认提交"
      cancel-text="取消"
      @ok="submitHighRiskAction"
      @cancel="resetHighRiskAction"
    >
      <div class="warn-box">
        当前操作为高风险动作，请输入确认口令 <code>CONFIRM</code> 后继续。
      </div>
      <a-form layout="vertical">
        <a-form-item label="审批项">
          <a-input :value="highRiskAction.target?.title ?? '-'" disabled />
        </a-form-item>
        <a-form-item label="确认口令">
          <a-input v-model:value="highRiskAction.confirmToken" placeholder="请输入 CONFIRM" />
        </a-form-item>
        <a-form-item label="备注（可选）">
          <a-textarea v-model:value="highRiskAction.comment" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>

    <a-modal
      v-model:open="reassign.visible"
      title="审批转交"
      :confirm-loading="reassign.submitting"
      ok-text="确认转交"
      cancel-text="取消"
      @ok="submitReassign"
      @cancel="resetReassign"
    >
      <a-form layout="vertical">
        <a-form-item label="审批项">
          <a-input :value="reassign.target?.title ?? '-'" disabled />
        </a-form-item>
        <a-form-item label="目标处理人 ID" required>
          <a-input-number
            v-model:value="reassign.targetAssigneeId"
            :min="1"
            :precision="0"
            style="width: 100%"
            placeholder="请输入正整数 ID"
          />
        </a-form-item>
        <a-form-item label="转交说明（可选）">
          <a-textarea v-model:value="reassign.comment" :rows="3" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive } from 'vue'
import { message } from 'ant-design-vue'
import { CheckOutlined, CloseOutlined, SearchOutlined, SwapOutlined } from '@ant-design/icons-vue'
import { useInboxStore } from '@/stores/modules/inbox'
import type { ApprovalItem, InboxPriority } from '@/api/modules/inbox'

type ActionType = 'APPROVE' | 'REJECT'

interface HighRiskActionState {
  visible: boolean
  actionType: ActionType
  target: ApprovalItem | null
  confirmToken: string
  comment: string
  submitting: boolean
}

interface ReassignState {
  visible: boolean
  target: ApprovalItem | null
  targetAssigneeId: number | null
  comment: string
  submitting: boolean
}

const inboxStore = useInboxStore()
const loading = computed(() => inboxStore.loading)
const approvals = computed(() => inboxStore.approvals)
const pagination = computed(() => inboxStore.approvalPagination)

const filters = reactive<{ riskLevel?: InboxPriority }>({
  riskLevel: undefined
})

const highRiskAction = reactive<HighRiskActionState>({
  visible: false,
  actionType: 'APPROVE',
  target: null,
  confirmToken: '',
  comment: '',
  submitting: false
})

const reassign = reactive<ReassignState>({
  visible: false,
  target: null,
  targetAssigneeId: null,
  comment: '',
  submitting: false
})

const columns = [
  { title: '审批标题', dataIndex: 'title', key: 'title' },
  { title: '风险等级', key: 'riskLevel', width: 130 },
  { title: '来源对象', key: 'source', width: 220 },
  { title: '处理人', dataIndex: 'assigneeName', key: 'assigneeName', width: 160 },
  { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
  { title: '操作', key: 'operation', width: 240 }
]

function isHighRisk(riskLevel: InboxPriority): boolean {
  return riskLevel === 'HIGH' || riskLevel === 'CRITICAL'
}

function getRiskColor(riskLevel: InboxPriority): string {
  if (riskLevel === 'CRITICAL') {
    return 'red'
  }
  if (riskLevel === 'HIGH') {
    return 'orange'
  }
  if (riskLevel === 'MEDIUM') {
    return 'blue'
  }
  return 'default'
}

async function fetchApprovals(page: number, pageSize: number): Promise<void> {
  const result = await inboxStore.fetchApprovals({
    page,
    pageSize,
    riskLevel: filters.riskLevel
  })
  if (!result.success) {
    message.error(result.error)
  }
}

async function search(): Promise<void> {
  await fetchApprovals(1, pagination.value.pageSize)
}

async function resetFilters(): Promise<void> {
  filters.riskLevel = undefined
  await fetchApprovals(1, pagination.value.pageSize)
}

async function handlePageChange(page: number): Promise<void> {
  await fetchApprovals(page, pagination.value.pageSize)
}

async function handlePageSizeChange(_page: number, pageSize: number): Promise<void> {
  await fetchApprovals(1, pageSize)
}

function resetHighRiskAction(): void {
  highRiskAction.visible = false
  highRiskAction.target = null
  highRiskAction.confirmToken = ''
  highRiskAction.comment = ''
  highRiskAction.submitting = false
}

function resetReassign(): void {
  reassign.visible = false
  reassign.target = null
  reassign.targetAssigneeId = null
  reassign.comment = ''
  reassign.submitting = false
}

function triggerApprove(item: ApprovalItem): void {
  if (isHighRisk(item.riskLevel)) {
    highRiskAction.visible = true
    highRiskAction.actionType = 'APPROVE'
    highRiskAction.target = item
    highRiskAction.confirmToken = ''
    highRiskAction.comment = ''
    return
  }
  void approve(item.id, {})
}

function triggerReject(item: ApprovalItem): void {
  if (isHighRisk(item.riskLevel)) {
    highRiskAction.visible = true
    highRiskAction.actionType = 'REJECT'
    highRiskAction.target = item
    highRiskAction.confirmToken = ''
    highRiskAction.comment = ''
    return
  }
  void reject(item.id, {})
}

async function submitHighRiskAction(): Promise<void> {
  if (!highRiskAction.target) {
    return
  }
  if (highRiskAction.confirmToken !== 'CONFIRM') {
    message.warning('请输入正确确认口令 CONFIRM')
    return
  }

  highRiskAction.submitting = true
  try {
    const payload = {
      confirmToken: highRiskAction.confirmToken,
      comment: highRiskAction.comment || undefined
    }
    if (highRiskAction.actionType === 'APPROVE') {
      await approve(highRiskAction.target.id, payload)
    } else {
      await reject(highRiskAction.target.id, payload)
    }
    resetHighRiskAction()
  } finally {
    highRiskAction.submitting = false
  }
}

function openReassign(item: ApprovalItem): void {
  reassign.visible = true
  reassign.target = item
  reassign.targetAssigneeId = null
  reassign.comment = ''
}

async function submitReassign(): Promise<void> {
  if (!reassign.target) {
    return
  }
  if (!reassign.targetAssigneeId || reassign.targetAssigneeId <= 0) {
    message.warning('请输入有效的目标处理人 ID')
    return
  }

  reassign.submitting = true
  try {
    const result = await inboxStore.reassign(reassign.target.id, {
      targetAssigneeId: reassign.targetAssigneeId,
      comment: reassign.comment || undefined
    })
    if (result.success) {
      message.success('审批转交成功')
      resetReassign()
    } else {
      message.error(result.error)
    }
  } finally {
    reassign.submitting = false
  }
}

async function approve(approvalId: number, payload: { confirmToken?: string; comment?: string }): Promise<void> {
  const result = await inboxStore.approve(approvalId, payload)
  if (result.success) {
    message.success('审批通过成功')
  } else {
    message.error(result.error)
  }
}

async function reject(approvalId: number, payload: { confirmToken?: string; comment?: string }): Promise<void> {
  const result = await inboxStore.reject(approvalId, payload)
  if (result.success) {
    message.success('审批拒绝成功')
  } else {
    message.error(result.error)
  }
}

onMounted(async () => {
  await fetchApprovals(1, pagination.value.pageSize)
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
  grid-template-columns: repeat(2, minmax(0, 1fr));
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

.warn-box {
  margin-bottom: 12px;
  padding: 12px;
  border: 1px solid color-mix(in srgb, var(--status-warning) 35%, transparent);
  border-radius: var(--radius-base);
  background: color-mix(in srgb, var(--status-warning) 8%, var(--surface));
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .filter-grid {
    grid-template-columns: repeat(1, minmax(0, 1fr));
  }

  .filter-actions {
    justify-content: flex-start;
  }
}
</style>
