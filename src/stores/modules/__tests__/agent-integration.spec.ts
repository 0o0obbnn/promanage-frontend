import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach } from 'vitest'
import { useAgentStore } from '../agent'

describe('Hermes Agent Integrated Workbench Store Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default active role and idle state', () => {
    const store = useAgentStore()
    expect(store.activeRole).toBe('ROLE_DEVELOPER')
    expect(store.copilotState).toBe('idle')
  })

  it('should transition to thinking when self-healing is triggered', async () => {
    const store = useAgentStore()
    store.activeRole = 'ROLE_DEVELOPER'
    await store.triggerSelfHeal('BUG-101', '排查 ProjectCard 折行问题')
    expect(store.copilotState).toBe('thinking')
    expect(store.currentContext?.id).toBe('BUG-101')
    expect(store.cotSteps.length).toBeGreaterThan(0)
  })

  it('should support human-in-the-loop approval resolution', async () => {
    const store = useAgentStore()
    store.activeRole = 'ROLE_DEVELOPER'
    await store.triggerSelfHeal('BUG-101', '排查 ProjectCard 折行问题')
    
    // Simulate thinking completion and entering approval state
    store.copilotState = 'waiting_approval'
    store.pendingApproval = {
      approvalId: 'APP-99',
      title: '申请自动修复 PR',
      action: 'Apply git diff patch',
      expectedOutcome: 'Fix ProjectCard overflow'
    }

    await store.resolveApproval('approved')
    expect(store.copilotState).toBe('completed')
    expect(store.cotSteps.find(s => s.nodeType === 'success')?.status).toBe('success')
  })
})
