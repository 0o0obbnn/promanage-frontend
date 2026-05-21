import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { ref } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { message, Modal } from 'ant-design-vue'
import dayjs from 'dayjs'
import { useChangeView } from '../useChangeView'
import { useChangeStore } from '@/stores/modules/change'
import type { ChangeRequest } from '@/types/change'

vi.mock('@/stores/modules/change')
vi.mock('ant-design-vue', async () => {
  const actual = await vi.importActual<typeof import('ant-design-vue')>('ant-design-vue')
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    },
    Modal: {
      confirm: vi.fn(({ onOk }: { onOk?: () => void | Promise<void> }) => {
        if (onOk) {
          onOk()
        }
      })
    }
  }
})

describe('useChangeView', () => {
  let mockStore: any

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    mockStore = {
      changes: ref([]),
      statistics: ref(null),
      loading: ref(false),
      fetchChanges: vi.fn().mockResolvedValue({ pagination: { total: 0 } }),
      fetchStatistics: vi.fn().mockResolvedValue({}),
      approveChange: vi.fn(),
      implementChange: vi.fn(),
      completeChange: vi.fn()
    }

    vi.mocked(useChangeStore).mockReturnValue(mockStore)
  })

  it('should expose store refs', () => {
    const view = useChangeView()
    expect(view.changes).toBeDefined()
    expect(view.loading).toBeDefined()
    expect(view.stats).toBeDefined()
  })

  it('should have correct default local state', () => {
    const view = useChangeView()
    expect(view.searchKeyword.value).toBe('')
    expect(view.filterStatus.value).toBeUndefined()
    expect(view.filterType.value).toBeUndefined()
    expect(view.filterPriority.value).toBeUndefined()
    expect(view.pagination.page).toBe(1)
    expect(view.pagination.pageSize).toBe(12)
    expect(view.pagination.total).toBe(0)
  })

  it('handleSearch should reset page and call fetchChanges with query params', () => {
    const view = useChangeView()
    view.searchKeyword.value = 'keyword'
    view.filterStatus.value = 'PENDING' as any
    view.filterType.value = 'FEATURE' as any
    view.filterPriority.value = 'HIGH' as any
    view.pagination.page = 3

    view.handleSearch()

    expect(view.pagination.page).toBe(1)
    expect(mockStore.fetchChanges).toHaveBeenCalledWith({
      keyword: 'keyword',
      status: 'PENDING',
      type: 'FEATURE',
      priority: 'HIGH',
      page: 1,
      pageSize: 12
    })
  })

  it('handleFilterChange should reset page and fetch data', async () => {
    const view = useChangeView()
    view.pagination.page = 5

    view.handleFilterChange()
    await flushPromises()

    expect(view.pagination.page).toBe(1)
    expect(mockStore.fetchChanges).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handlePageChange should update page and fetch data', async () => {
    const view = useChangeView()

    view.handlePageChange(4)
    await flushPromises()

    expect(view.pagination.page).toBe(4)
    expect(mockStore.fetchChanges).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('handlePageSizeChange should update pageSize, reset page and fetch data', async () => {
    const view = useChangeView()

    view.handlePageSizeChange(1, 24)
    await flushPromises()

    expect(view.pagination.pageSize).toBe(24)
    expect(view.pagination.page).toBe(1)
    expect(mockStore.fetchChanges).toHaveBeenCalled()
    expect(mockStore.fetchStatistics).toHaveBeenCalled()
  })

  it('openDetail should set selectedChange and show detail', () => {
    const view = useChangeView()
    const change = { id: 1, title: 'Test' } as ChangeRequest

    view.openDetail(change)

    expect(view.selectedChange.value).toEqual(change)
    expect(view.detailVisible.value).toBe(true)
  })

  it('handleApprove should open modal and setup initial state', () => {
    const view = useChangeView()
    const change = { id: 1, title: 'Approve Me' } as ChangeRequest

    view.handleApprove(change)

    expect(view.approvingChange.value).toEqual(change)
    expect(view.approvalStatus.value).toBe('APPROVED')
    expect(view.approvalComment.value).toBe('')
    expect(view.approvalModalVisible.value).toBe(true)
  })

  it('submitApproval should call store and show success message on approval success', async () => {
    mockStore.approveChange.mockResolvedValue({ success: true })
    const view = useChangeView()
    const change = { id: 1, title: 'Approve Me' } as ChangeRequest

    view.handleApprove(change)
    view.approvalStatus.value = 'APPROVED'
    view.approvalComment.value = 'Looks good'

    await view.submitApproval()

    expect(mockStore.approveChange).toHaveBeenCalledWith(1, 'APPROVED', 'Looks good')
    expect(message.success).toHaveBeenCalledWith('审批提交成功')
    expect(view.approvalModalVisible.value).toBe(false)
    expect(mockStore.fetchChanges).toHaveBeenCalled()
  })

  it('submitApproval should show error message on failure', async () => {
    mockStore.approveChange.mockResolvedValue({ success: false, error: '审批失败' })
    const view = useChangeView()
    const change = { id: 1, title: 'Approve Me' } as ChangeRequest

    view.handleApprove(change)
    view.approvalStatus.value = 'REJECTED'
    view.approvalComment.value = 'Not good'

    await view.submitApproval()

    expect(mockStore.approveChange).toHaveBeenCalledWith(1, 'REJECTED', 'Not good')
    expect(message.error).toHaveBeenCalledWith('审批失败')
    expect(view.approvalModalVisible.value).toBe(true)
  })

  it('handleImplement should call store and show success message', async () => {
    mockStore.implementChange.mockResolvedValue({ success: true })
    const view = useChangeView()
    const change = { id: 2, title: 'Implement Me' } as ChangeRequest

    await view.handleImplement(change)

    expect(Modal.confirm).toHaveBeenCalled()
    expect(mockStore.implementChange).toHaveBeenCalledWith(2)
    expect(message.success).toHaveBeenCalledWith('变更已开始实施')
    expect(mockStore.fetchChanges).toHaveBeenCalled()
  })

  it('handleComplete should call store and show success message', async () => {
    mockStore.completeChange.mockResolvedValue({ success: true })
    const view = useChangeView()
    const change = { id: 3, title: 'Complete Me' } as ChangeRequest

    await view.handleComplete(change)

    expect(Modal.confirm).toHaveBeenCalled()
    expect(mockStore.completeChange).toHaveBeenCalledWith(3)
    expect(message.success).toHaveBeenCalledWith('变更已完成')
    expect(mockStore.fetchChanges).toHaveBeenCalled()
  })

  it('statusText should return correct text for all statuses', () => {
    const view = useChangeView()
    expect(view.statusText('DRAFT')).toBe('草稿')
    expect(view.statusText('PENDING')).toBe('待审批')
    expect(view.statusText('REVIEWING')).toBe('审核中')
    expect(view.statusText('APPROVED')).toBe('已批准')
    expect(view.statusText('REJECTED')).toBe('已拒绝')
    expect(view.statusText('IMPLEMENTING')).toBe('实施中')
    expect(view.statusText('COMPLETED')).toBe('已完成')
    expect(view.statusText('CANCELLED')).toBe('已取消')
    expect(view.statusText('UNKNOWN')).toBe('UNKNOWN')
  })

  it('priorityText should return correct text for all priorities', () => {
    const view = useChangeView()
    expect(view.priorityText('LOW')).toBe('低')
    expect(view.priorityText('MEDIUM')).toBe('中')
    expect(view.priorityText('HIGH')).toBe('高')
    expect(view.priorityText('CRITICAL')).toBe('紧急')
    expect(view.priorityText('UNKNOWN')).toBe('UNKNOWN')
  })

  it('typeText should return correct text for all types', () => {
    const view = useChangeView()
    expect(view.typeText('FEATURE')).toBe('功能')
    expect(view.typeText('BUGFIX')).toBe('修复')
    expect(view.typeText('OPTIMIZATION')).toBe('优化')
    expect(view.typeText('REFACTOR')).toBe('重构')
    expect(view.typeText('CONFIG')).toBe('配置')
    expect(view.typeText('OTHER')).toBe('其他')
    expect(view.typeText('UNKNOWN')).toBe('UNKNOWN')
  })

  it('truncate should truncate long text', () => {
    const view = useChangeView()
    expect(view.truncate('hello world', 5)).toBe('hello...')
    expect(view.truncate('hi', 5)).toBe('hi')
  })

  it('formatDate should format date correctly', () => {
    const view = useChangeView()
    const result = view.formatDate('2024-01-15')
    expect(result).toBe(dayjs('2024-01-15').format('YYYY-MM-DD HH:mm:ss'))
  })
})
