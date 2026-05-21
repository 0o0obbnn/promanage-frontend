import { defineStore } from 'pinia'
import { ref } from 'vue'
import { workspaceApi } from '@/api/modules/workspace'
import { useAgentStore } from './agent'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'
import type { Workspace, WorkspaceCard } from '@/types/workspace'

export const useWorkspaceStore = defineStore('workspace', () => {
  const workspaces = ref<Workspace[]>([])
  const activeWorkspace = ref<Workspace | null>(null)
  const cards = ref<WorkspaceCard[]>([])
  const loading = ref(false)

  async function fetchWorkspaces(): Promise<Result<Workspace[], string>> {
    loading.value = true
    try {
      const res = await workspaceApi.list()
      workspaces.value = res || []
      return ok(workspaces.value)
    } catch (e) {
      console.error('Fetch workspaces failed:', e)
      return err('获取工作空间列表失败')
    } finally {
      loading.value = false
    }
  }

  async function fetchActiveWorkspace(id: number): Promise<Result<Workspace, string>> {
    loading.value = true
    try {
      const res = await workspaceApi.get(id)
      activeWorkspace.value = res
      return ok(res)
    } catch (e) {
      console.error('Fetch active workspace failed:', e)
      return err('获取工作空间详情失败')
    } finally {
      loading.value = false
    }
  }

  async function fetchPersonalizedCards(): Promise<Result<WorkspaceCard[], string>> {
    loading.value = true
    try {
      const agentStore = useAgentStore()
      const res = await workspaceApi.getCards(agentStore.activeRole)
      cards.value = res || []
      return ok(cards.value)
    } catch (e) {
      console.error('Fetch personalized cards failed:', e)
      return err('获取个性化卡片失败')
    } finally {
      loading.value = false
    }
  }

  async function saveCardOrder(cardIds: string[]): Promise<Result<{ success: boolean }, string>> {
    try {
      const agentStore = useAgentStore()
      const res = await workspaceApi.saveCardOrder(cardIds, agentStore.activeRole)
      // 更新本地卡片顺序
      const sortedCards = [...cards.value].sort((a, b) => cardIds.indexOf(a.id) - cardIds.indexOf(b.id))
      cards.value = sortedCards
      return ok(res)
    } catch (e) {
      console.error('Save card order failed:', e)
      return err('保存卡片顺序失败')
    }
  }

  return {
    workspaces,
    activeWorkspace,
    cards,
    loading,
    fetchWorkspaces,
    fetchActiveWorkspace,
    fetchPersonalizedCards,
    saveCardOrder
  }
})
