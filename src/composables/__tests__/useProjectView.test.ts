import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { useProjectView } from '../useProjectView'
import { useProjectStore } from '@/stores/modules/project'
import type { Project } from '@/types/project'

vi.mock('@/stores/modules/project')
vi.mock('@/utils/display', () => ({
  getProjectStatusText: vi.fn((status: any) => {
    const map: Record<any, string> = {
      0: '规划中', 1: '进行中', 2: '已完成', 3: '已归档', 4: '已暂停',
      PLANNING: '规划中', ACTIVE: '进行中', COMPLETED: '已完成',
      ARCHIVED: '已归档', PAUSED: '已暂停'
    }
    return map[status] || '未知'
  }),
  getProjectPriorityText: vi.fn((priority: any) => {
    const map: Record<any, string> = { 0: '低', 1: '中', 2: '高', 3: '紧急' }
    return map[priority] || '普通'
  })
}))
vi.mock('vue-router', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn()
  }))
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

describe('useProjectView', () => {
  let mockStore: any
  let routerPush: ReturnType<typeof vi.fn>

  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()

    routerPush = vi.fn()
    vi.mocked(useRouter).mockReturnValue({ push: routerPush } as any)

    mockStore = {
      projectList: ref([]),
      loading: ref(false),
      pagination: ref({ page: 1, pageSize: 20, total: 0 }),
      hasProjects: computed(() => mockStore.projectList.value.length > 0),
      fetchProjects: vi.fn(),
      setPagination: vi.fn(),
      deleteProjectById: vi.fn(),
      archiveProjectById: vi.fn(),
      restoreProjectById: vi.fn()
    }

    vi.mocked(useProjectStore).mockReturnValue(mockStore)
  })

  it('should expose store refs', () => {
    const view = useProjectView()
    expect(view.projectList).toBeDefined()
    expect(view.loading).toBeDefined()
    expect(view.pagination).toBeDefined()
    expect(view.hasProjects).toBeDefined()
  })

  it('should have correct default local state', () => {
    const view = useProjectView()
    expect(view.searchKeyword.value).toBe('')
    expect(view.filterStatus.value).toBeUndefined()
    expect(view.filterPriority.value).toBeUndefined()
    expect(view.sortField.value).toBe('updatedAt')
    expect(view.sortOrder.value).toBe('desc')
    expect(view.viewMode.value).toBe('grid')
  })

  it('handleSearch should build correct query params and call fetchProjects', () => {
    const view = useProjectView()
    mockStore.pagination.value.page = 2
    view.searchKeyword.value = 'test'
    view.filterStatus.value = 1
    view.filterPriority.value = 2
    view.sortField.value = 'name'
    view.sortOrder.value = 'asc'

    view.handleSearch()

    expect(mockStore.pagination.value.page).toBe(1)
    expect(mockStore.fetchProjects).toHaveBeenCalledWith({
      keyword: 'test',
      status: 1,
      priority: 2,
      sort: 'name',
      order: 'asc'
    })
  })

  it('handleFilterChange should reset page and fetch', () => {
    const view = useProjectView()
    mockStore.pagination.value.page = 3
    view.filterStatus.value = 2

    view.handleFilterChange()

    expect(mockStore.pagination.value.page).toBe(1)
    expect(mockStore.fetchProjects).toHaveBeenCalled()
  })

  it('handleSortChange should fetch with current params', () => {
    const view = useProjectView()
    view.sortField.value = 'progress'
    view.sortOrder.value = 'asc'

    view.handleSortChange()

    expect(mockStore.fetchProjects).toHaveBeenCalledWith({
      keyword: '',
      status: undefined,
      priority: undefined,
      sort: 'progress',
      order: 'asc'
    })
  })

  it('handlePageChange should call setPagination and fetch', () => {
    const view = useProjectView()
    view.handlePageChange(2)
    expect(mockStore.setPagination).toHaveBeenCalledWith(2)
    expect(mockStore.fetchProjects).toHaveBeenCalled()
  })

  it('handlePageSizeChange should call setPagination and fetch', () => {
    const view = useProjectView()
    view.handlePageSizeChange(1, 50)
    expect(mockStore.setPagination).toHaveBeenCalledWith(1, 50)
    expect(mockStore.fetchProjects).toHaveBeenCalled()
  })

  it('handleCreateProject should reset editingProject and show modal', () => {
    const view = useProjectView()
    view.editingProject.value = { id: 1 } as Project
    view.handleCreateProject()
    expect(view.editingProject.value).toBeNull()
    expect(view.formModalVisible.value).toBe(true)
  })

  it('handleEditProject should set editingProject and show modal', () => {
    const view = useProjectView()
    const project = { id: 1, name: 'Test Project' } as Project
    view.handleEditProject(project)
    expect(view.editingProject.value).toEqual(project)
    expect(view.formModalVisible.value).toBe(true)
  })

  it('handleProjectClick should navigate to correct route', () => {
    const view = useProjectView()
    const project = { id: 42 } as Project
    view.handleProjectClick(project)
    expect(routerPush).toHaveBeenCalledWith('/projects/42')
  })

  it('handleDeleteProject should call store and show success message', async () => {
    mockStore.deleteProjectById.mockResolvedValue({ success: true })
    const view = useProjectView()
    const project = { id: 1 } as Project

    await view.handleDeleteProject(project)

    expect(mockStore.deleteProjectById).toHaveBeenCalledWith(1)
    expect(message.success).toHaveBeenCalledWith('项目删除成功')
    expect(mockStore.fetchProjects).toHaveBeenCalled()
  })

  it('handleDeleteProject should show error message on failure', async () => {
    mockStore.deleteProjectById.mockResolvedValue({ success: false, error: '删除失败' })
    const view = useProjectView()
    const project = { id: 1 } as Project

    await view.handleDeleteProject(project)

    expect(mockStore.deleteProjectById).toHaveBeenCalledWith(1)
    expect(message.error).toHaveBeenCalledWith('删除失败')
  })

  it('handleArchiveProject should call store and show success message', async () => {
    mockStore.archiveProjectById.mockResolvedValue({ success: true })
    const view = useProjectView()
    const project = { id: 1 } as Project

    await view.handleArchiveProject(project)

    expect(Modal.confirm).toHaveBeenCalled()
    expect(mockStore.archiveProjectById).toHaveBeenCalledWith(1)
    expect(message.success).toHaveBeenCalledWith('项目已归档')
    expect(mockStore.fetchProjects).toHaveBeenCalled()
  })

  it('handleArchiveProject should show error message on failure', async () => {
    mockStore.archiveProjectById.mockResolvedValue({ success: false, error: '归档失败' })
    const view = useProjectView()
    const project = { id: 1 } as Project

    await view.handleArchiveProject(project)

    expect(Modal.confirm).toHaveBeenCalled()
    expect(mockStore.archiveProjectById).toHaveBeenCalledWith(1)
    expect(message.error).toHaveBeenCalledWith('归档失败')
  })

  it('handleRestoreProject should call store and show success message', async () => {
    mockStore.restoreProjectById.mockResolvedValue({ success: true })
    const view = useProjectView()
    const project = { id: 1 } as Project

    await view.handleRestoreProject(project)

    expect(mockStore.restoreProjectById).toHaveBeenCalledWith(1)
    expect(message.success).toHaveBeenCalledWith('项目已恢复')
    expect(mockStore.fetchProjects).toHaveBeenCalled()
  })

  it('handleRestoreProject should show error message on failure', async () => {
    mockStore.restoreProjectById.mockResolvedValue({ success: false, error: '恢复失败' })
    const view = useProjectView()
    const project = { id: 1 } as Project

    await view.handleRestoreProject(project)

    expect(mockStore.restoreProjectById).toHaveBeenCalledWith(1)
    expect(message.error).toHaveBeenCalledWith('恢复失败')
  })

  it('getStatusText should return correct text for all statuses', () => {
    const view = useProjectView()
    expect(view.getStatusText(0)).toBe('规划中')
    expect(view.getStatusText(1)).toBe('进行中')
    expect(view.getStatusText(2)).toBe('已完成')
    expect(view.getStatusText(3)).toBe('已归档')
    expect(view.getStatusText(4)).toBe('已暂停')
    expect(view.getStatusText('PLANNING')).toBe('规划中')
    expect(view.getStatusText('ACTIVE')).toBe('进行中')
    expect(view.getStatusText('COMPLETED')).toBe('已完成')
    expect(view.getStatusText('ARCHIVED')).toBe('已归档')
    expect(view.getStatusText('PAUSED')).toBe('已暂停')
    expect(view.getStatusText(99)).toBe('未知')
  })

  it('getPriorityText should return correct text for all priorities', () => {
    const view = useProjectView()
    expect(view.getPriorityText(0)).toBe('低')
    expect(view.getPriorityText(1)).toBe('中')
    expect(view.getPriorityText(2)).toBe('高')
    expect(view.getPriorityText(3)).toBe('紧急')
    expect(view.getPriorityText(99 as any)).toBe('普通')
  })
})
