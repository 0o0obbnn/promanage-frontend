/**
 * 工作空间相关类型定义
 */

export interface Workspace {
  id: number
  name: string
  code: string
  description?: string
  logo?: string
  status: 'ACTIVE' | 'ARCHIVED'
  createdAt: string
  updatedAt: string
}

export type WorkspaceCardType = 'METRIC' | 'LIST' | 'CHART'

export interface WorkspaceCard {
  id: string
  title: string
  type: WorkspaceCardType
  componentName: string
  role: 'ROLE_PROJECT_MANAGER' | 'ROLE_DEVELOPER' | 'ROLE_QA'
  size: 'small' | 'medium' | 'large'
  config?: Record<string, any>
}
