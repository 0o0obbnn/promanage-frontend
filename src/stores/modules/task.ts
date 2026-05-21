/**
 * 任务状态管理
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useCrudStore } from '@/composables/useCrudStore'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'
import type {
  Task,
  TaskStatus,
  TaskPriority,
  TaskColumn,
  TaskQueryParams,
  TaskFormData,
  TaskViewMode,
  TaskGroupBy,
  TaskStats,
  Sprint,
  TaskComment,
  SubTask,
  SprintCreateRequest,
  SubTaskCreateRequest
} from '@/types/task'
import type { PageResult } from '@/types/global'
import * as taskApi from '@/api/modules/task'
import { telemetry, EventName } from '@/services/telemetry'

const TaskStatusValue = {
  TODO: 'todo' as TaskStatus,
  IN_PROGRESS: 'in_progress' as TaskStatus,
  TESTING: 'testing' as TaskStatus,
  DONE: 'done' as TaskStatus,
  CLOSED: 'closed' as TaskStatus,
  CANCELLED: 'cancelled' as TaskStatus
}

export const useTaskStore = defineStore('task', () => {
  // Generic CRUD state (list, current, loading, pagination, queryParams)
  const crud = useCrudStore<Task, TaskQueryParams>({
    keyword: '',
    projectId: undefined,
    sprintId: undefined,
    status: undefined,
    priority: undefined,
    assigneeId: undefined,
    tags: [],
    sort: 'createdAt',
    order: 'desc'
  }, 50)

  // Domain-specific state
  const kanbanColumns = ref<TaskColumn[]>([
    {
      id: 'todo',
      title: '待处理',
      status: TaskStatusValue.TODO,
      color: '#d9d9d9',
      tasks: [],
      order: 0
    },
    {
      id: 'in_progress',
      title: '进行中',
      status: TaskStatusValue.IN_PROGRESS,
      color: '#1890ff',
      tasks: [],
      order: 1
    },
    {
      id: 'testing',
      title: '测试中',
      status: TaskStatusValue.TESTING,
      color: '#faad14',
      tasks: [],
      order: 2
    },
    {
      id: 'done',
      title: '已完成',
      status: TaskStatusValue.DONE,
      color: '#52c41a',
      tasks: [],
      order: 3
    }
  ])

  const sprints = ref<Sprint[]>([])
  const currentSprintId = ref<number>()
  const comments = ref<TaskComment[]>([])
  const subtasks = ref<SubTask[]>([])
  const stats = ref<TaskStats | null>(null)
  const tags = ref<string[]>([])

  const dragging = ref(false)
  const draggedTask = ref<Task | null>(null)

  const viewMode = ref<TaskViewMode>('kanban')
  const groupBy = ref<TaskGroupBy>('status')

  const filterParams = ref({
    assignees: [] as number[],
    priorities: [] as TaskPriority[],
    tags: [] as string[]
  })

  // Getters
  const hasTasks = computed(() => crud.list.value.length > 0)
  const todoTasks = computed(() => crud.list.value.filter(t => t.status === TaskStatusValue.TODO))
  const inProgressTasks = computed(() => crud.list.value.filter(t => t.status === TaskStatusValue.IN_PROGRESS))
  const testingTasks = computed(() => crud.list.value.filter(t => t.status === TaskStatusValue.TESTING))
  const doneTasks = computed(() => crud.list.value.filter(t => t.status === TaskStatusValue.DONE))

  const activeSprint = computed(() => sprints.value.find(s => s.status === 'active'))

  /**
   * 获取任务列表
   */
  const fetchTasks = async (params?: Partial<TaskQueryParams>): Promise<Result<PageResult<Task>, string>> => {
    const result = await crud.fetchList(taskApi.getTaskList, params, '获取任务列表失败')
    if (result.success) {
      updateKanbanColumns()
    }
    return result
  }

  /**
   * 获取任务详情
   */
  const fetchTaskDetail = async (id: number): Promise<Result<Task, string>> => {
    try {
      crud.loading.value = true
      const task = await taskApi.getTaskDetail(id)
      crud.current.value = task
      return ok(task)
    } catch (error) {
      console.error('Fetch task detail failed:', error)
      return err('获取任务详情失败')
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 创建任务
   */
  const createTask = async (data: TaskFormData): Promise<Result<Task, string>> => {
    try {
      const task = await taskApi.createTask(data)
      await fetchTasks()
      return ok(task)
    } catch (error) {
      console.error('Create task failed:', error)
      return err('任务创建失败')
    }
  }

  /**
   * 更新任务
   */
  const updateTask = async (id: number, data: Partial<TaskFormData>): Promise<Result<Task, string>> => {
    try {
      const task = await taskApi.updateTask(id, data)

      const index = crud.list.value.findIndex(t => t.id === id)
      if (index !== -1) {
        crud.list.value[index] = task
      }

      if (crud.current.value?.id === id) {
        crud.current.value = task
      }

      updateKanbanColumns()
      return ok(task)
    } catch (error) {
      console.error('Update task failed:', error)
      return err('任务更新失败')
    }
  }

  /**
   * 删除任务
   */
  const deleteTask = async (id: number): Promise<Result<void, string>> => {
    try {
      await taskApi.deleteTask(id)

      crud.list.value = crud.list.value.filter(t => t.id !== id)
      updateKanbanColumns()

      return ok(undefined)
    } catch (error) {
      console.error('Delete task failed:', error)
      return err('任务删除失败')
    }
  }

  /**
   * 批量删除任务
   */
  const batchDeleteTasks = async (ids: number[]): Promise<Result<void, string>> => {
    try {
      await taskApi.batchDeleteTasks(ids)
      await fetchTasks()
      return ok(undefined)
    } catch (error) {
      console.error('Batch delete tasks failed:', error)
      return err('批量删除失败')
    }
  }

  /**
   * 更新任务状态
   */
  const updateTaskStatus = async (id: number, status: TaskStatus): Promise<Result<Task, string>> => {
    try {
      const task = await taskApi.updateTaskStatus(id, status)

      const index = crud.list.value.findIndex(t => t.id === id)
      if (index !== -1) {
        crud.list.value[index] = task
      }

      if (status === 'done') {
        const cycleTimeHours = task.createdAt
          ? Math.round((new Date().getTime() - new Date(task.createdAt).getTime()) / (1000 * 60 * 60))
          : 0
        telemetry.track(EventName.TASK_COMPLETED, { taskId: task.id, cycleTimeHours })
      }

      updateKanbanColumns()
      return ok(task)
    } catch (error) {
      console.error('Update task status failed:', error)
      return err('更新任务状态失败')
    }
  }

  /**
   * 分配任务
   */
  const assignTask = async (id: number, userId: number): Promise<Result<Task, string>> => {
    try {
      const task = await taskApi.assignTask(id, userId)

      const index = crud.list.value.findIndex(t => t.id === id)
      if (index !== -1) {
        crud.list.value[index] = task
      }

      return ok(task)
    } catch (error) {
      console.error('Assign task failed:', error)
      return err('任务分配失败')
    }
  }

  /**
   * 拖拽开始
   */
  const handleDragStart = (task: Task) => {
    dragging.value = true
    draggedTask.value = task
  }

  /**
   * 拖拽结束
   */
  const handleDragEnd = () => {
    dragging.value = false
    draggedTask.value = null
  }

  /**
   * 拖拽到新列
   */
  const handleDrop = async (targetStatus: TaskStatus): Promise<Result<void, string>> => {
    if (!draggedTask.value) return ok(undefined)

    const task = draggedTask.value
    const oldStatus = task.status

    if (oldStatus === targetStatus) {
      handleDragEnd()
      return ok(undefined)
    }

    const result = await updateTaskStatus(task.id, targetStatus)
    handleDragEnd()
    return result.success ? ok(undefined) : err(result.error)
  }

  /**
   * 更新看板列
   */
  const updateKanbanColumns = () => {
    kanbanColumns.value.forEach(column => {
      column.tasks = crud.list.value.filter(task => task.status === column.status)
    })
  }

  /**
   * 获取迭代列表
   */
  const fetchSprints = async (projectId?: number): Promise<Result<Sprint[], string>> => {
    try {
      const result = await taskApi.getSprintList(projectId)
      sprints.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch sprints failed:', error)
      return err('获取迭代列表失败')
    }
  }

  /**
   * 创建迭代
   */
  const createSprint = async (data: SprintCreateRequest): Promise<Result<Sprint, string>> => {
    try {
      const sprint = await taskApi.createSprint(data)
      sprints.value.push(sprint)
      return ok(sprint)
    } catch (error) {
      console.error('Create sprint failed:', error)
      return err('迭代创建失败')
    }
  }

  /**
   * 获取任务评论
   */
  const fetchComments = async (taskId: number): Promise<Result<TaskComment[], string>> => {
    try {
      const result = await taskApi.getTaskComments(taskId)
      comments.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch comments failed:', error)
      return err('获取评论失败')
    }
  }

  /**
   * 添加评论
   */
  const addComment = async (taskId: number, content: string, parentId?: number): Promise<Result<TaskComment, string>> => {
    try {
      const comment = await taskApi.addTaskComment(taskId, { content, parentId })
      comments.value.unshift(comment)
      return ok(comment)
    } catch (error) {
      console.error('Add comment failed:', error)
      return err('评论添加失败')
    }
  }

  /**
   * 删除评论
   */
  const deleteComment = async (taskId: number, commentId: number): Promise<Result<void, string>> => {
    try {
      await taskApi.deleteTaskComment(taskId, commentId)
      comments.value = comments.value.filter(c => c.id !== commentId)
      return ok(undefined)
    } catch (error) {
      console.error('Delete comment failed:', error)
      return err('评论删除失败')
    }
  }

  /**
   * 获取子任务
   */
  const fetchSubTasks = async (taskId: number): Promise<Result<SubTask[], string>> => {
    try {
      const result = await taskApi.getSubTasks(taskId)
      subtasks.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch subtasks failed:', error)
      return err('获取子任务失败')
    }
  }

  /**
   * 创建子任务
   */
  const createSubTask = async (taskId: number, data: SubTaskCreateRequest): Promise<Result<SubTask, string>> => {
    try {
      const subtask = await taskApi.createSubTask(taskId, data)
      subtasks.value.push(subtask)
      return ok(subtask)
    } catch (error) {
      console.error('Create subtask failed:', error)
      return err('子任务创建失败')
    }
  }

  /**
   * 更新子任务
   */
  const updateSubTask = async (id: number, data: Partial<SubTask>): Promise<Result<SubTask, string>> => {
    try {
      const subtask = await taskApi.updateSubTask(id, data)
      const index = subtasks.value.findIndex(s => s.id === id)
      if (index !== -1) {
        subtasks.value[index] = subtask
      }
      return ok(subtask)
    } catch (error) {
      console.error('Update subtask failed:', error)
      return err('子任务更新失败')
    }
  }

  /**
   * 删除子任务
   */
  const deleteSubTask = async (id: number): Promise<Result<void, string>> => {
    try {
      await taskApi.deleteSubTask(id)
      subtasks.value = subtasks.value.filter(s => s.id !== id)
      return ok(undefined)
    } catch (error) {
      console.error('Delete subtask failed:', error)
      return err('子任务删除失败')
    }
  }

  /**
   * 切换子任务完成状态
   */
  const toggleSubTaskComplete = async (id: number, completed: boolean): Promise<Result<SubTask, string>> => {
    try {
      const subtask = await taskApi.toggleSubTaskComplete(id, completed)
      const index = subtasks.value.findIndex(s => s.id === id)
      if (index !== -1) {
        subtasks.value[index] = subtask
      }
      return ok(subtask)
    } catch (error) {
      console.error('Toggle subtask failed:', error)
      return err('更新子任务状态失败')
    }
  }

  /**
   * 获取统计信息
   */
  const fetchStats = async (projectId?: number, sprintId?: number): Promise<Result<TaskStats, string>> => {
    try {
      const result = await taskApi.getTaskStats(projectId, sprintId)
      stats.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch stats failed:', error)
      return err('获取统计信息失败')
    }
  }

  /**
   * 获取标签列表
   */
  const fetchTags = async (projectId?: number): Promise<Result<string[], string>> => {
    try {
      const result = await taskApi.getTaskTags(projectId)
      tags.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch tags failed:', error)
      return err('获取标签失败')
    }
  }

  /**
   * 切换视图模式
   */
  const setViewMode = (mode: TaskViewMode) => {
    viewMode.value = mode
    localStorage.setItem('task_view_mode', mode)
  }

  /**
   * 设置分组方式
   */
  const setGroupBy = (group: TaskGroupBy) => {
    groupBy.value = group
  }

  /**
   * 设置筛选参数
   */
  const setFilterParams = (params: Partial<typeof filterParams.value>) => {
    filterParams.value = { ...filterParams.value, ...params }
  }

  /**
   * 重置筛选参数
   */
  const resetFilterParams = () => {
    filterParams.value = {
      assignees: [],
      priorities: [],
      tags: []
    }
  }

  /**
   * 应用筛选
   */
  const applyFilters = async (): Promise<Result<PageResult<Task>, string>> => {
    const params: Partial<TaskQueryParams> = {}

    if (filterParams.value.assignees.length > 0) {
      params.assigneeIds = [...filterParams.value.assignees]
    }

    if (filterParams.value.priorities.length > 0) {
      params.priorities = [...filterParams.value.priorities] as TaskQueryParams['priorities']
    }

    if (filterParams.value.tags.length > 0) {
      params.tags = filterParams.value.tags
    }

    crud.setQueryParams(params)
    return fetchTasks()
  }

  /**
   * 恢复视图模式
   */
  const restoreViewMode = () => {
    const savedMode = localStorage.getItem('task_view_mode') as TaskViewMode
    if (savedMode) {
      viewMode.value = savedMode
    }
  }

  return {
    // State (from crud + domain-specific)
    taskList: crud.list,
    currentTask: crud.current,
    kanbanColumns,
    sprints,
    currentSprintId,
    comments,
    subtasks,
    stats,
    tags,
    loading: crud.loading,
    dragging,
    draggedTask,
    viewMode,
    groupBy,
    pagination: crud.pagination,
    queryParams: crud.queryParams,
    filterParams,
    // Getters
    hasTasks,
    todoTasks,
    inProgressTasks,
    testingTasks,
    doneTasks,
    activeSprint,
    // Actions
    fetchTasks,
    fetchTaskDetail,
    createTask,
    updateTask,
    deleteTask,
    batchDeleteTasks,
    updateTaskStatus,
    assignTask,
    handleDragStart,
    handleDragEnd,
    handleDrop,
    updateKanbanColumns,
    fetchSprints,
    createSprint,
    fetchComments,
    addComment,
    deleteComment,
    fetchSubTasks,
    createSubTask,
    updateSubTask,
    deleteSubTask,
    toggleSubTaskComplete,
    fetchStats,
    fetchTags,
    setQueryParams: crud.setQueryParams,
    resetQueryParams: () => crud.resetQueryParams({
      keyword: '',
      projectId: undefined,
      sprintId: undefined,
      status: undefined,
      priority: undefined,
      assigneeId: undefined,
      tags: [],
      sort: 'createdAt',
      order: 'desc'
    }),
    setPagination: crud.setPagination,
    setViewMode,
    setGroupBy,
    setFilterParams,
    resetFilterParams,
    applyFilters,
    restoreViewMode
  }
})
