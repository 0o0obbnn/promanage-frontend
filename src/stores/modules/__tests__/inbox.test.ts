import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useInboxStore } from '../inbox'
import * as inboxApiModule from '@/api/modules/inbox'
import type { PageResult } from '@/types/global'
import type { InboxItem, ApprovalItem } from '@/api/modules/inbox'

vi.mock('@/api/modules/inbox', () => ({
  inboxApi: {
    getInboxItems: vi.fn(),
    getInboxItemDetail: vi.fn(),
    batchMarkInboxItemsRead: vi.fn(),
    batchClaimInboxItems: vi.fn(),
    batchArchiveInboxItems: vi.fn(),
    getInboxApprovals: vi.fn(),
    approveInboxItem: vi.fn(),
    rejectInboxItem: vi.fn(),
    reassignInboxItem: vi.fn()
  }
}))

describe('useInboxStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetches inbox items and updates unreadCount', async () => {
    const items: InboxItem[] = [
      {
        id: 1,
        type: 'TASK',
        title: 'Task pending',
        status: 'PENDING',
        priority: 'HIGH',
        entityType: 'task',
        entityId: '100',
        entityUrl: '/tasks/100',
        createdAt: '2026-05-22T10:00:00Z'
      },
      {
        id: 2,
        type: 'CHANGE',
        title: 'Change processing',
        status: 'PROCESSING',
        priority: 'MEDIUM',
        entityType: 'change',
        entityId: '200',
        entityUrl: '/changes/200',
        createdAt: '2026-05-22T10:05:00Z'
      }
    ]
    const response: PageResult<InboxItem> = {
      list: items,
      total: 2,
      page: 1,
      pageSize: 20,
      totalPages: 1
    }
    vi.mocked(inboxApiModule.inboxApi.getInboxItems).mockResolvedValue(response)

    const store = useInboxStore()
    const result = await store.fetchInboxItems({ page: 1, pageSize: 20 })

    expect(result.success).toBe(true)
    expect(store.inboxItems).toEqual(items)
    expect(store.unreadCount).toBe(1)
    expect(inboxApiModule.inboxApi.getInboxItems).toHaveBeenCalledWith({ page: 1, pageSize: 20 })
  })

  it('updates local statuses after batchClaim and batchArchive', async () => {
    vi.mocked(inboxApiModule.inboxApi.batchClaimInboxItems).mockResolvedValue({ success: true, affectedCount: 1 })
    vi.mocked(inboxApiModule.inboxApi.batchArchiveInboxItems).mockResolvedValue({ success: true, affectedCount: 1 })

    const store = useInboxStore()
    store.inboxItems = [
      {
        id: 1,
        type: 'TASK',
        title: 'Task pending',
        status: 'PENDING',
        priority: 'HIGH',
        entityType: 'task',
        entityId: '100',
        entityUrl: '/tasks/100',
        createdAt: '2026-05-22T10:00:00Z'
      },
      {
        id: 2,
        type: 'MENTION',
        title: 'Mention pending',
        status: 'PENDING',
        priority: 'LOW',
        entityType: 'comment',
        entityId: '201',
        entityUrl: '/documents/201',
        createdAt: '2026-05-22T10:06:00Z'
      }
    ]

    const claimResult = await store.batchClaim([1])
    const archiveResult = await store.batchArchive([2])

    expect(claimResult.success).toBe(true)
    expect(archiveResult.success).toBe(true)
    expect(store.inboxItems.find((item) => item.id === 1)?.status).toBe('PROCESSING')
    expect(store.inboxItems.find((item) => item.id === 2)?.status).toBe('ARCHIVED')
  })

  it('fetches approvals and removes item after approve', async () => {
    const approvals: ApprovalItem[] = [
      {
        id: 99,
        title: 'High risk approval',
        riskLevel: 'CRITICAL',
        sourceType: 'AGENT_JOB',
        sourceId: 'agent-001',
        createdAt: '2026-05-22T11:00:00Z'
      }
    ]
    const response: PageResult<ApprovalItem> = {
      list: approvals,
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1
    }

    vi.mocked(inboxApiModule.inboxApi.getInboxApprovals).mockResolvedValue(response)
    vi.mocked(inboxApiModule.inboxApi.approveInboxItem).mockResolvedValue({ success: true })

    const store = useInboxStore()
    const queueResult = await store.fetchApprovals({ page: 1, pageSize: 20 })
    const approveResult = await store.approve(99, { comment: 'approved' })

    expect(queueResult.success).toBe(true)
    expect(approveResult.success).toBe(true)
    expect(store.approvals).toHaveLength(0)
    expect(store.approvalPagination.total).toBe(0)
    expect(inboxApiModule.inboxApi.approveInboxItem).toHaveBeenCalledWith(99, { comment: 'approved' })
  })

  it('passes riskLevel when fetching approvals and handles fetch failure', async () => {
    const response: PageResult<ApprovalItem> = {
      list: [],
      total: 0,
      page: 1,
      pageSize: 20,
      totalPages: 0
    }
    vi.mocked(inboxApiModule.inboxApi.getInboxApprovals)
      .mockResolvedValueOnce(response)
      .mockRejectedValueOnce(new Error('network error'))

    const store = useInboxStore()
    const successResult = await store.fetchApprovals({ page: 1, pageSize: 20, riskLevel: 'CRITICAL' })
    const failedResult = await store.fetchApprovals({ page: 1, pageSize: 20, riskLevel: 'HIGH' })

    expect(successResult.success).toBe(true)
    expect(failedResult.success).toBe(false)
    expect(inboxApiModule.inboxApi.getInboxApprovals).toHaveBeenNthCalledWith(1, {
      page: 1,
      pageSize: 20,
      riskLevel: 'CRITICAL'
    })
    expect(inboxApiModule.inboxApi.getInboxApprovals).toHaveBeenNthCalledWith(2, {
      page: 1,
      pageSize: 20,
      riskLevel: 'HIGH'
    })
  })

  it('removes approval after reject and reassign', async () => {
    vi.mocked(inboxApiModule.inboxApi.rejectInboxItem).mockResolvedValue({ success: true })
    vi.mocked(inboxApiModule.inboxApi.reassignInboxItem).mockResolvedValue({ success: true })

    const store = useInboxStore()
    store.approvals = [
      {
        id: 10,
        title: 'Reject me',
        riskLevel: 'HIGH',
        sourceType: 'TASK',
        sourceId: 'task-10',
        createdAt: '2026-05-22T11:10:00Z'
      },
      {
        id: 11,
        title: 'Reassign me',
        riskLevel: 'MEDIUM',
        sourceType: 'TASK',
        sourceId: 'task-11',
        createdAt: '2026-05-22T11:12:00Z'
      }
    ]
    store.approvalPagination = { page: 1, pageSize: 20, total: 2 }

    const rejectResult = await store.reject(10, {
      confirmToken: 'CONFIRM',
      comment: 'reject reason'
    })
    const reassignResult = await store.reassign(11, {
      targetAssigneeId: 1001,
      comment: 'handover'
    })

    expect(rejectResult.success).toBe(true)
    expect(reassignResult.success).toBe(true)
    expect(store.approvals).toHaveLength(0)
    expect(store.approvalPagination.total).toBe(0)
    expect(inboxApiModule.inboxApi.rejectInboxItem).toHaveBeenCalledWith(10, {
      confirmToken: 'CONFIRM',
      comment: 'reject reason'
    })
    expect(inboxApiModule.inboxApi.reassignInboxItem).toHaveBeenCalledWith(11, {
      targetAssigneeId: 1001,
      comment: 'handover'
    })
  })
})
