/**
 * View controller for test/bug.vue
 * Consolidates bug list UI state, filters, table config, and event handlers.
 */
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { message } from 'ant-design-vue'
import type { TableColumnsType, TableProps } from 'ant-design-vue'
import { useTestStore } from '@/stores/modules/test'
import type { Bug, BugStatus, BugSeverity, TestCasePriority } from '@/types/test'

export function useBugView() {
  const testStore = useTestStore()
  const {
    bugList,
    loading,
    bugPagination: pagination,
    statistics
  } = storeToRefs(testStore)

  // Local UI state
  const viewMode = ref<'list' | 'card'>('list')
  const queryParams = ref({
    keyword: '',
    status: undefined as BugStatus | undefined,
    severity: undefined as BugSeverity | undefined,
    priority: undefined as TestCasePriority | undefined
  })

  const formModalVisible = ref(false)
  const detailDrawerVisible = ref(false)
  const currentEditBug = ref<Bug | null>(null)
  const currentBugId = ref<number | null>(null)

  const columns: TableColumnsType = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 100 },
    { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
    { title: '严重程度', dataIndex: 'severity', key: 'severity', width: 100 },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 100 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 120 },
    { title: '负责人', dataIndex: 'assignee', key: 'assignee', width: 140 },
    { title: '创建时间', dataIndex: 'createdAt', key: 'createdAt', width: 180 },
    { title: '操作', key: 'actions', width: 180, fixed: 'right' }
  ]

  // Display utilities
  const getSeverityColor = (severity: BugSeverity) => {
    const colors = { BLOCKER: 'red', CRITICAL: 'red', MAJOR: 'orange', MINOR: 'blue', TRIVIAL: 'default' }
    return colors[severity]
  }

  const getSeverityText = (severity: BugSeverity) => {
    const texts = { BLOCKER: '阻塞', CRITICAL: '严重', MAJOR: '主要', MINOR: '次要', TRIVIAL: '轻微' }
    return texts[severity]
  }

  const getPriorityColor = (priority: TestCasePriority) => {
    const colors = { CRITICAL: 'red', HIGH: 'orange', MEDIUM: 'blue', LOW: 'default' }
    return colors[priority]
  }

  const getPriorityText = (priority: TestCasePriority) => {
    const texts = { CRITICAL: '紧急', HIGH: '高', MEDIUM: '中', LOW: '低' }
    return texts[priority]
  }

  const getStatusColor = (status: BugStatus) => {
    const colors = { OPEN: 'red', IN_PROGRESS: 'orange', RESOLVED: 'green', CLOSED: 'default', REOPENED: 'purple' }
    return colors[status]
  }

  const getStatusText = (status: BugStatus) => {
    const texts = { OPEN: '待处理', IN_PROGRESS: '处理中', RESOLVED: '已解决', CLOSED: '已关闭', REOPENED: '重新打开' }
    return texts[status]
  }

  // Data loading
  const loadData = async () => {
    try {
      await testStore.fetchBugs()
      await testStore.fetchStatistics()
    } catch (error) {
      console.error('Load data failed:', error)
    }
  }

  // Event handlers
  const handleSearch = () => {
    testStore.setBugQueryParams(queryParams.value)
    testStore.setBugPagination(1)
    loadData()
  }

  const handleReset = () => {
    queryParams.value = { keyword: '', status: undefined, severity: undefined, priority: undefined }
    testStore.resetBugQueryParams()
    testStore.setBugPagination(1)
    loadData()
  }

  const handleTableChange: TableProps['onChange'] = (pag, _filters, sorter: any) => {
    testStore.setBugPagination(pag.current || 1, pag.pageSize)
    if (sorter.field) {
      testStore.setBugQueryParams({
        sort: sorter.field,
        order: sorter.order === 'ascend' ? 'asc' : 'desc'
      })
    }
    loadData()
  }

  const handlePaginationChange = (page: number, pageSize: number) => {
    testStore.setBugPagination(page, pageSize)
    loadData()
  }

  const handleCreate = () => {
    currentEditBug.value = null
    formModalVisible.value = true
  }

  const handleEdit = (bug: Bug) => {
    currentEditBug.value = bug
    formModalVisible.value = true
    detailDrawerVisible.value = false
  }

  const handleViewDetail = (bug: Bug) => {
    currentBugId.value = bug.id
    detailDrawerVisible.value = true
  }

  const handleStatusChange = async (bug: Bug, status: string) => {
    const result = await testStore.updateBugStatus(bug.id, status)
    if (result.success) {
      message.success('缺陷状态更新成功')
    } else {
      message.error(result.error)
    }
  }

  const handleExport = () => {
    message.info('导出功能开发中...')
  }

  const handleFormSuccess = () => {
    formModalVisible.value = false
    loadData()
  }

  onMounted(() => {
    loadData()
  })

  return {
    // Store refs
    bugList,
    loading,
    pagination,
    statistics,
    // Local state
    viewMode,
    queryParams,
    formModalVisible,
    detailDrawerVisible,
    currentEditBug,
    currentBugId,
    columns,
    // Utilities
    getSeverityColor,
    getSeverityText,
    getPriorityColor,
    getPriorityText,
    getStatusColor,
    getStatusText,
    // Actions
    handleSearch,
    handleReset,
    handleTableChange,
    handlePaginationChange,
    handleCreate,
    handleEdit,
    handleViewDetail,
    handleStatusChange,
    handleExport,
    handleFormSuccess
  }
}
