/**
 * 工作空间 API
 */
import { get, post } from '../request'
import type { Workspace, WorkspaceCard } from '@/types/workspace'

export const workspaceApi = {
  /**
   * 获取工作空间列表
   */
  list(): Promise<Workspace[]> {
    return get<Workspace[]>('/api/v1/workspaces')
  },

  /**
   * 获取工作空间详情
   */
  get(id: number): Promise<Workspace> {
    return get<Workspace>(`/api/v1/workspaces/${id}`)
  },

  /**
   * 获取当前用户角色所对应的个性化卡片列表
   */
  getCards(role?: string): Promise<WorkspaceCard[]> {
    return get<WorkspaceCard[]>('/api/v1/workspaces/personalized-cards', role ? { params: { role } } : undefined)
  },

  /**
   * 保存个性化卡片的拖拽排序顺序
   */
  saveCardOrder(cardIds: string[], role?: string): Promise<{ success: boolean }> {
    return post<{ success: boolean }>('/api/v1/workspaces/personalized-cards/order', { cardIds }, role ? { params: { role } } : undefined)
  }
}

export default workspaceApi

