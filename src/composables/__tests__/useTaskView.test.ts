import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { ref } from 'vue'
import { flushPromises } from '@vue/test-utils'
import { message, Modal } from 'ant-design-vue'
import { useTaskView } from '../useTaskView'
import { useTaskStore } from '@/stores/modules/task'
import type { Task } from '@/types/task'

vi.mock('@/stores/modules/task')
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

describe('useTaskView', () => {
  let mockStore: any

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    mockStore = {
      viewMode: 'kanban',
      groupBy: 'status',
      loading: false,
      sprints: ref([]),
      stats: ref(null),
      filterParams: ref({ assignees: [], priorities: [], tags: [] }),
      currentSprintId: ref(undefined),
      activeSprint: ref(undefined),
      dragging: ref(false),
      draggedTask: ref(null),
      fetchTasks: vi.fn().mockResolvedValue({}),
      fetchSprints: vi.fn().mockResolvedValue([]),
      fetchStats: vi.fn().mockResolvedValue({}),
      fetchTags: vi.fn().mockResolvedValue([]),
      restoreViewMode: vi.fn(),
      setQueryParams: vi.fn(),
      setViewMode: vi.fn(),
      setGroupBy: vi.fn(),
      resetFilterParams: vi.fn(),
      resetQueryParams: vi.fn(),
      applyFilters: vi.fn().mockResolvedValue({}),
      deleteTask: vi.fn().mockResolvedValue({ success: true })
    }

    vi.mocked(useTaskStore).mockReturnValue(mockStore)
  })

  it('should expose store bindings correctly', () => {
    const view = useTaskView()
    expect(view.viewMode).toBeDefined()
    expect(view.groupBy).toBeDefined()
    expect(view.loading).toBeDefined()
    expect(view.sprints).toBeDefined()
    expect(view.stats).toBeDefined()
    expect(view.filterParams).toBeDefined()
  })

  it('should have correct default local state', () => {
    const view = useTaskView()
    expect(view.currentSprintId.value).toBeUndefined()
    expect(view.selectedTaskId.value).toBeUndefined()
    expect(view.detailVisible.value).toBe(false)
    expect(view.formVisible.value).toBe(false)
    expect(view.editingTask.value).toBeNull()
    expect(view.defaultStatus.value).toBeUndefined()
    expect(view.teamMembers.value).toHaveLength(3)
  })

  it('viewMode should reflect store viewMode', () => {
    const view = useTaskView()
    expect(view.viewMode.value).toBe('kanban')
  })

  it('groupBy should reflect store groupBy', () => {
    const view = useTaskView()
    expect(view.groupBy.value).toBe('status')
  })

  it('handleSprintChange should set query params and fetch tasks and stats', async () => {
    const view = useTaskView()

    await view.handleSprintChange(42)

    expect(mockStore.setQueryParams).toHaveBeenCalledWith({ sprintId: 42 })
    expect(mockStore.fetchTasks).toHaveBeenCalled()
    expect(mockStore.fetchStats).toHaveBeenCalledWith(undefined, 42)
  })

  it('handleManageSprints should show info message', () => {
    const view = useTaskView()
    view.handleManageSprints()
    expect(message.info).toHaveBeenCalledWith('管理迭代功能开发中')
  })

  it('handleApplyFilters should call store applyFilters', async () => {
    const view = useTaskView()

    await view.handleApplyFilters()

    expect(mockStore.applyFilters).toHaveBeenCalled()
  })

  it('handleResetFilters should reset filters and fetch tasks', async () => {
    const view = useTaskView()

    await view.handleResetFilters()

    expect(mockStore.resetFilterParams).toHaveBeenCalled()
    expect(mockStore.resetQueryParams).toHaveBeenCalled()
    expect(mockStore.fetchTasks).toHaveBeenCalled()
  })

  it('handleCreateTask should reset editingTask, set defaultStatus and show form', () => {
    const view = useTaskView()
    view.editingTask.value = { id: 1 } as Task

    view.handleCreateTask('in_progress' as any)

    expect(view.editingTask.value).toBeNull()
    expect(view.defaultStatus.value).toBe('in_progress')
    expect(view.formVisible.value).toBe(true)
  })

  it('handleOpenTask should set selectedTaskId and show detail', () => {
    const view = useTaskView()
    const task = { id: 5, title: 'Task' } as Task

    view.handleOpenTask(task)

    expect(view.selectedTaskId.value).toBe(5)
    expect(view.detailVisible.value).toBe(true)
  })

  it('handleGanttTaskClick should set selectedTaskId and show detail', () => {
    const view = useTaskView()
    const ganttTask = { id: 7, title: 'Gantt' } as any

    view.handleGanttTaskClick(ganttTask)

    expect(view.selectedTaskId.value).toBe(7)
    expect(view.detailVisible.value).toBe(true)
  })

  it('handleEditTask should set editingTask, show form and hide detail', () => {
    const view = useTaskView()
    view.detailVisible.value = true
    const task = { id: 3, title: 'Edit' } as Task

    view.handleEditTask(task)

    expect(view.editingTask.value).toEqual(task)
    expect(view.formVisible.value).toBe(true)
    expect(view.detailVisible.value).toBe(false)
  })

  it('handleDeleteTask should call store deleteTask and show success', async () => {
    const view = useTaskView()
    view.detailVisible.value = true
    const task = { id: 10, title: 'Delete Me' } as Task

    await view.handleDeleteTask(task)

    expect(Modal.confirm).toHaveBeenCalled()
    expect(mockStore.deleteTask).toHaveBeenCalledWith(10)
    expect(message.success).toHaveBeenCalledWith('任务删除成功')
    expect(view.detailVisible.value).toBe(false)
  })

  it('handleDeleteTask should show error on failure', async () => {
    mockStore.deleteTask.mockResolvedValue({ success: false, error: '删除失败' })
    const view = useTaskView()
    const task = { id: 10, title: 'Delete Me' } as Task

    await view.handleDeleteTask(task)

    expect(mockStore.deleteTask).toHaveBeenCalledWith(10)
    expect(message.error).toHaveBeenCalledWith('删除失败')
  })

  it('handleCloseDetail should hide detail and reset selectedTaskId', () => {
    const view = useTaskView()
    view.detailVisible.value = true
    view.selectedTaskId.value = 5

    view.handleCloseDetail()

    expect(view.detailVisible.value).toBe(false)
    expect(view.selectedTaskId.value).toBeUndefined()
  })

  it('handleFormSuccess should fetch tasks and stats, reset editingTask', async () => {
    const view = useTaskView()
    view.editingTask.value = { id: 1 } as Task

    await view.handleFormSuccess()

    expect(mockStore.fetchTasks).toHaveBeenCalled()
    expect(mockStore.fetchStats).toHaveBeenCalled()
    expect(view.editingTask.value).toBeNull()
  })

  it('handleFormCancel should reset editingTask', () => {
    const view = useTaskView()
    view.editingTask.value = { id: 1 } as Task

    view.handleFormCancel()

    expect(view.editingTask.value).toBeNull()
  })

  it('store should expose kanban-related state', () => {
    const view = useTaskView()
    expect(mockStore.dragging.value).toBe(false)
    expect(mockStore.draggedTask.value).toBeNull()
  })

  it('should set viewMode through computed setter', () => {
    const view = useTaskView()
    view.viewMode.value = 'list' as any
    expect(mockStore.setViewMode).toHaveBeenCalledWith('list')
  })

  it('should set groupBy through computed setter', () => {
    const view = useTaskView()
    view.groupBy.value = 'assignee' as any
    expect(mockStore.setGroupBy).toHaveBeenCalledWith('assignee')
  })
})
