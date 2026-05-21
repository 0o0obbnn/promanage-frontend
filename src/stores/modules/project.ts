/**
 * 项目状态管理
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useCrudStore } from '@/composables/useCrudStore'
import type { Result } from '@/types/result'
import type {
  Project,
  ProjectDetail,
  ProjectQueryParams,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectMember,
  AddProjectMemberRequest,
  UpdateProjectMemberRequest,
  ProjectStatistics
} from '@/types/project'
import {
  getProjectList,
  getProjectDetail,
  createProject,
  updateProject,
  deleteProject,
  archiveProject,
  restoreProject,
  getProjectMembers,
  addProjectMember,
  updateProjectMemberRole,
  removeProjectMember,
  getProjectStatistics,
  checkProjectCode
} from '@/api/modules/project'

export const useProjectStore = defineStore('project', () => {
  // Generic CRUD state (list, current, loading, pagination, queryParams)
  const crud = useCrudStore<Project, ProjectQueryParams>({
    keyword: '',
    status: undefined,
    priority: undefined,
    type: undefined,
    ownerId: undefined,
    sort: 'updatedAt',
    order: 'desc'
  })

  // Domain-specific state
  const projectMembers = ref<ProjectMember[]>([])
  const projectStatistics = ref<ProjectStatistics | null>(null)
  const memberLoading = ref(false)

  // Getters
  const activeProjects = computed(() =>
    crud.list.value.filter(p => p.status === 1)
  )

  const completedProjects = computed(() =>
    crud.list.value.filter(p => p.status === 2)
  )

  const archivedProjects = computed(() =>
    crud.list.value.filter(p => p.status === 3)
  )

  // Actions

  /**
   * 获取项目列表
   */
  const fetchProjects = async (params?: Partial<ProjectQueryParams>) => {
    return crud.fetchList(getProjectList, params, '获取项目列表失败')
  }

  /**
   * 获取项目详情
   */
  const fetchProjectDetail = async (id: number): Promise<Result<ProjectDetail, string>> => {
    try {
      crud.loading.value = true
      const project = await getProjectDetail(id)
      crud.current.value = project as unknown as Project
      return { success: true, data: project }
    } catch (error) {
      console.error('Fetch project detail failed:', error)
      return { success: false, error: '获取项目详情失败' }
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 创建项目
   */
  const createNewProject = async (data: CreateProjectRequest): Promise<Result<Project, string>> => {
    try {
      crud.loading.value = true

      const codeExists = await checkProjectCode(data.code)
      if (codeExists) {
        return { success: false, error: '项目编码已存在' }
      }

      const project = await createProject(data)

      // 刷新项目列表
      await fetchProjects()

      return { success: true, data: project }
    } catch (error) {
      console.error('Create project failed:', error)
      return { success: false, error: '创建项目失败' }
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 更新项目
   */
  const updateProjectInfo = async (id: number, data: UpdateProjectRequest): Promise<Result<Project, string>> => {
    try {
      crud.loading.value = true
      const project = await updateProject(id, data)

      // 更新当前项目
      if (crud.current.value && crud.current.value.id === id) {
        crud.current.value = { ...crud.current.value, ...project }
      }

      // 更新列表中的项目
      const index = crud.list.value.findIndex(p => p.id === id)
      if (index !== -1) {
        crud.list.value[index] = { ...crud.list.value[index], ...project }
      }

      return { success: true, data: project }
    } catch (error) {
      console.error('Update project failed:', error)
      return { success: false, error: '更新项目失败' }
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 删除项目
   */
  const deleteProjectById = async (id: number): Promise<Result<void, string>> => {
    try {
      crud.loading.value = true
      await deleteProject(id)

      // 从列表中移除
      crud.list.value = crud.list.value.filter(p => p.id !== id)

      // 清空当前项目
      if (crud.current.value && crud.current.value.id === id) {
        crud.current.value = null
      }

      return { success: true, data: undefined }
    } catch (error) {
      console.error('Delete project failed:', error)
      return { success: false, error: '删除项目失败' }
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 归档项目
   */
  const archiveProjectById = async (id: number): Promise<Result<void, string>> => {
    try {
      crud.loading.value = true
      await archiveProject(id)

      // 刷新项目列表
      await fetchProjects()

      return { success: true, data: undefined }
    } catch (error) {
      console.error('Archive project failed:', error)
      return { success: false, error: '归档项目失败' }
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 恢复项目
   */
  const restoreProjectById = async (id: number): Promise<Result<void, string>> => {
    try {
      crud.loading.value = true
      await restoreProject(id)

      // 刷新项目列表
      await fetchProjects()

      return { success: true, data: undefined }
    } catch (error) {
      console.error('Restore project failed:', error)
      return { success: false, error: '恢复项目失败' }
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 获取项目成员
   */
  const fetchProjectMembers = async (projectId: number): Promise<Result<ProjectMember[], string>> => {
    try {
      memberLoading.value = true
      const membersResult: any = await getProjectMembers(projectId)
      const list = Array.isArray(membersResult) ? membersResult : (membersResult?.list || [])
      projectMembers.value = list
      return { success: true, data: list }
    } catch (error) {
      console.error('Fetch project members failed:', error)
      return { success: false, error: '获取项目成员失败' }
    } finally {
      memberLoading.value = false
    }
  }

  /**
   * 添加项目成员
   */
  const addMember = async (projectId: number, data: AddProjectMemberRequest): Promise<Result<void, string>> => {
    try {
      memberLoading.value = true
      await addProjectMember(projectId, data.userId, data.roleId)

      // 刷新成员列表
      await fetchProjectMembers(projectId)

      return { success: true, data: undefined }
    } catch (error) {
      console.error('Add project member failed:', error)
      return { success: false, error: '添加成员失败' }
    } finally {
      memberLoading.value = false
    }
  }

  /**
   * 更新项目成员角色
   */
  const updateMemberRole = async (
    projectId: number,
    userId: number,
    data: UpdateProjectMemberRequest
  ): Promise<Result<void, string>> => {
    try {
      memberLoading.value = true
      await updateProjectMemberRole(projectId, userId, data.roleId)

      // 刷新成员列表
      await fetchProjectMembers(projectId)

      return { success: true, data: undefined }
    } catch (error) {
      console.error('Update project member failed:', error)
      return { success: false, error: '更新成员角色失败' }
    } finally {
      memberLoading.value = false
    }
  }

  /**
   * 移除项目成员
   */
  const removeMember = async (projectId: number, userId: number): Promise<Result<void, string>> => {
    try {
      memberLoading.value = true
      await removeProjectMember(projectId, userId)

      // 刷新成员列表
      await fetchProjectMembers(projectId)

      return { success: true, data: undefined }
    } catch (error) {
      console.error('Remove project member failed:', error)
      return { success: false, error: '移除成员失败' }
    } finally {
      memberLoading.value = false
    }
  }

  /**
   * 获取项目统计信息
   */
  const fetchProjectStatistics = async (projectId: number): Promise<Result<ProjectStatistics, string>> => {
    try {
      const stats = await getProjectStatistics(projectId)
      projectStatistics.value = stats
      return { success: true, data: stats }
    } catch (error) {
      console.error('Fetch project statistics failed:', error)
      return { success: false, error: '获取项目统计失败' }
    }
  }

  return {
    // State (from crud + domain-specific)
    projectList: crud.list,
    currentProject: crud.current,
    projectMembers,
    projectStatistics,
    loading: crud.loading,
    memberLoading,
    pagination: crud.pagination,
    queryParams: crud.queryParams,
    // Getters
    hasProjects: crud.hasData,
    activeProjects,
    completedProjects,
    archivedProjects,
    // Actions
    fetchProjects,
    fetchProjectDetail,
    createNewProject,
    updateProjectInfo,
    deleteProjectById,
    archiveProjectById,
    restoreProjectById,
    fetchProjectMembers,
    addMember,
    updateMemberRole,
    removeMember,
    fetchProjectStatistics,
    setQueryParams: crud.setQueryParams,
    resetQueryParams: () => crud.resetQueryParams({
      keyword: '',
      status: undefined,
      priority: undefined,
      type: undefined,
      ownerId: undefined,
      sort: 'updatedAt',
      order: 'desc'
    }),
    setPagination: crud.setPagination,
    setCurrentProject: crud.setCurrent
  }
})
