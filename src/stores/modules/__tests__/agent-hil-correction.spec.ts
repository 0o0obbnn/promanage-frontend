import { setActivePinia, createPinia } from 'pinia'
import { describe, beforeEach, it, expect } from 'vitest'
import { useAgentStore } from '../agent'

describe('Hermes Agent HIL Correction Store Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty chat messages and null active draft', () => {
    const store = useAgentStore()
    // @ts-expect-error - testing new state
    expect(store.chatMessages).toEqual([])
    // @ts-expect-error - testing new state
    expect(store.activeDraftType).toBeNull()
    // @ts-expect-error - testing new state
    expect(store.draftTasks).toEqual([])
  })

  it('should support triggerPromptCorrection updating draft tasks list', async () => {
    const store = useAgentStore()
    // 模拟开启需求拆解
    await store.triggerRequirementSplit('req-001', '智能文件直传组件')
    // @ts-expect-error - testing new state
    expect(store.activeDraftType).toBe('requirement_split')

    // @ts-expect-error - testing new action
    await store.triggerPromptCorrection('指派小李负责前端，并新增安全审计任务')
    
    // @ts-expect-error - testing new state
    const hasSecurityTask = store.draftTasks.some((t: any) => t.title.includes('安全审计'))
    expect(hasSecurityTask).toBe(true)
    // @ts-expect-error - testing new state
    const frontendTask = store.draftTasks.find((t: any) => t.title.includes('前端'))
    expect(frontendTask?.assignee).toBe('小李')
  })

  it('should support local CRUD operations on draft tasks', () => {
    const store = useAgentStore()
    // @ts-expect-error - testing new state
    store.activeDraftType = 'requirement_split'
    // @ts-expect-error - testing new state
    store.draftTasks = [
      { id: 't1', title: '前端组件编写', assignee: '小明', priority: 'High' }
    ]

    // @ts-expect-error - testing new action
    store.updateDraftTask('t1', { assignee: '小张', priority: 'Critical' })
    // @ts-expect-error - testing new state
    expect(store.draftTasks[0]!.assignee).toBe('小张')
    // @ts-expect-error - testing new state
    expect(store.draftTasks[0]!.priority).toBe('Critical')

    // @ts-expect-error - testing new action
    store.addDraftTask()
    // @ts-expect-error - testing new state
    expect(store.draftTasks.length).toBe(2)
    // @ts-expect-error - testing new state
    expect(store.draftTasks[1]!.title).toBe('新拆解子任务')

    // @ts-expect-error - testing new action
    store.deleteDraftTask('t1')
    // @ts-expect-error - testing new state
    expect(store.draftTasks.length).toBe(1)
  })
})
