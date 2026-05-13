/**
 * View controller for test/index.vue
 * Consolidates test case list UI state, filters, table config, and event handlers.
 */
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { message } from 'ant-design-vue'
import type { TableColumnsType, TableProps } from 'ant-design-vue'
import { useTestStore } from '@/stores/modules/test'
import type { TestCase, TestCaseStatus, TestCasePriority, TestCaseType } from '@/types/test'

export function useTestCaseView() {
  const testStore = useTestStore()
  const {
    testCaseList,
    loading,
    testCasePagination: pagination,
    selectedTestCaseIds,
    selectedTestCaseCount,
    statistics
  } = storeToRefs(testStore)

  // Local UI state
  const queryParams = ref({
    keyword: '',
    status: undefined as TestCaseStatus | undefined,
    type: undefined as TestCaseType | undefined,
    priority: undefined as TestCasePriority | undefined
  })

  const formModalVisible = ref(false)
  const detailDrawerVisible = ref(false)
  const executionModalVisible = ref(false)
  const currentEditTestCase = ref<TestCase | null>(null)
  const currentTestCaseId = ref<number | null>(null)
  const currentExecuteTestCase = ref<TestCase | null>(null)

  const columns: TableColumnsType = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: '标题', dataIndex: 'title', key: 'title', ellipsis: true },
    { title: '类型', dataIndex: 'type', key: 'type', width: 100 },
    { title: '优先级', dataIndex: 'priority', key: 'priority', width: 100 },
    { title: '状态', dataIndex: 'status', key: 'status', width: 100 },
    { title: '执行人', dataIndex: 'assignee', key: 'assignee', width: 140 },
    { title: '通过率', key: 'passRate', width: 150 },
    { title: '操作', key: 'actions', width: 240, fixed: 'right' }
  ]

  // Display utilities
  const getPriorityColor = (priority: TestCasePriority) => {
    const colors = { CRITICAL: 'red', HIGH: 'orange', MEDIUM: 'blue', LOW: 'default' }
    return colors[priority]
  }

  const getPriorityText = (priority: TestCasePriority) => {
    const texts = { CRITICAL: '紧急', HIGH: '高', MEDIUM: '中', LOW: '低' }
    return texts[priority]
  }

  const getStatusColor = (status: TestCaseStatus) => {
    const colors = { DRAFT: 'default', READY: 'blue', PASSED: 'green', FAILED: 'red', BLOCKED: 'orange', SKIPPED: 'purple' }
    return colors[status]
  }

  const getStatusText = (status: TestCaseStatus) => {
    const texts = { DRAFT: '草稿', READY: '就绪', PASSED: '通过', FAILED: '失败', BLOCKED: '阻塞', SKIPPED: '跳过' }
    return texts[status]
  }

  const getTypeText = (type: TestCaseType) => {
    const texts = { FUNCTIONAL: '功能', PERFORMANCE: '性能', SECURITY: '安全', INTEGRATION: '集成', UNIT: '单元' }
    return texts[type]
  }

  const getPassRate = (record: TestCase) => {
    if (record.executionCount === 0) return 0
    return Math.round((record.passedCount / record.executionCount) * 100)
  }

  const getPassRateStatus = (record: TestCase) => {
    const rate = getPassRate(record)
    if (rate === 0) return 'normal'
    if (rate < 60) return 'exception'
    if (rate < 80) return 'normal'
    return 'success'
  }

  const getPassRateColor = (record: TestCase) => {
    const rate = getPassRate(record)
    if (rate < 60) return '#ff4d4f'
    if (rate < 80) return '#faad14'
    return '#52c41a'
  }

  // Data loading
  const loadData = async () => {
    try {
      await testStore.fetchTestCases()
      await testStore.fetchStatistics()
    } catch (error) {
      console.error('Load data failed:', error)
    }
  }

  // Event handlers
  const handleSearch = () => {
    testStore.setTestCaseQueryParams(queryParams.value)
    testStore.setTestCasePagination(1)
    loadData()
  }

  const handleReset = () => {
    queryParams.value = { keyword: '', status: undefined, type: undefined, priority: undefined }
    testStore.resetTestCaseQueryParams()
    testStore.setTestCasePagination(1)
    loadData()
  }

  const handleTableChange: TableProps['onChange'] = (pag, _filters, sorter: any) => {
    testStore.setTestCasePagination(pag.current || 1, pag.pageSize)
    if (sorter.field) {
      testStore.setTestCaseQueryParams({
        sort: sorter.field,
        order: sorter.order === 'ascend' ? 'asc' : 'desc'
      })
    }
    loadData()
  }

  const handleSelectionChange = (selectedKeys: number[]) => {
    testStore.clearTestCaseSelection()
    selectedKeys.forEach(key => testStore.toggleTestCaseSelect(key))
  }

  const handleCreate = () => {
    currentEditTestCase.value = null
    formModalVisible.value = true
  }

  const handleEdit = (testCase: TestCase) => {
    currentEditTestCase.value = testCase
    formModalVisible.value = true
    detailDrawerVisible.value = false
  }

  const handleViewDetail = (testCase: TestCase) => {
    currentTestCaseId.value = testCase.id
    detailDrawerVisible.value = true
  }

  const handleExecute = (testCase: TestCase) => {
    currentExecuteTestCase.value = testCase
    executionModalVisible.value = true
    detailDrawerVisible.value = false
  }

  const handleCopy = async (testCase: TestCase) => {
    const result = await testStore.copyTestCase(testCase.id)
    if (result.success) {
      message.success('测试用例复制成功')
    } else {
      message.error(result.error)
    }
  }

  const handleDelete = async (testCase: TestCase) => {
    const result = await testStore.deleteTestCase(testCase.id)
    if (result.success) {
      message.success('测试用例删除成功')
    } else {
      message.error(result.error)
    }
  }

  const handleBatchExecute = () => {
    if (selectedTestCaseIds.value.length === 0) {
      message.warning('请先选择测试用例')
      return
    }
    message.info('批量执行功能开发中...')
  }

  const handleImport = () => {
    message.info('导入功能开发中...')
  }

  const handleExport = () => {
    message.info('导出功能开发中...')
  }

  const handleFormSuccess = () => {
    formModalVisible.value = false
    loadData()
  }

  const handleExecutionSuccess = () => {
    executionModalVisible.value = false
    loadData()
  }

  onMounted(() => {
    loadData()
  })

  return {
    // Store refs
    testCaseList,
    loading,
    pagination,
    selectedTestCaseIds,
    selectedTestCaseCount,
    statistics,
    // Local state
    queryParams,
    formModalVisible,
    detailDrawerVisible,
    executionModalVisible,
    currentEditTestCase,
    currentTestCaseId,
    currentExecuteTestCase,
    columns,
    // Utilities
    getPriorityColor,
    getPriorityText,
    getStatusColor,
    getStatusText,
    getTypeText,
    getPassRate,
    getPassRateStatus,
    getPassRateColor,
    // Actions
    handleSearch,
    handleReset,
    handleTableChange,
    handleSelectionChange,
    handleCreate,
    handleEdit,
    handleViewDetail,
    handleExecute,
    handleCopy,
    handleDelete,
    handleBatchExecute,
    handleImport,
    handleExport,
    handleFormSuccess,
    handleExecutionSuccess
  }
}
