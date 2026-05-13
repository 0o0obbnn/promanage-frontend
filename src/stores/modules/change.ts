import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import request from '@/api/request'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'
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

  async function fetchChanges(params?: Partial<ChangeQueryParams>): Promise<Result<any, string>> {
    loading.value = true
    try {
      const merged = { ...queryParams.value, ...params }
      const res = await request.get('/api/v1/changes', { params: merged })
      const list = (res as any)?.list || []
      changes.value = list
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
      const res = await request.get('/api/v1/changes/statistics')
      statistics.value = res as unknown as ChangeStatistics
      return ok(statistics.value)
    } catch (e) {
      console.error('Fetch change statistics failed:', e)
      return err('获取变更统计失败')
    }
  }

  async function createChange(data: CreateChangeRequest): Promise<Result<ChangeRequest, string>> {
    try {
      const res = await request.post('/api/v1/changes', data)
      return ok(res)
    } catch (e) {
      console.error('Create change failed:', e)
      return err('创建变更失败')
    }
  }

  async function approveChange(id: number, status: 'APPROVED' | 'REJECTED', comment?: string): Promise<Result<ApproveChangeRequest, string>> {
    try {
      const res = await request.post(`/api/v1/changes/${id}/approve`, { status, comment })
      return ok(res)
    } catch (e) {
      console.error('Approve change failed:', e)
      return err('审批变更失败')
    }
  }

  async function implementChange(id: number): Promise<Result<ChangeRequest, string>> {
    try {
      const res = await request.post(`/api/v1/changes/${id}/implement`)
      return ok(res)
    } catch (e) {
      console.error('Implement change failed:', e)
      return err('开始实施变更失败')
    }
  }

  async function completeChange(id: number): Promise<Result<ChangeRequest, string>> {
    try {
      const res = await request.post(`/api/v1/changes/${id}/complete`)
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
