/**
 * View controller for task/index.vue
 * Consolidates task board UI state, view mode, filters, sprint selection, and event handlers.
 */
import { ref, computed, onMounted } from 'vue'
import { message, Modal } from 'ant-design-vue'
import { useTaskStore } from '@/stores/modules/task'
import type { Task, TaskStatus, GanttTask } from '@/types/task'

export function useTaskView() {
  const taskStore = useTaskStore()

  // Store bindings (computed read/write)
  const viewMode = computed({
    get: () => taskStore.viewMode,
    set: (value) => taskStore.setViewMode(value)
  })

  const groupBy = computed({
    get: () => taskStore.groupBy,
    set: (value) => taskStore.setGroupBy(value)
  })

  const loading = computed(() => taskStore.loading)
  const sprints = computed(() => taskStore.sprints)
  const stats = computed(() => taskStore.stats)
  const filterParams = computed(() => taskStore.filterParams)

  // Local UI state
  const currentSprintId = ref<number>()
  const selectedTaskId = ref<number>()
  const detailVisible = ref(false)
  const formVisible = ref(false)
  const editingTask = ref<Task | null>(null)
  const defaultStatus = ref<TaskStatus>()

  // Mock team members
  const teamMembers = ref([
    { id: 1, name: '张三', avatar: '' },
    { id: 2, name: '李四', avatar: '' },
    { id: 3, name: '王五', avatar: '' }
  ])

  onMounted(async () => {
    taskStore.restoreViewMode()
    await Promise.all([
      taskStore.fetchTasks(),
      taskStore.fetchSprints(),
      taskStore.fetchStats(),
      taskStore.fetchTags()
    ])
    const activeSprint = taskStore.activeSprint
    if (activeSprint) {
      currentSprintId.value = activeSprint.id
    }
  })

  const handleSprintChange = async (sprintId: number) => {
    taskStore.setQueryParams({ sprintId })
    await taskStore.fetchTasks()
    await taskStore.fetchStats(undefined, sprintId)
  }

  const handleManageSprints = () => {
    message.info('管理迭代功能开发中')
  }

  const handleGroupByChange = () => {}

  const handleApplyFilters = async () => {
    await taskStore.applyFilters()
  }

  const handleResetFilters = async () => {
    taskStore.resetFilterParams()
    taskStore.resetQueryParams()
    await taskStore.fetchTasks()
  }

  const handleCreateTask = (status?: TaskStatus) => {
    editingTask.value = null
    defaultStatus.value = status
    formVisible.value = true
  }

  const handleOpenTask = (task: Task) => {
    selectedTaskId.value = task.id
    detailVisible.value = true
  }

  const handleGanttTaskClick = (task: GanttTask) => {
    selectedTaskId.value = task.id
    detailVisible.value = true
  }

  const handleEditTask = (task: Task) => {
    editingTask.value = task
    formVisible.value = true
    detailVisible.value = false
  }

  const handleDeleteTask = (task: Task) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除任务"${task.title}"吗？`,
      onOk: async () => {
        const result = await taskStore.deleteTask(task.id)
        if (result.success) {
          message.success('任务删除成功')
          detailVisible.value = false
        } else {
          message.error(result.error)
        }
      }
    })
  }

  const handleCloseDetail = () => {
    detailVisible.value = false
    selectedTaskId.value = undefined
  }

  const handleFormSuccess = async () => {
    await taskStore.fetchTasks()
    await taskStore.fetchStats()
    editingTask.value = null
  }

  const handleFormCancel = () => {
    editingTask.value = null
  }

  return {
    // Store bindings
    viewMode,
    groupBy,
    loading,
    sprints,
    stats,
    filterParams,
    // Local state
    currentSprintId,
    selectedTaskId,
    detailVisible,
    formVisible,
    editingTask,
    defaultStatus,
    teamMembers,
    // Actions
    handleSprintChange,
    handleManageSprints,
    handleGroupByChange,
    handleApplyFilters,
    handleResetFilters,
    handleCreateTask,
    handleOpenTask,
    handleGanttTaskClick,
    handleEditTask,
    handleDeleteTask,
    handleCloseDetail,
    handleFormSuccess,
    handleFormCancel
  }
}
