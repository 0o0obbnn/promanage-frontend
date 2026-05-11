import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

vi.mock('@/api/modules/task', () => ({
  getTaskList: vi.fn().mockResolvedValue({
    list: [],
    total: 0,
    page: 1,
    pageSize: 50,
    totalPages: 0
  }),
  getTaskDetail: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  batchDeleteTasks: vi.fn(),
  updateTaskStatus: vi.fn(),
  assignTask: vi.fn(),
  getSprintList: vi.fn().mockResolvedValue([]),
  getTaskComments: vi.fn().mockResolvedValue([]),
  getSubTasks: vi.fn().mockResolvedValue([]),
  getTaskStats: vi.fn().mockResolvedValue({}),
  getTaskTags: vi.fn().mockResolvedValue([])
}))

vi.mock('@/services/notification', () => ({
  showSuccess: vi.fn(),
  showError: vi.fn()
}))

describe('useTaskStore - applyFilters multi-value', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('passes all assignee IDs when multiple selected (not just first)', async () => {
    const { useTaskStore } = await import('../task')
    const taskApi = await import('@/api/modules/task')
    const store = useTaskStore()

    store.setFilterParams({ assignees: [1, 2, 3] })
    await store.applyFilters()

    const callArg = vi.mocked(taskApi.getTaskList).mock.calls[0]?.[0]
    // Should NOT be dropping values — should send all 3
    expect(callArg).toMatchObject({ assigneeIds: [1, 2, 3] })
  })

  it('passes all priorities when multiple selected (not just first)', async () => {
    const { useTaskStore } = await import('../task')
    const taskApi = await import('@/api/modules/task')
    const store = useTaskStore()

    store.setFilterParams({ priorities: ['high', 'medium'] as any })
    await store.applyFilters()

    const callArg = vi.mocked(taskApi.getTaskList).mock.calls[0]?.[0]
    expect(callArg).toMatchObject({ priorities: ['high', 'medium'] })
  })

  it('single assignee still works', async () => {
    const { useTaskStore } = await import('../task')
    const taskApi = await import('@/api/modules/task')
    const store = useTaskStore()

    store.setFilterParams({ assignees: [5] })
    await store.applyFilters()

    const callArg = vi.mocked(taskApi.getTaskList).mock.calls[0]?.[0]
    expect(callArg).toMatchObject({ assigneeIds: [5] })
  })
})
