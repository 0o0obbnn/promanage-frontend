/**
 * View controller for project/index.vue
 * Consolidates project list UI state, filters, view toggle, table config, and event handlers.
 */
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { message, Modal } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import { useRouter } from 'vue-router'
import { useProjectStore } from '@/stores/modules/project'
import type { Project, ProjectStatus, ProjectPriority } from '@/types/project'
import { getProjectStatusText as getStatusText, getProjectPriorityText as getPriorityText } from '@/utils/display'

export function useProjectView() {
  const projectStore = useProjectStore()
  const router = useRouter()

  const { projectList, loading, pagination, hasProjects } = storeToRefs(projectStore)

  // Local UI state
  const searchKeyword = ref('')
  const filterStatus = ref<ProjectStatus | undefined>(undefined)
  const filterPriority = ref<ProjectPriority | undefined>(undefined)
  const sortField = ref('updatedAt')
  const sortOrder = ref<'asc' | 'desc'>('desc')
  const viewMode = ref<'grid' | 'list'>('grid')
  const formModalVisible = ref(false)
  const editingProject = ref<Project | null>(null)

  // Table columns
  const columns: TableColumnsType = [
    { title: '项目名称', key: 'name', dataIndex: 'name', width: 260 },
    { title: '状态', key: 'status', dataIndex: 'status', width: 110 },
    { title: '优先级', key: 'priority', dataIndex: 'priority', width: 90 },
    { title: '进度', key: 'progress', dataIndex: 'progress', width: 160 },
    { title: '成员', key: 'memberCount', dataIndex: 'memberCount', width: 70 },
    { title: '任务', key: 'taskCount', dataIndex: 'taskCount', width: 70 },
    { title: '更新时间', key: 'updatedAt', dataIndex: 'updatedAt', width: 170 },
    { title: '操作', key: 'action', width: 180, fixed: 'right' }
  ]

  // Data loading
  const fetchProjects = async () => {
    await projectStore.fetchProjects({
      keyword: searchKeyword.value,
      status: filterStatus.value,
      priority: filterPriority.value,
      sort: sortField.value as any,
      order: sortOrder.value
    })
  }

  // Event handlers
  const handleSearch = () => {
    pagination.value.page = 1
    fetchProjects()
  }

  const handleFilterChange = () => {
    pagination.value.page = 1
    fetchProjects()
  }

  const handleSortChange = () => {
    fetchProjects()
  }

  const handlePageChange = (page: number) => {
    projectStore.setPagination(page)
    fetchProjects()
  }

  const handlePageSizeChange = (_current: number, size: number) => {
    projectStore.setPagination(1, size)
    fetchProjects()
  }

  const handleCreateProject = () => {
    editingProject.value = null
    formModalVisible.value = true
  }

  const handleProjectClick = (project: Project) => {
    router.push(`/projects/${project.id}`)
  }

  const handleEditProject = (project: Project) => {
    editingProject.value = project
    formModalVisible.value = true
  }

  const handleDeleteProject = async (project: Project) => {
    const result = await projectStore.deleteProjectById(project.id)
    if (result.success) {
      message.success('项目删除成功')
      fetchProjects()
    } else {
      message.error(result.error)
    }
  }

  const handleArchiveProject = async (project: Project) => {
    Modal.confirm({
      title: '确认归档',
      content: '确定要归档这个项目吗?归档后可以恢复。',
      onOk: async () => {
        const result = await projectStore.archiveProjectById(project.id)
        if (result.success) {
          message.success('项目已归档')
          fetchProjects()
        } else {
          message.error(result.error)
        }
      }
    })
  }

  const handleRestoreProject = async (project: Project) => {
    const result = await projectStore.restoreProjectById(project.id)
    if (result.success) {
      message.success('项目已恢复')
      fetchProjects()
    } else {
      message.error(result.error)
    }
  }

  const handleFormSuccess = () => {
    formModalVisible.value = false
    fetchProjects()
  }

  onMounted(() => {
    fetchProjects()
  })

  return {
    // Store refs
    projectList,
    loading,
    pagination,
    hasProjects,
    // Local state
    searchKeyword,
    filterStatus,
    filterPriority,
    sortField,
    sortOrder,
    viewMode,
    formModalVisible,
    editingProject,
    columns,
    // Actions
    fetchProjects,
    handleSearch,
    handleFilterChange,
    handleSortChange,
    handlePageChange,
    handlePageSizeChange,
    handleCreateProject,
    handleProjectClick,
    handleEditProject,
    handleDeleteProject,
    handleArchiveProject,
    handleRestoreProject,
    handleFormSuccess,
    // Utilities
    getStatusText,
    getPriorityText
  }
}
