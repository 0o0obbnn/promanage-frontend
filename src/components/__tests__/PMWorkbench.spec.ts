import { mount, config } from '@vue/test-utils'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { defineComponent, h } from 'vue'
import PMWorkbench from '../../views/dashboard/components/PMWorkbench.vue'
import { useAgentStore } from '@/stores/modules/agent'

// Register stubs for Icons and Ant Design Components to prevent warning logs and support interaction tests
config.global.stubs = {
  ...config.global.stubs,
  'LineChartOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-line' }) } }),
  'ThunderboltOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-bolt' }) } }),
  'DeploymentUnitOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-split' }) } }),
  'AreaChartOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-area' }) } }),
  'TeamOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-team' }) } }),
  'AlertOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-alert' }) } }),
  'ExclamationCircleOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-exclamation' }) } }),
  'CalendarOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-calendar' }) } }),
  'AuditOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-audit' }) } }),
  'CheckSquareOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-checksquare' }) } }),
  'PlusOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-plus' }) } }),
  'DeleteOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-delete' }) } }),
  'VideoCameraOutlined': defineComponent({ setup() { return () => h('span', { class: 'icon-videocamera' }) } }),
  'AInput': defineComponent({
    props: ['value'],
    emits: ['update:value', 'pressEnter'],
    setup(props, { emit }) {
      return () => h('input', {
        class: 'cyber-todo-input',
        value: props.value,
        onInput: (e: any) => emit('update:value', e.target.value),
        onKeydown: (e: KeyboardEvent) => {
          if (e.key === 'Enter') emit('pressEnter')
        }
      })
    }
  }),
  'ACheckbox': defineComponent({
    props: ['checked'],
    emits: ['update:checked'],
    setup(props, { emit }) {
      const handleChange = (e: any) => emit('update:checked', e.target.checked)
      return () => h('input', {
        type: 'checkbox',
        class: 'cyber-todo-checkbox',
        checked: props.checked,
        onInput: handleChange,
        onChange: handleChange
      })
    }
  }),
  'AButton': defineComponent({
    setup(props, { slots }) {
      return () => h('button', {}, slots.default?.())
    }
  })
}

describe('PMWorkbench.vue Morning Cockpit Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render the cockpit header and subtitle desc', () => {
    const wrapper = mount(PMWorkbench)
    expect(wrapper.find('.sci-fi-sub-title').text()).toBe('PM Morning Cockpit 晨间智脑驾驶舱')
    expect(wrapper.text()).toContain('“事找人”全局感知机制')
  })

  it('should render Area 1 (Morning Briefing) with store statistics', () => {
    const store = useAgentStore()
    const wrapper = mount(PMWorkbench)
    
    expect(wrapper.find('.briefing-area').exists()).toBe(true)
    expect(wrapper.find('.summary-text').text()).toBe(store.dailyPulseBrief)
  })

  it('should render Area 2 (Priorities Action Cards) and bind action triggers correctly', async () => {
    const store = useAgentStore()
    const triggerRequirementSplitSpy = vi.spyOn(store, 'triggerRequirementSplit')
    const triggerWhatIfSimulationSpy = vi.spyOn(store, 'triggerWhatIfSimulation')
    const triggerWeeklyReportSpy = vi.spyOn(store, 'triggerWeeklyReport')

    const wrapper = mount(PMWorkbench)
    expect(wrapper.find('.priorities-area').exists()).toBe(true)

    // Trigger Requirement Split
    const reqSplitBtn = wrapper.find('.req-split-card .cyber-action-btn')
    await reqSplitBtn.trigger('click')
    expect(triggerRequirementSplitSpy).toHaveBeenCalledWith('REQ-401', '智能文件直传与剪切组件')

    // Trigger What-If Simulation
    const whatIfBtn = wrapper.find('.whatif-card .cyber-action-btn')
    await whatIfBtn.trigger('click')
    expect(triggerWhatIfSimulationSpy).toHaveBeenCalledWith('sim-1', '核心支付接口改解延期模拟')

    // Trigger Weekly Report
    const weeklyBtn = wrapper.find('.report-card .cyber-action-btn')
    await weeklyBtn.trigger('click')
    expect(triggerWeeklyReportSpy).toHaveBeenCalled()
  })

  it('should render Area 3 (Developer Load / Fatigue Gauge)', () => {
    const wrapper = mount(PMWorkbench)
    expect(wrapper.find('.team-load-area').exists()).toBe(true)
    expect(wrapper.text()).toContain('小明')
    expect(wrapper.text()).toContain('疲劳红线: 88')
    expect(wrapper.text()).toContain('小华')
    expect(wrapper.text()).toContain('小红')
  })

  it('should render Area 4 (Organizational Anti-Patterns) and invoke loop correction', async () => {
    const store = useAgentStore()
    const triggerRequirementSplitSpy = vi.spyOn(store, 'triggerRequirementSplit')

    const wrapper = mount(PMWorkbench)
    expect(wrapper.find('.anti-pattern-area').exists()).toBe(true)
    
    const patterns = wrapper.findAll('.anti-pattern-row')
    expect(patterns.length).toBe(store.antiPatterns.length)
    expect(patterns[0]!.text()).toContain('需求漫灌')

    // Click double-loop intervention button on the first anti-pattern
    const interveneBtn = patterns[0]!.find('.ap-intervene-btn')
    await interveneBtn.trigger('click')
    expect(triggerRequirementSplitSpy).toHaveBeenCalledWith(
      'ap-split',
      '双环自愈: 拆解【需求漫灌】的干预工作项'
    )
  })

  it('should render dual tabs and switch between Team Cockpit and PM Personal Workspace', async () => {
    const wrapper = mount(PMWorkbench)
    
    // Assert both tab buttons exist
    const tabs = wrapper.findAll('.workbench-tabs .tab-btn')
    expect(tabs.length).toBe(2)
    expect(tabs[0]!.text()).toContain('团队健康大盘')
    expect(tabs[1]!.text()).toContain('PM 个人日程与代办')

    // Initially Team Cockpit is visible
    expect(wrapper.find('.pm-personal-grid').exists()).toBe(false)
    expect(wrapper.find('.cockpit-grid').exists()).toBe(true)

    // Switch to PM Personal tab
    await tabs[1]!.trigger('click')
    expect(wrapper.find('.pm-personal-grid').exists()).toBe(true)
    expect(wrapper.find('.team-load-area').exists()).toBe(false) // team area hidden
  })

  it('should handle daily agenda meetings within PM Personal tab', async () => {
    const wrapper = mount(PMWorkbench)
    const tabs = wrapper.findAll('.workbench-tabs .tab-btn')
    await tabs[1]!.trigger('click')

    expect(wrapper.find('.agenda-area').exists()).toBe(true)
    expect(wrapper.text()).toContain('每日研发站会 (Daily Scrum)')
    expect(wrapper.text()).toContain('跨部门需求红线评审会')

    // Find "Join Meeting" button for the ongoing meeting and click it
    const joinBtn = wrapper.find('.join-btn')
    expect(joinBtn.exists()).toBe(true)
    await joinBtn.trigger('click') // triggers handleJoinMeeting
  })

  it('should process pending approvals (Approve / Reject) in PM Personal Workspace', async () => {
    const wrapper = mount(PMWorkbench)
    const tabs = wrapper.findAll('.workbench-tabs .tab-btn')
    await tabs[1]!.trigger('click')

    expect(wrapper.find('.approvals-area').exists()).toBe(true)
    
    // Check initial list has 3 items
    let approvalRows = wrapper.findAll('.approval-row-item')
    expect(approvalRows.length).toBe(3)
    expect(approvalRows[0]!.text()).toContain('APP-101')

    // Approve the first one
    const approveBtn = approvalRows[0]!.find('.cyber-approve-btn')
    await approveBtn.trigger('click')

    // Assert first approval row is removed
    approvalRows = wrapper.findAll('.approval-row-item')
    expect(approvalRows.length).toBe(2)
    expect(wrapper.text()).not.toContain('APP-101')

    // Reject the next one (which is now the first)
    const rejectBtn = approvalRows[0]!.find('.cyber-reject-btn')
    await rejectBtn.trigger('click')

    approvalRows = wrapper.findAll('.approval-row-item')
    expect(approvalRows.length).toBe(1)
  })

  it('should support PM personal to-do list (Add, Toggle Check, Delete)', async () => {
    const wrapper = mount(PMWorkbench)
    const tabs = wrapper.findAll('.workbench-tabs .tab-btn')
    await tabs[1]!.trigger('click')

    expect(wrapper.find('.personal-todos-area').exists()).toBe(true)
    
    // Check initial list length
    let todoItems = wrapper.findAll('.todo-item-row')
    expect(todoItems.length).toBe(4)

    // Add new custom personal todo
    const input = wrapper.find('.cyber-todo-input')
    await input.setValue('找测试组长沟通自动化覆盖率阻碍')
    const addBtn = wrapper.find('.cyber-add-btn')
    await addBtn.trigger('click')

    // Assert length increases
    todoItems = wrapper.findAll('.todo-item-row')
    expect(todoItems.length).toBe(5)
    expect(todoItems[0]!.text()).toContain('找测试组长沟通自动化覆盖率阻碍')

    // Toggle completed state
    wrapper.vm.personalTodos[0].completed = true
    await wrapper.vm.$nextTick()
    
    todoItems = wrapper.findAll('.todo-item-row')
    expect(todoItems[0]!.classes()).toContain('completed')

    // Delete todo item
    const deleteBtn = todoItems[0]!.find('.delete-todo-btn')
    await deleteBtn.trigger('click')

    todoItems = wrapper.findAll('.todo-item-row')
    expect(todoItems.length).toBe(4)
    expect(wrapper.text()).not.toContain('找测试组长沟通自动化覆盖率阻碍')
  })
})

