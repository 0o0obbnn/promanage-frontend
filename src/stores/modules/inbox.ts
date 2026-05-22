import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  inboxApi,
  type InboxItem,
  type InboxItemQueryParams,
  type ApprovalItem,
  type ApprovalActionPayload,
  type InboxPriority
} from '@/api/modules/inbox'
import type { PageResult } from '@/types/global'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'

export const useInboxStore = defineStore('inbox', () => {
  const loading = ref(false)

  const inboxItems = ref<InboxItem[]>([])
  const approvals = ref<ApprovalItem[]>([])
  const selectedItem = ref<InboxItem | null>(null)

  const inboxPagination = ref({ page: 1, pageSize: 20, total: 0 })
  const approvalPagination = ref({ page: 1, pageSize: 20, total: 0 })

  const queryParams = ref<InboxItemQueryParams>({
    page: 1,
    pageSize: 20
  })

  const unreadCount = computed(() => inboxItems.value.filter((item) => item.status === 'PENDING').length)

  function setQueryParams(params: Partial<InboxItemQueryParams>): void {
    queryParams.value = { ...queryParams.value, ...params }
  }

  function resetQueryParams(): void {
    queryParams.value = { page: 1, pageSize: 20 }
  }

  async function fetchInboxItems(
    params?: Partial<InboxItemQueryParams>
  ): Promise<Result<PageResult<InboxItem>, string>> {
    loading.value = true
    try {
      const merged: InboxItemQueryParams = { ...queryParams.value, ...params }
      const res = await inboxApi.getInboxItems(merged)
      inboxItems.value = res.list
      inboxPagination.value = {
        page: res.page,
        pageSize: res.pageSize,
        total: res.total
      }
      queryParams.value = merged
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch inbox items failed:', error)
      return err('获取收件箱列表失败')
    } finally {
      loading.value = false
    }
  }

  async function fetchInboxItemDetail(itemId: number): Promise<Result<InboxItem, string>> {
    loading.value = true
    try {
      const res = await inboxApi.getInboxItemDetail(itemId)
      selectedItem.value = res
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch inbox item detail failed:', error)
      return err('获取收件项详情失败')
    } finally {
      loading.value = false
    }
  }

  async function batchMarkRead(itemIds: number[]): Promise<Result<void, string>> {
    try {
      await inboxApi.batchMarkInboxItemsRead({ itemIds })
      inboxItems.value = inboxItems.value.map((item) =>
        itemIds.includes(item.id) ? { ...item, status: 'DONE' } : item
      )
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Batch mark inbox items as read failed:', error)
      return err('批量标记已读失败')
    }
  }

  async function batchClaim(itemIds: number[]): Promise<Result<void, string>> {
    try {
      await inboxApi.batchClaimInboxItems({ itemIds })
      inboxItems.value = inboxItems.value.map((item) =>
        itemIds.includes(item.id) ? { ...item, status: 'PROCESSING' } : item
      )
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Batch claim inbox items failed:', error)
      return err('批量认领失败')
    }
  }

  async function batchArchive(itemIds: number[]): Promise<Result<void, string>> {
    try {
      await inboxApi.batchArchiveInboxItems({ itemIds })
      inboxItems.value = inboxItems.value.map((item) =>
        itemIds.includes(item.id) ? { ...item, status: 'ARCHIVED' } : item
      )
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Batch archive inbox items failed:', error)
      return err('批量归档失败')
    }
  }

  async function fetchApprovals(params?: { page?: number; pageSize?: number; riskLevel?: InboxPriority }): Promise<Result<PageResult<ApprovalItem>, string>> {
    loading.value = true
    try {
      const query = {
        page: params?.page ?? approvalPagination.value.page,
        pageSize: params?.pageSize ?? approvalPagination.value.pageSize,
        riskLevel: params?.riskLevel
      }
      const res = await inboxApi.getInboxApprovals(query)
      approvals.value = res.list
      approvalPagination.value = {
        page: res.page,
        pageSize: res.pageSize,
        total: res.total
      }
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch approvals failed:', error)
      return err('获取审批队列失败')
    } finally {
      loading.value = false
    }
  }

  function removeApproval(approvalId: number): void {
    approvals.value = approvals.value.filter((item) => item.id !== approvalId)
    approvalPagination.value = {
      ...approvalPagination.value,
      total: Math.max(0, approvalPagination.value.total - 1)
    }
  }

  async function approve(approvalId: number, payload: ApprovalActionPayload = {}): Promise<Result<void, string>> {
    try {
      await inboxApi.approveInboxItem(approvalId, payload)
      removeApproval(approvalId)
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Approve inbox item failed:', error)
      return err('审批通过失败')
    }
  }

  async function reject(approvalId: number, payload: ApprovalActionPayload = {}): Promise<Result<void, string>> {
    try {
      await inboxApi.rejectInboxItem(approvalId, payload)
      removeApproval(approvalId)
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Reject inbox item failed:', error)
      return err('审批拒绝失败')
    }
  }

  async function reassign(approvalId: number, payload: ApprovalActionPayload): Promise<Result<void, string>> {
    try {
      await inboxApi.reassignInboxItem(approvalId, payload)
      removeApproval(approvalId)
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Reassign inbox item failed:', error)
      return err('审批转交失败')
    }
  }

  return {
    loading,
    inboxItems,
    approvals,
    selectedItem,
    inboxPagination,
    approvalPagination,
    queryParams,
    unreadCount,
    setQueryParams,
    resetQueryParams,
    fetchInboxItems,
    fetchInboxItemDetail,
    batchMarkRead,
    batchClaim,
    batchArchive,
    fetchApprovals,
    approve,
    reject,
    reassign
  }
})
