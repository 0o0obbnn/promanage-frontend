/**
 * 变更管理 API
 */
import { get, post } from '../request'
import type { PageResult } from '@/types/global'
import type {
  ChangeRequest,
  ChangeQueryParams,
  ChangeStatistics,
  CreateChangeRequest
} from '@/types/change'

export interface ApproveParams {
  status: 'APPROVED' | 'REJECTED'
  comment?: string
}

export const changeApi = {
  /**
   * 获取变更请求列表
   */
  list(params: ChangeQueryParams): Promise<PageResult<ChangeRequest>> {
    const { projectId, ...rest } = params
    if (projectId) {
      return get<PageResult<ChangeRequest>>(`/api/v1/projects/${projectId}/change-requests`, { params: rest })
    }
    return get<PageResult<ChangeRequest>>('/api/v1/change-requests', { params: rest })
  },

  /**
   * 获取变更请求详情
   */
  detail(id: number): Promise<ChangeRequest> {
    return get<ChangeRequest>(`/api/v1/change-requests/${id}`)
  },

  /**
   * 创建变更请求
   */
  create(body: CreateChangeRequest): Promise<ChangeRequest> {
    const { projectId } = body
    return post<ChangeRequest>(`/api/v1/projects/${projectId}/change-requests`, body)
  },

  /**
   * 审批变更请求
   */
  approve(id: number, body: ApproveParams): Promise<ChangeRequest> {
    return post<ChangeRequest>(`/api/v1/change-requests/${id}/approve`, body)
  },

  /**
   * 实施变更请求
   */
  implement(id: number): Promise<ChangeRequest> {
    return post<ChangeRequest>(`/api/v1/change-requests/${id}/implement`)
  },

  /**
   * 完成变更请求
   */
  complete(id: number): Promise<ChangeRequest> {
    return post<ChangeRequest>(`/api/v1/change-requests/${id}/complete`)
  },

  /**
   * 获取变更影响分析
   */
  impactAnalysis(id: number): Promise<unknown> {
    return get<unknown>(`/api/v1/change-requests/${id}/impact-analysis`)
  },

  /**
   * 获取变更统计数据
   */
  statistics(): Promise<ChangeStatistics> {
    return get<ChangeStatistics>('/api/v1/change-requests/statistics')
  }
}

export default changeApi
