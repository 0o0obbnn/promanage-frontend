import { defineStore } from 'pinia'
import { ref } from 'vue'
import { feedApi } from '@/api/modules/feed'
import type { FeedItem, FeedParams, FeedResult } from '@/api/modules/feed'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'

export const useFeedStore = defineStore('feed', () => {
  const feedItems = ref<FeedItem[]>([])
  const total = ref(0)
  const page = ref(1)
  const pageSize = ref(10)
  const totalPages = ref(0)
  const loading = ref(false)

  async function fetchFeed(params: FeedParams): Promise<Result<FeedResult, string>> {
    loading.value = true
    try {
      const res = await feedApi.list(params)
      feedItems.value = res.list || []
      total.value = res.total
      page.value = res.page
      pageSize.value = res.pageSize
      totalPages.value = res.totalPages
      return ok(res)
    } catch (e) {
      console.error('Fetch feed failed:', e)
      return err('获取订阅动态失败')
    } finally {
      loading.value = false
    }
  }

  return {
    feedItems,
    total,
    page,
    pageSize,
    totalPages,
    loading,
    fetchFeed
  }
})

export default useFeedStore
