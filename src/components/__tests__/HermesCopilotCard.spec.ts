import { mount, config } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, h } from 'vue'
import HermesCopilotCard from '../../views/dashboard/components/HermesCopilotCard.vue'
import { useAgentStore } from '@/stores/modules/agent'

config.global.stubs = {
  ...config.global.stubs,
  'SendOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-send' }) } })
}

describe('HermesCopilotCard.vue upgraded tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render header state and wait placeholder when context title is missing', async () => {
    const store = useAgentStore()
    // Explicitly nullify currentContext to trigger the waiting v-else block
    store.currentContext = null as any
    
    const wrapper = mount(HermesCopilotCard)
    expect(wrapper.find('.main-title').text()).toBe('Hermes 智脑副驾驶')
    expect(wrapper.find('.sub-status.waiting').text()).toBe('正在主工作台待命...')
  })

  it('should render active CoT timeline when cotSteps is populated', async () => {
    const store = useAgentStore()
    store.cotSteps = [
      { id: '1', stepNumber: 1, nodeType: 'retrieval', type: 'retrieval', label: '拉取现有类似上传卡片模板', status: 'success' }
    ]
    
    const wrapper = mount(HermesCopilotCard)
    expect(wrapper.find('.cot-timeline').exists()).toBe(true)
    const nodes = wrapper.findAll('.cot-node')
    expect(nodes.length).toBe(1)
  })

  it('should display approval slide and invoke resolveApproval on button clicks', async () => {
    const store = useAgentStore()
    store.copilotState = 'waiting_approval'
    store.pendingApproval = {
      approvalId: 'APP-1',
      title: '发布拆分后的敏捷任务卡',
      action: 'Create tasks inside Pinia Stores',
      codeDiffBefore: 'const a = 1;',
      expectedOutcome: '自动下发子工单给相关开发和测试人员'
    }
    
    const resolveSpy = vi.spyOn(store, 'resolveApproval')
    const wrapper = mount(HermesCopilotCard)
    
    expect(wrapper.find('.approval-card-slide').exists()).toBe(true)
    expect(wrapper.find('.diff-container-box').exists()).toBe(true)

    // Click Approve
    const approveBtn = wrapper.find('.btn-approve')
    await approveBtn.trigger('click')
    expect(resolveSpy).toHaveBeenCalledWith('approved')
  })

  it('should display the prompt dock and trigger triggerPromptCorrection on submission', async () => {
    const store = useAgentStore()
    const triggerPromptSpy = vi.spyOn(store, 'triggerPromptCorrection')

    const wrapper = mount(HermesCopilotCard)
    expect(wrapper.find('.prompt-dock-section').exists()).toBe(true)

    const textarea = wrapper.find('.dock-textarea')
    await textarea.setValue('增加1名后端对冲风险')
    
    const sendBtn = wrapper.find('.dock-send-btn')
    await sendBtn.trigger('click')

    expect(triggerPromptSpy).toHaveBeenCalledWith('增加1名后端对冲风险')
  })

  it('should send quick pills on pill click', async () => {
    const store = useAgentStore()
    const triggerPromptSpy = vi.spyOn(store, 'triggerPromptCorrection')

    const wrapper = mount(HermesCopilotCard)
    const pills = wrapper.findAll('.quick-pill-row .pill')
    expect(pills.length).toBe(3)

    await pills[1]!.trigger('click')
    expect(triggerPromptSpy).toHaveBeenCalledWith('请帮我把本周周报切换成高管汇报视角')
  })
})
