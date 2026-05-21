import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { ref, computed } from 'vue'
import { message } from 'ant-design-vue'
import { useTestCaseView } from '../useTestCaseView'
import { useTestStore } from '@/stores/modules/test'
import type { TestCase } from '@/types/test'

vi.mock('@/stores/modules/test')
vi.mock('@/utils/display', () => ({
  getTestCasePriorityColor: vi.fn((priority: any) => {
    const colors: Record<string, string> = { CRITICAL: 'red', HIGH: 'orange', MEDIUM: 'blue', LOW: 'default' }
    return colors[priority]
  }),
  getTestCasePriorityText: vi.fn((priority: any) => {
    const texts: Record<string, string> = { CRITICAL: '紧急', HIGH: '高', MEDIUM: '中', LOW: '低' }
    return texts[priority]
  }),
  getTestCaseStatusColor: vi.fn((status: any) => {
    const colors: Record<string, string> = { DRAFT: 'default', READY: 'blue', PASSED: 'green', FAILED: 'red', BLOCKED: 'orange', SKIPPED: 'purple' }
    return colors[status]
  }),
  getTestCaseStatusText: vi.fn((status: any) => {
    const texts: Record<string, string> = { DRAFT: '草稿', READY: '就绪', PASSED: '通过', FAILED: '失败', BLOCKED: '阻塞', SKIPPED: '跳过' }
    return texts[status]
  }),
  getTestCaseTypeText: vi.fn((type: any) => {
    const texts: Record<string, string> = { FUNCTIONAL: '功能', PERFORMANCE: '性能', SECURITY: '安全', INTEGRATION: '集成', UNIT: '单元' }
    return texts[type]
  })
}))
vi.mock('ant-design-vue', async () => {
  const actual = await vi.importActual<typeof import('ant-design-vue')>('ant-design-vue')
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    }
  }
})

describe('useTestCaseView', () => {
  let mockStore: any

  const flushPromises = () => new Promise(resolve => setTimeout(resolve, 0))

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    mockStore = {
      testCaseList: ref([]),
      loading: ref(false),
      testCasePagination: ref({ page: 1, pageSize: 20, total: 0 }),
      selectedTestCaseIds: ref([]),
      selectedTestCaseCount: computed(() => mockStore.selectedTestCaseIds.value.length),
      statistics: ref(null),
      fetchTestCases: vi.fn(),
      fetchStatistics: vi.fn(),
      setTestCaseQueryParams: vi.fn(),
      setTestCasePagination: vi.fn(),
      resetTestCaseQueryParams: vi.fn(),
      toggleTestCaseSelect: vi.fn(),
      clearTestCaseSelection: vi.fn(),
      copyTestCase: vi.fn(),
      deleteTestCase: vi.fn()
    }

    vi.mocked(useTestStore).mockReturnValue(mockStore)
  })

  it('should expose store refs', () => {
    const view = useTestCaseView()
    expect(view.testCaseList).toBeDefined()
    expect(view.loading).toBeDefined()
    expect(view.pagination).toBeDefined()
    expect(view.selectedTestCaseIds).toBeDefined()
    expect(view.statistics).toBeDefined()
  })

  it('should have correct default local state', () => {
    const view = useTestCaseView()
    expect(view.queryParams.value).toEqual({
      keyword: '',
      status: undefined,
      type: undefined,
      priority: undefined
    })
    expect(view.formModalVisible.value).toBe(false)
    expect(view.detailDrawerVisible.value).toBe(false)
    expect(view.executionModalVisible.value).toBe(false)
    expect(view.currentEditTestCase.value).toBeNull()
    expect(view.currentTestCaseId.value).toBeNull()
    expect(view.currentExecuteTestCase.value).toBeNull()
  })

  it('handleSearch should set query params, reset page and load data', async () => {
    const view = useTestCaseView()
    view.queryParams.value = {
      keyword: 'search',
      status: 'READY',
      type: 'FUNCTIONAL',
      priority: 'HIGH'
    }

    view.handleSearch()
    await flushPromises()

    expect(mockStore.setTestCaseQueryParams).toHaveBeenCalledWith(view.queryParams.value)
    expect(mockStore.setTestCasePagination).toHaveBeenCalledWith(1)
    expect(mockStore.fetchTestCases).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handleReset should reset query params and load data', async () => {
    const view = useTestCaseView()
    view.queryParams.value = {
      keyword: 'search',
      status: 'PASSED',
      type: 'PERFORMANCE',
      priority: 'LOW'
    }

    view.handleReset()
    await flushPromises()

    expect(view.queryParams.value).toEqual({
      keyword: '',
      status: undefined,
      type: undefined,
      priority: undefined
    })
    expect(mockStore.resetTestCaseQueryParams).toHaveBeenCalled()
    expect(mockStore.setTestCasePagination).toHaveBeenCalledWith(1)
    expect(mockStore.fetchTestCases).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handleTableChange should update pagination and query params', async () => {
    const view = useTestCaseView()
    const pag = { current: 2, pageSize: 50 }
    const sorter = { field: 'priority', order: 'ascend' }

    view.handleTableChange(pag as any, {} as any, sorter as any)
    await flushPromises()

    expect(mockStore.setTestCasePagination).toHaveBeenCalledWith(2, 50)
    expect(mockStore.setTestCaseQueryParams).toHaveBeenCalledWith({
      sort: 'priority',
      order: 'asc'
    })
    expect(mockStore.fetchTestCases).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handleTableChange should not set sort when sorter has no field', () => {
    const view = useTestCaseView()
    const pag = { current: 1, pageSize: 20 }
    const sorter = {}

    view.handleTableChange(pag as any, {} as any, sorter as any)

    expect(mockStore.setTestCasePagination).toHaveBeenCalledWith(1, 20)
    expect(mockStore.setTestCaseQueryParams).not.toHaveBeenCalled()
    expect(mockStore.fetchTestCases).toHaveBeenCalled()
  })

  it('handleSelectionChange should clear and toggle selections', () => {
    const view = useTestCaseView()
    view.handleSelectionChange([1, 2, 3])
    expect(mockStore.clearTestCaseSelection).toHaveBeenCalled()
    expect(mockStore.toggleTestCaseSelect).toHaveBeenCalledWith(1)
    expect(mockStore.toggleTestCaseSelect).toHaveBeenCalledWith(2)
    expect(mockStore.toggleTestCaseSelect).toHaveBeenCalledWith(3)
  })

  it('handleCreate should reset currentEditTestCase and show form modal', () => {
    const view = useTestCaseView()
    view.currentEditTestCase.value = { id: 1 } as TestCase
    view.handleCreate()
    expect(view.currentEditTestCase.value).toBeNull()
    expect(view.formModalVisible.value).toBe(true)
  })

  it('handleEdit should set currentEditTestCase and show form modal, hide detail drawer', () => {
    const view = useTestCaseView()
    view.detailDrawerVisible.value = true
    const testCase = { id: 2, title: 'Test' } as TestCase
    view.handleEdit(testCase)
    expect(view.currentEditTestCase.value).toEqual(testCase)
    expect(view.formModalVisible.value).toBe(true)
    expect(view.detailDrawerVisible.value).toBe(false)
  })

  it('handleViewDetail should set currentTestCaseId and show detail drawer', () => {
    const view = useTestCaseView()
    const testCase = { id: 5, title: 'Detail' } as TestCase
    view.handleViewDetail(testCase)
    expect(view.currentTestCaseId.value).toBe(5)
    expect(view.detailDrawerVisible.value).toBe(true)
  })

  it('handleCopy should call store and show success message', async () => {
    mockStore.copyTestCase.mockResolvedValue({ success: true })
    const view = useTestCaseView()
    const testCase = { id: 10 } as TestCase

    await view.handleCopy(testCase)

    expect(mockStore.copyTestCase).toHaveBeenCalledWith(10)
    expect(message.success).toHaveBeenCalledWith('测试用例复制成功')
  })

  it('handleCopy should show error message on failure', async () => {
    mockStore.copyTestCase.mockResolvedValue({ success: false, error: '复制失败' })
    const view = useTestCaseView()
    const testCase = { id: 10 } as TestCase

    await view.handleCopy(testCase)

    expect(mockStore.copyTestCase).toHaveBeenCalledWith(10)
    expect(message.error).toHaveBeenCalledWith('复制失败')
  })

  it('handleDelete should call store and show success message', async () => {
    mockStore.deleteTestCase.mockResolvedValue({ success: true })
    const view = useTestCaseView()
    const testCase = { id: 20 } as TestCase

    await view.handleDelete(testCase)

    expect(mockStore.deleteTestCase).toHaveBeenCalledWith(20)
    expect(message.success).toHaveBeenCalledWith('测试用例删除成功')
  })

  it('handleDelete should show error message on failure', async () => {
    mockStore.deleteTestCase.mockResolvedValue({ success: false, error: '删除失败' })
    const view = useTestCaseView()
    const testCase = { id: 20 } as TestCase

    await view.handleDelete(testCase)

    expect(mockStore.deleteTestCase).toHaveBeenCalledWith(20)
    expect(message.error).toHaveBeenCalledWith('删除失败')
  })

  it('handleBatchExecute should warn when no selection', () => {
    const view = useTestCaseView()
    mockStore.selectedTestCaseIds.value = []
    view.handleBatchExecute()
    expect(message.warning).toHaveBeenCalledWith('请先选择测试用例')
  })

  it('handleBatchExecute should show info when selection exists', () => {
    const view = useTestCaseView()
    mockStore.selectedTestCaseIds.value = [1, 2]
    view.handleBatchExecute()
    expect(message.info).toHaveBeenCalledWith('批量执行功能开发中...')
    expect(message.warning).not.toHaveBeenCalled()
  })

  it('getPriorityColor should return correct colors', () => {
    const view = useTestCaseView()
    expect(view.getPriorityColor('CRITICAL')).toBe('red')
    expect(view.getPriorityColor('HIGH')).toBe('orange')
    expect(view.getPriorityColor('MEDIUM')).toBe('blue')
    expect(view.getPriorityColor('LOW')).toBe('default')
  })

  it('getPriorityText should return correct texts', () => {
    const view = useTestCaseView()
    expect(view.getPriorityText('CRITICAL')).toBe('紧急')
    expect(view.getPriorityText('HIGH')).toBe('高')
    expect(view.getPriorityText('MEDIUM')).toBe('中')
    expect(view.getPriorityText('LOW')).toBe('低')
  })

  it('getStatusColor should return correct colors', () => {
    const view = useTestCaseView()
    expect(view.getStatusColor('DRAFT')).toBe('default')
    expect(view.getStatusColor('READY')).toBe('blue')
    expect(view.getStatusColor('PASSED')).toBe('green')
    expect(view.getStatusColor('FAILED')).toBe('red')
    expect(view.getStatusColor('BLOCKED')).toBe('orange')
    expect(view.getStatusColor('SKIPPED')).toBe('purple')
  })

  it('getStatusText should return correct texts', () => {
    const view = useTestCaseView()
    expect(view.getStatusText('DRAFT')).toBe('草稿')
    expect(view.getStatusText('READY')).toBe('就绪')
    expect(view.getStatusText('PASSED')).toBe('通过')
    expect(view.getStatusText('FAILED')).toBe('失败')
    expect(view.getStatusText('BLOCKED')).toBe('阻塞')
    expect(view.getStatusText('SKIPPED')).toBe('跳过')
  })

  it('getTypeText should return correct texts', () => {
    const view = useTestCaseView()
    expect(view.getTypeText('FUNCTIONAL')).toBe('功能')
    expect(view.getTypeText('PERFORMANCE')).toBe('性能')
    expect(view.getTypeText('SECURITY')).toBe('安全')
    expect(view.getTypeText('INTEGRATION')).toBe('集成')
    expect(view.getTypeText('UNIT')).toBe('单元')
  })
})
