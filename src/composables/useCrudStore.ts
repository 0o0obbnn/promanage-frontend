/**
 * Generic CRUD store logic for list/detail/pagination/query operations.
 *
 * Extracts the repeated pattern found across project/task/document/test stores:
 * - list / current / loading state
 * - pagination with page/pageSize/total/totalPages
 * - query params merge and reset
 * - standard fetchList flow
 *
 * Domain-specific state and actions remain in individual Pinia stores.
 */
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import type { Result } from '@/types/result'

export interface Pagination {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface CrudState<T, Q extends object> {
  list: Ref<T[]>
  current: Ref<T | null>
  loading: Ref<boolean>
  pagination: Ref<Pagination>
  queryParams: Ref<Partial<Q>>
  hasData: ComputedRef<boolean>
}

export interface CrudActions<T, Q extends object> {
  fetchList: (
    fetchFn: (params: Q & Pagination) => Promise<{ list: T[]; page: number; pageSize: number; total: number; totalPages: number }>,
    params?: Partial<Q>,
    errorMessage?: string
  ) => Promise<Result<{ list: T[]; page: number; pageSize: number; total: number; totalPages: number }>>
  setQueryParams: (params: Partial<Q>) => void
  resetQueryParams: (defaults: Partial<Q>) => void
  setPagination: (page: number, pageSize?: number) => void
  setCurrent: (item: T | null) => void
}

export function useCrudStore<T, Q extends object>(
  defaultQuery: Partial<Q>,
  defaultPageSize = 20
): CrudState<T, Q> & CrudActions<T, Q> {
  const list = ref<T[]>([]) as Ref<T[]>
  const current = ref<T | null>(null) as Ref<T | null>
  const loading = ref(false)

  const pagination = ref<Pagination>({
    page: 1,
    pageSize: defaultPageSize,
    total: 0,
    totalPages: 0
  })

  const queryParams = ref<Partial<Q>>({ ...defaultQuery })

  const hasData = computed(() => list.value.length > 0)

  const fetchList = async (
    fetchFn: (params: Q & Pagination) => Promise<{ list: T[]; page: number; pageSize: number; total: number; totalPages: number }>,
    params?: Partial<Q>,
    errorMessage = '获取列表失败'
  ): Promise<Result<{ list: T[]; page: number; pageSize: number; total: number; totalPages: number }>> => {
    try {
      loading.value = true

      const mergedParams = {
        ...queryParams.value,
        ...params,
        page: (params as any)?.page ?? pagination.value.page,
        pageSize: (params as any)?.pageSize ?? pagination.value.pageSize
      } as Q & Pagination

      const response = await fetchFn(mergedParams)

      list.value = response.list || []
      pagination.value = {
        page: response.page || 1,
        pageSize: response.pageSize || defaultPageSize,
        total: response.total || 0,
        totalPages: response.totalPages || 0
      }

      return { success: true, data: response }
    } catch (error) {
      console.error('Fetch list failed:', error)
      return { success: false, error: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const setQueryParams = (params: Partial<Q>) => {
    queryParams.value = { ...queryParams.value, ...params }
  }

  const resetQueryParams = (defaults: Partial<Q>) => {
    queryParams.value = { ...defaults }
  }

  const setPagination = (page: number, pageSize?: number) => {
    pagination.value.page = page
    if (pageSize) {
      pagination.value.pageSize = pageSize
    }
  }

  const setCurrent = (item: T | null) => {
    current.value = item
  }

  return {
    list,
    current,
    loading,
    pagination,
    queryParams: queryParams as Ref<Partial<Q>>,
    hasData,
    fetchList,
    setQueryParams,
    resetQueryParams,
    setPagination,
    setCurrent
  }
}
