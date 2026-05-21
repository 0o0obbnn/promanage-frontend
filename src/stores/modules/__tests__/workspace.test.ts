import { describe, it, expect, vi, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

// Mock the workspace API
vi.mock('@/api/modules/workspace', () => ({
  workspaceApi: {
    list: vi.fn().mockResolvedValue([
      { id: 1, name: 'Workspace 1', code: 'WS1', status: 'ACTIVE', createdAt: '', updatedAt: '' }
    ]),
    get: vi.fn().mockResolvedValue(
      { id: 1, name: 'Workspace 1', code: 'WS1', status: 'ACTIVE', createdAt: '', updatedAt: '' }
    ),
    getCards: vi.fn().mockResolvedValue([
      { id: 'card-1', title: 'Card 1', type: 'METRIC', componentName: 'Card1', role: 'ROLE_DEVELOPER', size: 'small' }
    ]),
    saveCardOrder: vi.fn().mockResolvedValue({ success: true })
  },
  default: {
    list: vi.fn(),
    get: vi.fn(),
    getCards: vi.fn(),
    saveCardOrder: vi.fn()
  }
}))

// Mock the agent store
vi.mock('../agent', () => ({
  useAgentStore: () => ({
    activeRole: 'ROLE_DEVELOPER',
    resetCopilot: vi.fn(),
    sendMessage: vi.fn()
  })
}))

describe('useWorkspaceStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetches workspaces and updates state', async () => {
    const { useWorkspaceStore } = await import('../workspace')
    const { workspaceApi } = await import('@/api/modules/workspace')
    const store = useWorkspaceStore()

    const result = await store.fetchWorkspaces()

    expect(result.success).toBe(true)
    expect(store.workspaces).toHaveLength(1)
    expect(store.workspaces[0].name).toBe('Workspace 1')
    expect(workspaceApi.list).toHaveBeenCalledTimes(1)
  })

  it('fetches active workspace and updates state', async () => {
    const { useWorkspaceStore } = await import('../workspace')
    const { workspaceApi } = await import('@/api/modules/workspace')
    const store = useWorkspaceStore()

    const result = await store.fetchActiveWorkspace(1)

    expect(result.success).toBe(true)
    expect(store.activeWorkspace).not.toBeNull()
    expect(store.activeWorkspace?.name).toBe('Workspace 1')
    expect(workspaceApi.get).toHaveBeenCalledWith(1)
  })

  it('fetches personalized cards and updates state', async () => {
    const { useWorkspaceStore } = await import('../workspace')
    const { workspaceApi } = await import('@/api/modules/workspace')
    const store = useWorkspaceStore()

    const result = await store.fetchPersonalizedCards()

    expect(result.success).toBe(true)
    expect(store.cards).toHaveLength(1)
    expect(store.cards[0].id).toBe('card-1')
    expect(workspaceApi.getCards).toHaveBeenCalledWith('ROLE_DEVELOPER')
  })

  it('saves card order and reorders local cards state', async () => {
    const { useWorkspaceStore } = await import('../workspace')
    const { workspaceApi } = await import('@/api/modules/workspace')
    const store = useWorkspaceStore()

    store.cards = [
      { id: 'card-1', title: 'Card 1', type: 'METRIC', componentName: 'Card1', role: 'ROLE_DEVELOPER', size: 'small' },
      { id: 'card-2', title: 'Card 2', type: 'METRIC', componentName: 'Card2', role: 'ROLE_DEVELOPER', size: 'small' }
    ]

    const result = await store.saveCardOrder(['card-2', 'card-1'])

    expect(result.success).toBe(true)
    expect(store.cards[0].id).toBe('card-2')
    expect(store.cards[1].id).toBe('card-1')
    expect(workspaceApi.saveCardOrder).toHaveBeenCalledWith(['card-2', 'card-1'], 'ROLE_DEVELOPER')
  })
})
