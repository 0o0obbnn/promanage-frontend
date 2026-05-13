/**
 * 变更管理相关类型定义
 */

/** 变更请求状态 */
export enum ChangeStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  REVIEWING = 'REVIEWING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  IMPLEMENTING = 'IMPLEMENTING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

/** 变更类型 */
export enum ChangeType {
  FEATURE = 'FEATURE',
  BUGFIX = 'BUGFIX',
  OPTIMIZATION = 'OPTIMIZATION',
  REFACTOR = 'REFACTOR',
  CONFIG = 'CONFIG',
  OTHER = 'OTHER'
}

/** 变更优先级 */
export enum ChangePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

/** 变更影响范围 */
export interface ChangeImpact {
  modules: string[]
  risks: string[]
  rollbackPlan: string
  testStrategy: string
}

/** 变更审批记录 */
export interface ChangeApproval {
  id: number
  changeId: number
  approverId: number
  approverName: string
  approverAvatar?: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED'
  comment?: string
  createdAt: string
  updatedAt: string
}

/** 变更请求 */
export interface ChangeRequest {
  id: number
  title: string
  description: string
  type: ChangeType
  status: ChangeStatus
  priority: ChangePriority
  requesterId: number
  requesterName: string
  requesterAvatar?: string
  projectId: number
  projectName: string
  impact: ChangeImpact
  approvals: ChangeApproval[]
  scheduledAt?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

/** 变更查询参数 */
export interface ChangeQueryParams {
  page?: number
  pageSize?: number
  keyword?: string
  status?: ChangeStatus
  type?: ChangeType
  priority?: ChangePriority
  projectId?: number
  sort?: 'createdAt' | 'updatedAt' | 'priority'
  order?: 'asc' | 'desc'
}

/** 创建变更请求 */
export interface CreateChangeRequest {
  title: string
  description: string
  type: ChangeType
  priority: ChangePriority
  projectId: number
  impactModules: string[]
  risks: string[]
  rollbackPlan: string
  testStrategy: string
  scheduledAt?: string
}

/** 审批变更请求 */
export interface ApproveChangeRequest {
  status: 'APPROVED' | 'REJECTED'
  comment?: string
}

/** 变更统计 */
export interface ChangeStatistics {
  total: number
  pending: number
  reviewing: number
  approved: number
  implementing: number
  completed: number
  rejected: number
}
