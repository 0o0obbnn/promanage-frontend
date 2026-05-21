/**
 * View controller for change/index.vue
 * Consolidates UI state, pagination, filters, and event handlers.
 */
import { ref, reactive, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { Modal, message } from 'ant-design-vue'
import { useChangeStore } from '@/stores/modules/change'
import type { ChangeRequest, ChangeStatus, ChangeType, ChangePriority } from '@/types/change'
import { formatDateTime as formatDate } from '@/utils/display'

export function useChangeView() {
  const changeStore = useChangeStore()

  // Local UI state
  const searchKeyword = ref('')
  const filterStatus = ref<ChangeStatus | undefined>(undefined)
  const filterType = ref<ChangeType | undefined>(undefined)
  const filterPriority = ref<ChangePriority | undefined>(undefined)
  const showCreateModal = ref(false)
  const detailVisible = ref(false)
  const selectedChange = ref<ChangeRequest | null>(null)

  // Approval Dialog State
  const approvalModalVisible = ref(false)
  const approvalStatus = ref<'APPROVED' | 'REJECTED'>('APPROVED')
  const approvalComment = ref('')
  const submittingApproval = ref(false)
  const approvingChange = ref<ChangeRequest | null>(null)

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
    const result = await changeStore.fetchChanges({
      keyword: searchKeyword.value,
      status: filterStatus.value,
      type: filterType.value,
      priority: filterPriority.value,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    if (result.success && result.data?.total !== undefined) {
      pagination.total = result.data.total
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
    approvingChange.value = change
    approvalStatus.value = 'APPROVED'
    approvalComment.value = ''
    approvalModalVisible.value = true
  }

  async function submitApproval() {
    if (!approvingChange.value) return
    submittingApproval.value = true
    try {
      const result = await changeStore.approveChange(
        approvingChange.value.id,
        approvalStatus.value,
        approvalComment.value
      )
      if (result.success) {
        message.success('审批提交成功')
        approvalModalVisible.value = false
        await fetchData()
        
        // Update selectedChange in details view if it's the one being approved
        if (selectedChange.value && selectedChange.value.id === approvingChange.value.id) {
          const updated = changes.value.find(c => c.id === approvingChange.value!.id)
          if (updated) {
            selectedChange.value = updated
          }
        }
      } else {
        message.error(result.error)
      }
    } finally {
      submittingApproval.value = false
    }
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

  // Display utilities
  const statusText = (status: string): string => {
    const map: Record<string, string> = {
      DRAFT: '草稿', PENDING: '待审批', REVIEWING: '审核中',
      APPROVED: '已批准', REJECTED: '已拒绝', IMPLEMENTING: '实施中',
      COMPLETED: '已完成', CANCELLED: '已取消'
    }
    return map[status] || status
  }

  const priorityText = (priority: string): string => {
    const map: Record<string, string> = {
      LOW: '低', MEDIUM: '中', HIGH: '高', CRITICAL: '紧急'
    }
    return map[priority] || priority
  }

  const typeText = (type: string): string => {
    const map: Record<string, string> = {
      FEATURE: '功能', BUGFIX: '修复', OPTIMIZATION: '优化',
      REFACTOR: '重构', CONFIG: '配置', OTHER: '其他'
    }
    return map[type] || type
  }

  const truncate = (text: string, max: number): string => {
    return text.length > max ? text.slice(0, max) + '...' : text
  }

  return {
    // State
    searchKeyword,
    filterStatus,
    filterType,
    filterPriority,
    showCreateModal,
    detailVisible,
    selectedChange,
    pagination,
    changes,
    stats,
    loading,
    // Approval state
    approvalModalVisible,
    approvalStatus,
    approvalComment,
    submittingApproval,
    approvingChange,
    // Actions
    fetchData,
    handleSearch,
    handleFilterChange,
    handlePageChange,
    handlePageSizeChange,
    openDetail,
    handleApprove,
    submitApproval,
    handleImplement,
    handleComplete,
    // Utilities
    statusText,
    priorityText,
    typeText,
    truncate,
    formatDate
  }
}
