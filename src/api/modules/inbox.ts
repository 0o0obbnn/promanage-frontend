/**
 * 协作收件箱 API
 */
import { get, post } from '../request'
import type { PageResult } from '@/types/global'

export type InboxItemType = 'TASK' | 'APPROVAL' | 'MENTION' | 'CHANGE' | 'NOTIFICATION'
export type InboxItemStatus = 'PENDING' | 'PROCESSING' | 'DONE' | 'ARCHIVED'
export type InboxPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export interface InboxItem {
  id: number
  type: InboxItemType
  title: string
  status: InboxItemStatus
  priority: InboxPriority
  dueAt?: string
  entityType: string
  entityId: string
  entityUrl: string
  traceId?: string
  createdAt: string
}

export interface InboxItemQueryParams {
  page: number
  pageSize: number
  type?: InboxItemType
  status?: InboxItemStatus
  priority?: InboxPriority
  assignee?: 'me' | string
}

export interface InboxBatchPayload {
  itemIds: number[]
}

export interface InboxBatchResult {
  success: boolean
  affectedCount: number
}

export interface ApprovalItem {
  id: number
  title: string
  riskLevel: InboxPriority
  sourceType: string
  sourceId: string
  assigneeName?: string
  createdAt: string
}

export interface ApprovalActionPayload {
  comment?: string
  confirmToken?: string
  targetAssigneeId?: number
}

export function getInboxItems(params: InboxItemQueryParams) {
  return get<PageResult<InboxItem>>('/api/v1/inbox/items', { params })
}

export function getInboxItemDetail(itemId: number) {
  return get<InboxItem>(`/api/v1/inbox/items/${itemId}`)
}

export function batchMarkInboxItemsRead(payload: InboxBatchPayload) {
  return post<InboxBatchResult>('/api/v1/inbox/items/read', payload)
}

export function batchClaimInboxItems(payload: InboxBatchPayload) {
  return post<InboxBatchResult>('/api/v1/inbox/items/claim', payload)
}

export function batchArchiveInboxItems(payload: InboxBatchPayload) {
  return post<InboxBatchResult>('/api/v1/inbox/items/archive', payload)
}

export function getInboxApprovals(params: { page: number; pageSize: number; riskLevel?: InboxPriority }) {
  return get<PageResult<ApprovalItem>>('/api/v1/inbox/approvals', { params })
}

export function approveInboxItem(approvalId: number, payload: ApprovalActionPayload) {
  return post<{ success: boolean }>(`/api/v1/inbox/approvals/${approvalId}/approve`, payload)
}

export function rejectInboxItem(approvalId: number, payload: ApprovalActionPayload) {
  return post<{ success: boolean }>(`/api/v1/inbox/approvals/${approvalId}/reject`, payload)
}

export function reassignInboxItem(approvalId: number, payload: ApprovalActionPayload) {
  return post<{ success: boolean }>(`/api/v1/inbox/approvals/${approvalId}/reassign`, payload)
}

export const inboxApi = {
  getInboxItems,
  getInboxItemDetail,
  batchMarkInboxItemsRead,
  batchClaimInboxItems,
  batchArchiveInboxItems,
  getInboxApprovals,
  approveInboxItem,
  rejectInboxItem,
  reassignInboxItem
}

export default inboxApi
