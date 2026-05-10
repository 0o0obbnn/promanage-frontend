import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import dayjs from 'dayjs'
import TaskFormModal from './TaskFormModal.vue'
import { taskApi } from '@/api/modules/task'
import { message } from 'ant-design-vue'
import { useUserStore } from '@/stores/modules/user'

// Mock dependencies
vi.mock('@/api/modules/task')
vi.mock('ant-design-vue', () => ({
  message: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

describe('TaskFormModal', () => {
  const mockUsers = [
    { id: 1, name: '张三' },
    { id: 2, name: '李四' },
    { id: 3, name: '王五' }
  ]

  const createWrapper = (props = {}) => {
    const pinia = createPinia()
    setActivePinia(pinia)
    const userStore = useUserStore()
    userStore.userInfo = { id: 1, username: 'testuser' }

    return mount(TaskFormModal, {
      props: {
        visible: true,
        projectId: 1,
        users: mockUsers,
        ...props
      },
      global: {
        plugins: [pinia],
        stubs: {
          'a-modal': {
            template: '<div><slot /></div>',
            props: ['open', 'title', 'confirmLoading']
          },
          'a-form': {
            template: '<div><slot /></div>',
            props: ['model', 'rules', 'layout'],
            methods: {
              validate: () => Promise.resolve(),
              resetFields: () => {}
            }
          },
          'a-form-item': {
            template: '<div><slot /></div>',
            props: ['label', 'name']
          },
          'a-input': {
            template: '<input />',
            props: ['value', 'placeholder']
          },
          'a-textarea': {
            template: '<textarea />',
            props: ['value', 'placeholder', 'rows']
          },
          'a-select': {
            template: '<div><slot /></div>',
            props: ['value', 'placeholder', 'filterOption', 'mode', 'allowClear']
          },
          'a-select-option': {
            template: '<option :value="value"><slot /></option>',
            props: ['value']
          },
          'a-date-picker': {
            template: '<input />',
            props: ['value']
          },
          'a-input-number': {
            template: '<input type="number" />',
            props: ['value', 'min']
          },
          'a-row': {
            template: '<div><slot /></div>',
            props: ['gutter']
          },
          'a-col': {
            template: '<div><slot /></div>',
            props: ['span']
          }
        }
      }
    })
  }

  it('renders correctly for create mode', () => {
    const wrapper = createWrapper()
    expect(wrapper.find('div').exists()).toBe(true)
    expect(wrapper.vm.isEditMode).toBe(false)
  })

  it('renders correctly for edit mode', () => {
    const wrapper = createWrapper({
      task: {
        id: 1,
        title: '测试任务',
        description: '这是一个测试任务',
        assigneeId: 1,
        reporterId: 2,
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: '2023-12-31',
        estimatedHours: 8,
        labels: ['bug', 'urgent']
      }
    })
    expect(wrapper.vm.isEditMode).toBe(true)
  })

  it('initializes form with default values for create mode', () => {
    const wrapper = createWrapper()
    const formState = wrapper.vm.formState
    expect(formState.title).toBe('')
    expect(formState.description).toBe('')
    expect(formState.assigneeId).toBe(null)
    expect(formState.reporterId).toBe(1)
    expect(formState.status).toBe('TODO')
    expect(formState.priority).toBe('MEDIUM')
    expect(formState.dueDate).toBe(null)
    expect(formState.estimatedHours).toBe(null)
    expect(formState.labels).toEqual([])
  })

  it('populates form with task data in edit mode', async () => {
    const wrapper = createWrapper({
      task: {
        id: 1,
        title: '测试任务',
        description: '这是一个测试任务',
        assigneeId: 1,
        reporterId: 2,
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: '2023-12-31',
        estimatedHours: 8,
        labels: ['bug', 'urgent']
      }
    })

    // Toggle visible to trigger the watcher (no immediate: true in component)
    await wrapper.setProps({ visible: false })
    await wrapper.setProps({ visible: true })

    const formState = wrapper.vm.formState
    expect(formState.title).toBe('测试任务')
    expect(formState.description).toBe('这是一个测试任务')
    expect(formState.assigneeId).toBe(1)
    expect(formState.reporterId).toBe(2)
    expect(formState.status).toBe('IN_PROGRESS')
    expect(formState.priority).toBe('HIGH')
    expect(formState.dueDate).toEqual(dayjs('2023-12-31'))
    expect(formState.estimatedHours).toBe(8)
    expect(formState.labels).toEqual(['bug', 'urgent'])
  })

  it('resets form when switching from edit to create mode', async () => {
    const wrapper = createWrapper({
      task: {
        id: 1,
        title: '测试任务',
        description: '这是一个测试任务',
        assigneeId: 1,
        reporterId: 2,
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: '2023-12-31',
        estimatedHours: 8,
        labels: ['bug', 'urgent']
      }
    })

    await wrapper.setProps({ visible: false })
    await wrapper.setProps({ visible: true, task: null })

    const formState = wrapper.vm.formState
    expect(formState.title).toBe('')
    expect(formState.description).toBe('')
    expect(formState.assigneeId).toBe(null)
    expect(formState.reporterId).toBe(1)
    expect(formState.status).toBe('TODO')
    expect(formState.priority).toBe('MEDIUM')
    expect(formState.dueDate).toBe(null)
    expect(formState.estimatedHours).toBe(null)
    expect(formState.labels).toEqual([])
  })

  it('validates task title', () => {
    const wrapper = createWrapper()
    const titleRule = wrapper.vm.rules.title

    expect(titleRule[0].required).toBe(true)
    expect(titleRule[1].max).toBe(200)
    expect(titleRule[1].message).toContain('标题长度不超过 200 个字符')
  })

  it('validates reporter field', () => {
    const wrapper = createWrapper()
    const reporterRule = wrapper.vm.rules.reporterId[0]

    expect(reporterRule.required).toBe(true)
    expect(reporterRule.message).toBe('请选择报告人')
  })

  it('submits form to create task', async () => {
    const mockResponse = { id: 1, title: '新任务' }
    vi.mocked(taskApi.createTask).mockResolvedValue(mockResponse)

    const wrapper = createWrapper()
    wrapper.vm.formState.title = '新任务'
    wrapper.vm.formState.description = '新任务描述'
    wrapper.vm.formState.assigneeId = 1
    wrapper.vm.formState.reporterId = 2
    wrapper.vm.formState.status = 'IN_PROGRESS'
    wrapper.vm.formState.priority = 'HIGH'
    wrapper.vm.formState.dueDate = dayjs('2023-12-31')
    wrapper.vm.formState.estimatedHours = 8
    wrapper.vm.formState.labels = ['bug', 'urgent']

    await wrapper.vm.handleSubmit()

    expect(taskApi.createTask).toHaveBeenCalledWith({
      title: '新任务',
      description: '新任务描述',
      assigneeId: 1,
      projectId: 1,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: '2023-12-31',
      estimatedHours: 8,
      tags: ['bug', 'urgent']
    })

    expect(message.success).toHaveBeenCalledWith('任务创建成功')
  })

  it('submits form to update task', async () => {
    const wrapper = createWrapper({
      task: {
        id: 1,
        title: '测试任务',
        description: '测试描述',
        assigneeId: 1,
        reporterId: 2,
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: '2023-12-31',
        estimatedHours: 8,
        labels: ['bug', 'urgent']
      }
    })

    // Toggle visible to trigger the watcher (no immediate: true in component)
    await wrapper.setProps({ visible: false })
    await wrapper.setProps({ visible: true })

    const mockResponse = { id: 1, title: '更新任务' }
    vi.mocked(taskApi.updateTask).mockResolvedValue(mockResponse)

    wrapper.vm.formState.title = '更新任务'
    wrapper.vm.formState.description = '更新描述'

    await wrapper.vm.handleSubmit()

    expect(taskApi.updateTask).toHaveBeenCalledWith(1, {
      title: '更新任务',
      description: '更新描述',
      assigneeId: 1,
      projectId: 1,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: '2023-12-31',
      estimatedHours: 8,
      tags: ['bug', 'urgent']
    })

    expect(message.success).toHaveBeenCalledWith('任务更新成功')
  })

  it('handles form submission errors', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('创建失败')
    vi.mocked(taskApi.createTask).mockRejectedValue(error)

    const wrapper = createWrapper()
    wrapper.vm.formState.title = '新任务'
    wrapper.vm.formState.assigneeId = 1
    wrapper.vm.formState.reporterId = 2

    await wrapper.vm.handleSubmit()

    expect(console.error).toHaveBeenCalledWith('任务表单提交失败:', error)
    spy.mockRestore()
  })

  it('emits events correctly', async () => {
    const wrapper = createWrapper()

    await wrapper.vm.handleCancel()
    expect(wrapper.emitted('update:visible')).toBeTruthy()
    expect(wrapper.emitted('update:visible')[0]).toEqual([false])

    vi.mocked(taskApi.createTask).mockResolvedValue({ id: 1 })
    wrapper.vm.formState.title = '新任务'
    wrapper.vm.formState.reporterId = 2

    await wrapper.vm.handleSubmit()

    expect(wrapper.emitted('success')).toBeTruthy()
    expect(wrapper.emitted('update:visible')[1]).toEqual([false])
  })

  it('filters user options correctly', () => {
    const wrapper = createWrapper()
    const option = {
      children: [
        {
          children: '张三'
        }
      ]
    }

    expect(wrapper.vm.filterUserOption('三', option)).toBe(true)
    expect(wrapper.vm.filterUserOption('李', option)).toBe(false)
  })

  it('shows loading state during submission', async () => {
    let resolveCreate: (value: any) => void

    const createPromise = new Promise(resolve => {
      resolveCreate = resolve
    })

    vi.mocked(taskApi.createTask).mockReturnValue(createPromise as any)

    const wrapper = createWrapper()
    wrapper.vm.formState.title = '新任务'
    wrapper.vm.formState.reporterId = 2

    const submitPromise = wrapper.vm.handleSubmit()

    await Promise.resolve()
    expect(wrapper.vm.loading).toBe(true)

    resolveCreate!({ id: 1, title: '新任务' })
    await submitPromise

    expect(wrapper.vm.loading).toBe(false)
  })

  it('handles null due date correctly', async () => {
    const wrapper = createWrapper()
    wrapper.vm.formState.title = '新任务'
    wrapper.vm.formState.assigneeId = 1
    wrapper.vm.formState.reporterId = 2
    wrapper.vm.formState.dueDate = null

    vi.mocked(taskApi.createTask).mockResolvedValue({ id: 1 })

    await wrapper.vm.handleSubmit()

    expect(taskApi.createTask).toHaveBeenCalledWith(
      expect.objectContaining({
        dueDate: undefined
      })
    )
  })

  it('handles empty labels correctly', async () => {
    const wrapper = createWrapper()
    wrapper.vm.formState.title = '新任务'
    wrapper.vm.formState.assigneeId = 1
    wrapper.vm.formState.reporterId = 2
    wrapper.vm.formState.labels = []

    vi.mocked(taskApi.createTask).mockResolvedValue({ id: 1 })

    await wrapper.vm.handleSubmit()

    expect(taskApi.createTask).toHaveBeenCalledWith(
      expect.objectContaining({
        tags: []
      })
    )
  })
})
