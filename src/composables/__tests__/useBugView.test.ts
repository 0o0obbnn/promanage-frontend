import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { ref } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { message } from 'ant-design-vue'
import { useBugView } from '../useBugView'
import { useTestStore } from '@/stores/modules/test'
import type { Bug } from '@/types/test'

vi.mock('@/stores/modules/test')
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

describe('useBugView', () => {
  let mockStore: any

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    mockStore = {
      bugList: ref([]),
      loading: ref(false),
      bugPagination: ref({ page: 1, pageSize: 20, total: 0 }),
      statistics: ref(null),
      fetchBugs: vi.fn().mockResolvedValue({}),
      fetchStatistics: vi.fn().mockResolvedValue({}),
      setBugQueryParams: vi.fn(),
      resetBugQueryParams: vi.fn(),
      setBugPagination: vi.fn(),
      updateBugStatus: vi.fn()
    }

    vi.mocked(useTestStore).mockReturnValue(mockStore)
  })

  it('should expose store refs', () => {
    const view = useBugView()
    expect(view.bugList).toBeDefined()
    expect(view.loading).toBeDefined()
    expect(view.pagination).toBeDefined()
    expect(view.statistics).toBeDefined()
  })

  it('should have correct default local state', () => {
    const view = useBugView()
    expect(view.viewMode.value).toBe('list')
    expect(view.queryParams.value).toEqual({
      keyword: '',
      status: undefined,
      severity: undefined,
      priority: undefined
    })
    expect(view.formModalVisible.value).toBe(false)
    expect(view.detailDrawerVisible.value).toBe(false)
    expect(view.currentEditBug.value).toBeNull()
    expect(view.currentBugId.value).toBeNull()
  })

  it('handleSearch should set query params, reset page and load data', async () => {
    const view = useBugView()
    view.queryParams.value = {
      keyword: 'crash',
      status: 'OPEN' as any,
      severity: 'CRITICAL' as any,
      priority: 'HIGH' as any
    }

    view.handleSearch()
    await flushPromises()

    expect(mockStore.setBugQueryParams).toHaveBeenCalledWith(view.queryParams.value)
    expect(mockStore.setBugPagination).toHaveBeenCalledWith(1)
    expect(mockStore.fetchBugs).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handleReset should reset query params and load data', async () => {
    const view = useBugView()
    view.queryParams.value = {
      keyword: 'crash',
      status: 'OPEN' as any,
      severity: 'CRITICAL' as any,
      priority: 'HIGH' as any
    }

    view.handleReset()
    await flushPromises()

    expect(view.queryParams.value).toEqual({
      keyword: '',
      status: undefined,
      severity: undefined,
      priority: undefined
    })
    expect(mockStore.resetBugQueryParams).toHaveBeenCalled()
    expect(mockStore.setBugPagination).toHaveBeenCalledWith(1)
    expect(mockStore.fetchBugs).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handlePaginationChange should update pagination and load data', async () => {
    const view = useBugView()

    view.handlePaginationChange(3, 50)
    await flushPromises()

    expect(mockStore.setBugPagination).toHaveBeenCalledWith(3, 50)
    expect(mockStore.fetchBugs).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handleTableChange should update pagination and query params with sort', async () => {
    const view = useBugView()
    const pag = { current: 2, pageSize: 50 }
    const sorter = { field: 'severity', order: 'ascend' }

    view.handleTableChange(pag as any, {} as any, sorter as any)
    await flushPromises()

    expect(mockStore.setBugPagination).toHaveBeenCalledWith(2, 50)
    expect(mockStore.setBugQueryParams).toHaveBeenCalledWith({
      sort: 'severity',
      order: 'asc'
    })
    expect(mockStore.fetchBugs).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handleTableChange should not set sort when sorter has no field', async () => {
    const view = useBugView()
    const pag = { current: 1, pageSize: 20 }
    const sorter = {}

    view.handleTableChange(pag as any, {} as any, sorter as any)
    await flushPromises()

    expect(mockStore.setBugPagination).toHaveBeenCalledWith(1, 20)
    expect(mockStore.setBugQueryParams).not.toHaveBeenCalled()
    expect(mockStore.fetchBugs).toHaveBeenCalled()
  })

  it('handleCreate should reset currentEditBug and show form modal', () => {
    const view = useBugView()
    view.currentEditBug.value = { id: 1 } as Bug

    view.handleCreate()

    expect(view.currentEditBug.value).toBeNull()
    expect(view.formModalVisible.value).toBe(true)
  })

  it('handleEdit should set currentEditBug and show form modal, hide detail drawer', () => {
    const view = useBugView()
    view.detailDrawerVisible.value = true
    const bug = { id: 2, title: 'Bug' } as Bug

    view.handleEdit(bug)

    expect(view.currentEditBug.value).toEqual(bug)
    expect(view.formModalVisible.value).toBe(true)
    expect(view.detailDrawerVisible.value).toBe(false)
  })

  it('handleViewDetail should set currentBugId and show detail drawer', () => {
    const view = useBugView()
    const bug = { id: 5, title: 'Detail' } as Bug

    view.handleViewDetail(bug)

    expect(view.currentBugId.value).toBe(5)
    expect(view.detailDrawerVisible.value).toBe(true)
  })

  it('handleStatusChange should call store and show success message', async () => {
    mockStore.updateBugStatus.mockResolvedValue({ success: true })
    const view = useBugView()
    const bug = { id: 10 } as Bug

    await view.handleStatusChange(bug, 'RESOLVED')

    expect(mockStore.updateBugStatus).toHaveBeenCalledWith(10, 'RESOLVED')
    expect(message.success).toHaveBeenCalledWith('缺陷状态更新成功')
  })

  it('handleStatusChange should show error message on failure', async () => {
    mockStore.updateBugStatus.mockResolvedValue({ success: false, error: '更新失败' })
    const view = useBugView()
    const bug = { id: 10 } as Bug

    await view.handleStatusChange(bug, 'RESOLVED')

    expect(mockStore.updateBugStatus).toHaveBeenCalledWith(10, 'RESOLVED')
    expect(message.error).toHaveBeenCalledWith('更新失败')
  })

  it('handleExport should show info message', () => {
    const view = useBugView()
    view.handleExport()
    expect(message.info).toHaveBeenCalledWith('导出功能开发中...')
  })

  it('handleFormSuccess should hide modal and load data', async () => {
    const view = useBugView()
    view.formModalVisible.value = true

    view.handleFormSuccess()
    await flushPromises()

    expect(view.formModalVisible.value).toBe(false)
    expect(mockStore.fetchBugs).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('getSeverityColor should return correct colors', () => {
    const view = useBugView()
    expect(view.getSeverityColor('BLOCKER' as any)).toBe('red')
    expect(view.getSeverityColor('CRITICAL' as any)).toBe('red')
    expect(view.getSeverityColor('MAJOR' as any)).toBe('orange')
    expect(view.getSeverityColor('MINOR' as any)).toBe('blue')
    expect(view.getSeverityColor('TRIVIAL' as any)).toBe('default')
  })

  it('getSeverityText should return correct texts', () => {
    const view = useBugView()
    expect(view.getSeverityText('BLOCKER' as any)).toBe('阻塞')
    expect(view.getSeverityText('CRITICAL' as any)).toBe('严重')
    expect(view.getSeverityText('MAJOR' as any)).toBe('主要')
    expect(view.getSeverityText('MINOR' as any)).toBe('次要')
    expect(view.getSeverityText('TRIVIAL' as any)).toBe('轻微')
  })

  it('getPriorityColor should return correct colors from display utils', () => {
    const view = useBugView()
    expect(view.getPriorityColor('CRITICAL' as any)).toBe('red')
    expect(view.getPriorityColor('HIGH' as any)).toBe('orange')
    expect(view.getPriorityColor('MEDIUM' as any)).toBe('blue')
    expect(view.getPriorityColor('LOW' as any)).toBe('default')
  })

  it('getPriorityText should return correct texts from display utils', () => {
    const view = useBugView()
    expect(view.getPriorityText('CRITICAL' as any)).toBe('紧急')
    expect(view.getPriorityText('HIGH' as any)).toBe('高')
    expect(view.getPriorityText('MEDIUM' as any)).toBe('中')
    expect(view.getPriorityText('LOW' as any)).toBe('低')
  })

  it('getStatusColor should return correct colors', () => {
    const view = useBugView()
    expect(view.getStatusColor('OPEN' as any)).toBe('red')
    expect(view.getStatusColor('IN_PROGRESS' as any)).toBe('orange')
    expect(view.getStatusColor('RESOLVED' as any)).toBe('green')
    expect(view.getStatusColor('CLOSED' as any)).toBe('default')
    expect(view.getStatusColor('REOPENED' as any)).toBe('purple')
  })

  it('getStatusText should return correct texts', () => {
    const view = useBugView()
    expect(view.getStatusText('OPEN' as any)).toBe('待处理')
    expect(view.getStatusText('IN_PROGRESS' as any)).toBe('处理中')
    expect(view.getStatusText('RESOLVED' as any)).toBe('已解决')
    expect(view.getStatusText('CLOSED' as any)).toBe('已关闭')
    expect(view.getStatusText('REOPENED' as any)).toBe('重新打开')
  })
})
