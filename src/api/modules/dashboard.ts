/**
 * Dashboard API
 */
import { get } from '../request'

/**
 * 统计数据
 */
export interface DashboardStats {
  taskStats: {
    total: number
    completed: number
    inProgress: number
    pending: number
  }
  projectStats: {
    total: number
    active: number
    completed: number
    archived: number
  }
  changeStats: {
    total: number
    pending: number
    approved: number
    rejected: number
  }
  testStats: {
    total: number
    pending: number
    passed: number
    failed: number
  }
}

/**
 * 项目进度数据
 */
export interface ProjectProgress {
  projectId: number
  projectName: string
  progress: number
  totalTasks: number
  completedTasks: number
}

/**
 * 团队活跃度数据
 */
export interface TeamActivity {
  date: string
  count: number
}

/**
 * 活动记录
 */
export interface Activity {
  id: number
  type: 'task' | 'document' | 'change' | 'comment' | 'project'
  user: {
    id: number
    name: string
    avatar?: string
  }
  action: string
  target: string
  targetId: number
  createdAt: string
}

/**
 * 获取Dashboard统计数据
 */
export const getDashboardStats = () => {
  return get<DashboardStats>('/api/v1/dashboard/stats')
}

/**
 * 获取项目进度数据
 */
export const getProjectProgress = () => {
  return get<ProjectProgress[]>('/api/v1/dashboard/project-progress')
}

/**
 * 获取团队活跃度数据
 */
export const getTeamActivity = (days: number = 30) => {
  return get<TeamActivity[]>('/api/v1/dashboard/team-activity', { params: { days } })
}

/**
 * 获取最近活动
 */
export const getRecentActivities = (limit: number = 20) => {
  return get<Activity[]>('/api/v1/dashboard/activities', { params: { limit } })
}

/**
 * 导出Dashboard API
 */
export const dashboardApi = {
  getDashboardStats,
  getProjectProgress,
  getTeamActivity,
  getRecentActivities
}

export default dashboardApi

