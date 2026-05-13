import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import request from '@/api/request'
import type {
  ChangeRequest,
  ChangeQueryParams,
  ChangeStatistics,
  ChangeStatus,
  ChangeType,
  ChangePriority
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

  async function fetchChanges(params?: Partial<ChangeQueryParams>) {
    loading.value = true
    try {
      const merged = { ...queryParams.value, ...params }
      const res = await request.get('/api/v1/changes', { params: merged })
      const list = (res as any)?.list || []
      changes.value = list
      return res
    } finally {
      loading.value = false
    }
  }

  async function fetchStatistics() {
    try {
      const res = await request.get('/api/v1/changes/statistics')
      statistics.value = res as unknown as ChangeStatistics
    } catch (err) {
      console.error('Fetch change statistics failed:', err)
    }
  }

  async function createChange(data: any) {
    const res = await request.post('/api/v1/changes', data)
    return res
  }

  async function approveChange(id: number, status: 'APPROVED' | 'REJECTED', comment?: string) {
    const res = await request.post(`/api/v1/changes/${id}/approve`, { status, comment })
    return res
  }

  async function implementChange(id: number) {
    const res = await request.post(`/api/v1/changes/${id}/implement`)
    return res
  }

  async function completeChange(id: number) {
    const res = await request.post(`/api/v1/changes/${id}/complete`)
    return res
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
