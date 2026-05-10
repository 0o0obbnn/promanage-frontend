import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import dayjs from 'dayjs'
import ProjectFormModal from './ProjectFormModal.vue'
import { projectApi } from '@/api/modules/project'
import { message } from 'ant-design-vue'

// Mock dependencies
vi.mock('@/api/modules/project')
vi.mock('ant-design-vue', () => ({
  message: {
    success: vi.fn(),
    error: vi.fn()
  }
}))

describe('ProjectFormModal', () => {
  const mockUsers = [
    { id: 1, name: '张三' },
    { id: 2, name: '李四' },
    { id: 3, name: '王五' }
  ]

  const createWrapper = (props = {}) => {
    return mount(ProjectFormModal, {
      props: {
        visible: true,
        users: mockUsers,
        ...props
      },
      global: {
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
            template: '<input :placeholder="placeholder" :disabled="disabled" />',
            props: ['value', 'placeholder', 'disabled']
          },
          'a-textarea': {
            template: '<textarea />',
            props: ['value', 'placeholder', 'rows']
          },
          'a-select': {
            template: '<div><slot /></div>',
            props: ['value', 'placeholder', 'filterOption']
          },
          'a-select-option': {
            template: '<option :value="value"><slot /></option>',
            props: ['value']
          },
          'a-range-picker': {
            template: '<input />',
            props: ['value']
          },
          'a-radio-group': {
            template: '<div><slot /></div>',
            props: ['value']
          },
          'a-radio': {
            template: '<input type="radio" />',
            props: ['value']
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
      project: {
        id: 1,
        name: '测试项目',
        key: 'TEST',
        description: '这是一个测试项目',
        leaderId: 1,
        startDate: '2023-01-01',
        endDate: '2023-12-31',
        status: 'ACTIVE',
        visibility: 'PUBLIC'
      }
    })
    expect(wrapper.vm.isEditMode).toBe(true)
  })

  it('validates project name', () => {
    const wrapper = createWrapper()
    const nameRule = wrapper.vm.rules.name[0]
    expect(nameRule.required).toBe(true)

    const minLengthRule = wrapper.vm.rules.name[1]
    expect(minLengthRule.min).toBe(2)
    expect(minLengthRule.max).toBe(100)
  })

  it('validates project key', () => {
    const wrapper = createWrapper()
    const keyRule = wrapper.vm.rules.key

    expect(keyRule[0].required).toBe(true)
    expect(keyRule[1].pattern).toEqual(/^[A-Z0-9_-]{2,50}$/)
    expect(keyRule[1].message).toContain('需为2-50个大写字母、数字、下划线或连字符')
  })

  it('validates project leader', () => {
    const wrapper = createWrapper()
    const leaderRule = wrapper.vm.rules.leaderId[0]

    expect(leaderRule.required).toBe(true)
    expect(leaderRule.message).toBe('请选择项目负责人')
  })

  it('validates description length', () => {
    const wrapper = createWrapper()
    const descRule = wrapper.vm.rules.description[0]

    expect(descRule.max).toBe(500)
    expect(descRule.message).toContain('长度不超过 500 个字符')
  })

  it('disables project key in edit mode', () => {
    const wrapper = createWrapper({
      project: {
        id: 1,
        name: '测试项目',
        key: 'TEST',
        description: '测试描述',
        leaderId: 1,
        status: 'ACTIVE',
        visibility: 'PUBLIC'
      }
    })

    const keyInput = wrapper.find('input[placeholder="例如: PROJ (2-10个大写字母)"]')
    expect(keyInput.attributes('disabled')).toBeDefined()
  })

  it('populates form with project data in edit mode', () => {
    const wrapper = createWrapper({
      project: {
        id: 1,
        name: '测试项目',
        key: 'TEST',
        description: '测试描述',
        leaderId: 1,
        startDate: '2023-01-01',
        endDate: '2023-12-31',
        status: 'ACTIVE',
        visibility: 'PUBLIC'
      }
    })

    const formState = wrapper.vm.formState
    expect(formState.name).toBe('测试项目')
    expect(formState.key).toBe('TEST')
    expect(formState.description).toBe('测试描述')
    expect(formState.leaderId).toBe(1)
    expect(formState.status).toBe('ACTIVE')
    expect(formState.visibility).toBe('PUBLIC')
    expect(formState.dateRange).toEqual([
      dayjs('2023-01-01'),
      dayjs('2023-12-31')
    ])
  })

  it('resets form when switching from edit to create mode', async () => {
    const wrapper = createWrapper({
      project: {
        id: 1,
        name: '测试项目',
        key: 'TEST',
        description: '测试描述',
        leaderId: 1,
        status: 'ACTIVE',
        visibility: 'PUBLIC'
      }
    })

    await wrapper.setProps({ visible: false })
    await wrapper.setProps({ visible: true, project: null })

    const formState = wrapper.vm.formState
    expect(formState.name).toBe('')
    expect(formState.key).toBe('')
    expect(formState.description).toBe('')
    expect(formState.leaderId).toBe(null)
    expect(formState.status).toBe('PLANNING')
    expect(formState.visibility).toBe('PRIVATE')
    expect(formState.dateRange).toBe(null)
  })

  it('submits form to create project', async () => {
    const mockResponse = { id: 1, name: '新项目' }
    vi.mocked(projectApi.createProject).mockResolvedValue(mockResponse)

    const wrapper = createWrapper()
    wrapper.vm.formState.name = '新项目'
    wrapper.vm.formState.key = 'NEW'
    wrapper.vm.formState.description = '新项目描述'
    wrapper.vm.formState.leaderId = 1
    wrapper.vm.formState.dateRange = [dayjs('2023-01-01'), dayjs('2023-12-31')]
    wrapper.vm.formState.status = 'ACTIVE'
    wrapper.vm.formState.visibility = 'PUBLIC'

    await wrapper.vm.handleSubmit()

    expect(projectApi.createProject).toHaveBeenCalledWith({
      name: '新项目',
      key: 'NEW',
      code: 'NEW',
      description: '新项目描述',
      leaderId: 1,
      startDate: '2023-01-01',
      endDate: '2023-12-31',
      status: 'ACTIVE',
      visibility: 'PUBLIC'
    })

    expect(message.success).toHaveBeenCalledWith('项目创建成功')
  })

  it('submits form to update project', async () => {
    const mockResponse = { id: 1, name: '更新项目' }
    vi.mocked(projectApi.updateProject).mockResolvedValue(mockResponse)

    const wrapper = createWrapper({
      project: {
        id: 1,
        name: '测试项目',
        key: 'TEST',
        description: '测试描述',
        leaderId: 1,
        status: 'ACTIVE',
        visibility: 'PUBLIC'
      }
    })

    wrapper.vm.formState.name = '更新项目'
    wrapper.vm.formState.description = '更新描述'

    await wrapper.vm.handleSubmit()

    expect(projectApi.updateProject).toHaveBeenCalledWith(1, {
      name: '更新项目',
      key: 'TEST',
      code: 'TEST',
      description: '更新描述',
      leaderId: 1,
      status: 'ACTIVE',
      visibility: 'PUBLIC',
      startDate: undefined,
      endDate: undefined
    })

    expect(message.success).toHaveBeenCalledWith('项目更新成功')
  })

  it('handles form submission errors', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const error = new Error('创建失败')
    vi.mocked(projectApi.createProject).mockRejectedValue(error)

    const wrapper = createWrapper()
    wrapper.vm.formState.name = '新项目'
    wrapper.vm.formState.key = 'NEW'
    wrapper.vm.formState.leaderId = 1

    await wrapper.vm.handleSubmit()

    expect(console.error).toHaveBeenCalledWith('表单提交失败:', error)
    spy.mockRestore()
  })

  it('emits events correctly', async () => {
    const wrapper = createWrapper()

    await wrapper.vm.handleCancel()
    expect(wrapper.emitted('update:visible')).toBeTruthy()
    expect(wrapper.emitted('update:visible')[0]).toEqual([false])

    vi.mocked(projectApi.createProject).mockResolvedValue({ id: 1 })
    wrapper.vm.formState.name = '新项目'
    wrapper.vm.formState.key = 'NEW'
    wrapper.vm.formState.leaderId = 1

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
    expect(wrapper.vm.filterUserOption('三', option)).toBe(true)
    expect(wrapper.vm.filterUserOption('李', option)).toBe(false)
  })

  it('shows loading state during submission', async () => {
    let resolveCreate: (value: any) => void

    const createPromise = new Promise(resolve => {
      resolveCreate = resolve
    })

    vi.mocked(projectApi.createProject).mockReturnValue(createPromise as any)

    const wrapper = createWrapper()
    wrapper.vm.formState.name = '新项目'
    wrapper.vm.formState.key = 'NEW'
    wrapper.vm.formState.leaderId = 1

    const submitPromise = wrapper.vm.handleSubmit()

    // Yield to microtask so loading = true runs after await validate()
    await Promise.resolve()
    expect(wrapper.vm.loading).toBe(true)

    resolveCreate!({ id: 1, name: '新项目' })
    await submitPromise

    expect(wrapper.vm.loading).toBe(false)
  })
})
