import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { changeApi } from '@/api/modules/change'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'
import { telemetry, EventName } from '@/services/telemetry'
import type { PageResult } from '@/types/global'
import type {
  ChangeRequest,
  ChangeQueryParams,
  ChangeStatistics,
  CreateChangeRequest,
  ApproveChangeRequest
} from '@/types/change'

export const useChangeStore = defineStore('change', () => {
  const changes = ref<ChangeRequest[]>([])
  const statistics = ref<ChangeStatistics | null>(null)
  const loading = ref(false)
  const queryParams = ref<ChangeQueryParams>({
    page: 1,
    pageSize: 12
  })

  const total = computed(() => statistics.value?.total || 0)

  async function fetchChanges(params?: Partial<ChangeQueryParams>): Promise<Result<PageResult<ChangeRequest>, string>> {
    loading.value = true
    try {
      const merged = { ...queryParams.value, ...params }
      const res = await changeApi.list(merged)
      changes.value = res.list || []
      return ok(res)
    } catch (e) {
      console.error('Fetch changes failed:', e)
      return err('获取变更列表失败')
    } finally {
      loading.value = false
    }
  }

  async function fetchStatistics(): Promise<Result<ChangeStatistics, string>> {
    try {
      const res = await changeApi.statistics()
      statistics.value = res
      return ok(statistics.value)
    } catch (e) {
      console.error('Fetch change statistics failed:', e)
      return err('获取变更统计失败')
    }
  }

  async function createChange(data: CreateChangeRequest): Promise<Result<ChangeRequest, string>> {
    try {
      const res = await changeApi.create(data)
      telemetry.track(EventName.CHANGE_REQUEST_CREATED, { changeType: data.type, priority: data.priority })
      return ok(res)
    } catch (e) {
      console.error('Create change failed:', e)
      return err('创建变更失败')
    }
  }

  async function approveChange(id: number, status: 'APPROVED' | 'REJECTED', comment?: string): Promise<Result<ApproveChangeRequest, string>> {
    try {
      const res = await changeApi.approve(id, { status, comment })
      return ok(res as unknown as ApproveChangeRequest)
    } catch (e) {
      console.error('Approve change failed:', e)
      return err('审批变更失败')
    }
  }

  async function implementChange(id: number): Promise<Result<ChangeRequest, string>> {
    try {
      const res = await changeApi.implement(id)
      return ok(res)
    } catch (e) {
      console.error('Implement change failed:', e)
      return err('开始实施变更失败')
    }
  }

  async function completeChange(id: number): Promise<Result<ChangeRequest, string>> {
    try {
      const res = await changeApi.complete(id)
      return ok(res)
    } catch (e) {
      console.error('Complete change failed:', e)
      return err('完成变更失败')
    }
  }

  function setQueryParams(params: Partial<ChangeQueryParams>) {
    queryParams.value = { ...queryParams.value, ...params }
  }

  function resetQueryParams() {
    queryParams.value = { page: 1, pageSize: 12 }
  }

  return {
    changes,
    statistics,
    loading,
    queryParams,
    total,
    fetchChanges,
    fetchStatistics,
    createChange,
    approveChange,
    implementChange,
    completeChange,
    setQueryParams,
    resetQueryParams
  }
})
