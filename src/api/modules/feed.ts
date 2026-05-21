/**
 * 订阅动态 (Feed) API
 */
import { get } from '../request'

/**
 * 动态类型
 */
export type FeedType = 'project' | 'document' | 'task' | 'change'

/**
 * 动态数据项接口
 */
export interface FeedItem {
  id: number
  type: FeedType
  title: string
  action: string // 例如: "创建了", "更新了", "完成了", "删除了", "退回了"
  content?: string
  createdAt: string
  creator: {
    id: number
    name: string
    avatar?: string
  }
  entityId: number
  entityUrl: string
}

/**
 * 动态查询参数
 */
export interface FeedParams {
  page: number
  pageSize: number
  type?: FeedType | 'all'
}

/**
 * 动态响应数据
 */
export interface FeedResult {
  list: FeedItem[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

/**
 * 动态 API
 */
export const feedApi = {
  /**
   * 获取订阅动态列表
   */
  list(params: FeedParams): Promise<FeedResult> {
    return get<FeedResult>('/api/v1/feed', { params })
  }
}

export default feedApi
