import { mount, config } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, h } from 'vue'
import AIDraftOverlay from '../../views/dashboard/components/AIDraftOverlay.vue'
import { useAgentStore } from '@/stores/modules/agent'

// Register stubs for Icons to prevent warning logs
config.global.stubs = {
  ...config.global.stubs,
  'CloseOutlined': defineComponent({ setup() { return () => h('span', { class: 'close-icon' }) } }),
  'DeleteOutlined': defineComponent({ setup() { return () => h('span', { class: 'delete-icon' }) } }),
  'PlusOutlined': defineComponent({ setup() { return () => h('span', { class: 'plus-icon' }) } }),
  'ThunderboltOutlined': defineComponent({ setup() { return () => h('span', { class: 'lightning-icon' }) } }),
  'SendOutlined': defineComponent({ setup() { return () => h('span', { class: 'send-icon' }) } })
}

describe('AIDraftOverlay.vue Component Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render nothing if activeDraftType is null', () => {
    const store = useAgentStore()
    store.activeDraftType = null
    const wrapper = mount(AIDraftOverlay)
    expect(wrapper.find('.ai-draft-overlay-wrapper').exists()).toBe(false)
  })

  it('should render requirement_split list and support CRUD locally', async () => {
    const store = useAgentStore()
    await store.triggerRequirementSplit('req-1', '测试上传功能')
    store.copilotState = 'waiting_approval' // Bypass async animation delays
    
    const wrapper = mount(AIDraftOverlay)
    expect(wrapper.find('.ai-draft-overlay-wrapper').exists()).toBe(true)
    expect(wrapper.find('.split-tasks-stage').exists()).toBe(true)
    
    // Check initial subtask rows are rendered
    const rows = wrapper.findAll('.draft-task-row')
    expect(rows.length).toBe(2)
    
    // Test Appending local task
    const addBtn = wrapper.find('.add-task-btn')
    await addBtn.trigger('click')
    expect(store.draftTasks.length).toBe(3)
    
    // Test Deleting local task
    const deleteBtn = wrapper.find('.row-delete-btn')
    await deleteBtn.trigger('click')
    expect(store.draftTasks.length).toBe(2)
  })

  it('should render what_if_simulation timeline and path warning card', async () => {
    const store = useAgentStore()
    await store.triggerWhatIfSimulation('sim-1', '排期延误对冲')
    store.copilotState = 'waiting_approval'

    const wrapper = mount(AIDraftOverlay)
    expect(wrapper.find('.simulation-stage').exists()).toBe(true)
    expect(wrapper.text()).toContain('2026-06-01')
    expect(wrapper.text()).toContain('2026-06-05')
    expect(wrapper.find('.sim-risk-card.yellow').exists()).toBe(true)
  })

  it('should render weekly_report preview and handle view toggle', async () => {
    const store = useAgentStore()
    await store.triggerWeeklyReport()
    store.copilotState = 'waiting_approval'

    const wrapper = mount(AIDraftOverlay)
    expect(wrapper.find('.report-stage').exists()).toBe(true)
    expect(wrapper.text()).toContain('智能整合多源周报')
    expect(wrapper.text()).toContain('ProManage-Frontend 开发工作整体就绪 85%')

    // Click Executive view tab
    const tabs = wrapper.findAll('.tab-btn')
    expect(tabs.length).toBe(2)
    await tabs[1]!.trigger('click')
    
    // Wait for the fast test setTimeout(1) in triggerPromptCorrection
    await new Promise(resolve => setTimeout(resolve, 15))
    expect(store.draftWeeklyReport).toContain('高管')
  })

  it('should trigger prompt correction when user inputs text and clicks send', async () => {
    const store = useAgentStore()
    await store.triggerRequirementSplit('req-1', '测试上传功能')
    store.copilotState = 'waiting_approval'

    const wrapper = mount(AIDraftOverlay)
    const textarea = wrapper.find('.hil-textarea')
    await textarea.setValue('增加安全审计任务并给QA智脑')
    
    const sendBtn = wrapper.find('.send-btn')
    await sendBtn.trigger('click')

    // Wait for the fast test setTimeout(1) in triggerPromptCorrection
    await new Promise(resolve => setTimeout(resolve, 15))

    // Verify chat message added
    expect(store.chatMessages.length).toBe(2) // User message + Hermes reply
    expect(store.chatMessages[0]!.content).toBe('增加安全审计任务并给QA智脑')
    expect(store.draftTasks.some(t => t.title.includes('安全审计'))).toBe(true)
  })

  it('should handle Apply and Reject footer button triggers', async () => {
    const store = useAgentStore()
    await store.triggerRequirementSplit('req-1', '测试上传功能')
    store.copilotState = 'waiting_approval'

    const wrapper = mount(AIDraftOverlay)
    
    // Click Reject
    const rejectBtn = wrapper.find('.footer-btn.reject')
    await rejectBtn.trigger('click')
    expect(store.activeDraftType).toBeNull()

    // Re-trigger
    await store.triggerRequirementSplit('req-1', '测试上传功能')
    store.copilotState = 'waiting_approval'
    const wrapper2 = mount(AIDraftOverlay)
    
    // Click Apply
    const applyBtn = wrapper2.find('.footer-btn.apply')
    await applyBtn.trigger('click')
    expect(store.copilotState).toBe('completed')
    expect(store.activeDraftType).toBeNull()
  })
})
