import type { MockMethod } from 'vite-plugin-mock'

const mockTasks = [
  { id: 1, title: '设计系统架构', description: '完成系统整体架构设计', projectId: 1, projectName: 'ProManage', sprintId: 1, sprintName: 'Sprint 1', assigneeId: 3, assignee: { id: 3, name: '李四', avatar: '' }, reporterId: 1, reporter: { id: 1, name: '管理员', avatar: '' }, status: 'done', priority: 'high', type: 'FEATURE', progress: 100, estimatedHours: 16, actualHours: 14, dueDate: '2024-06-20', labels: ['架构', '设计'], tags: ['架构', '设计'], createdAt: '2024-06-01T00:00:00Z', updatedAt: '2024-06-10T00:00:00Z', completed: true, subtaskCount: 0, completedSubtasks: 0, attachmentCount: 0, commentCount: 0 },
  { id: 2, title: '实现用户认证模块', description: '登录、注册、权限控制', projectId: 1, projectName: 'ProManage', sprintId: 1, sprintName: 'Sprint 1', assigneeId: 4, assignee: { id: 4, name: '王五', avatar: '' }, reporterId: 1, reporter: { id: 1, name: '管理员', avatar: '' }, status: 'done', priority: 'high', type: 'FEATURE', progress: 100, estimatedHours: 24, actualHours: 26, dueDate: '2024-06-25', labels: ['认证', '安全'], tags: ['认证', '安全'], createdAt: '2024-06-01T00:00:00Z', updatedAt: '2024-06-15T00:00:00Z', completed: true, subtaskCount: 0, completedSubtasks: 0, attachmentCount: 0, commentCount: 0 },
  { id: 3, title: '开发项目管理页面', description: '项目列表、创建、编辑页面', projectId: 1, projectName: 'ProManage', sprintId: 2, sprintName: 'Sprint 2', assigneeId: 3, assignee: { id: 3, name: '李四', avatar: '' }, reporterId: 2, reporter: { id: 2, name: '张三', avatar: '' }, status: 'in_progress', priority: 'high', type: 'FEATURE', progress: 75, estimatedHours: 32, actualHours: 24, dueDate: '2024-07-05', labels: ['前端', '项目'], tags: ['前端', '项目'], createdAt: '2024-06-05T00:00:00Z', updatedAt: '2024-06-18T00:00:00Z', completed: false, subtaskCount: 0, completedSubtasks: 0, attachmentCount: 0, commentCount: 0 },
  { id: 4, title: '开发任务看板', description: '拖拽式任务看板实现', projectId: 1, projectName: 'ProManage', sprintId: 2, sprintName: 'Sprint 2', assigneeId: 2, assignee: { id: 2, name: '张三', avatar: '' }, reporterId: 1, reporter: { id: 1, name: '管理员', avatar: '' }, status: 'in_progress', priority: 'medium', type: 'FEATURE', progress: 60, estimatedHours: 40, actualHours: 22, dueDate: '2024-07-10', labels: ['前端', '看板'], tags: ['前端', '看板'], createdAt: '2024-06-08T00:00:00Z', updatedAt: '2024-06-17T00:00:00Z', completed: false, subtaskCount: 0, completedSubtasks: 0, attachmentCount: 0, commentCount: 0 },
  { id: 5, title: '编写单元测试', description: '为核心模块编写单元测试', projectId: 1, projectName: 'ProManage', sprintId: 2, sprintName: 'Sprint 2', assigneeId: 5, assignee: { id: 5, name: '赵六', avatar: '' }, reporterId: 1, reporter: { id: 1, name: '管理员', avatar: '' }, status: 'todo', priority: 'medium', type: 'TEST', progress: 0, estimatedHours: 20, actualHours: 0, dueDate: '2024-07-15', labels: ['测试'], tags: ['测试'], createdAt: '2024-06-10T00:00:00Z', updatedAt: '2024-06-10T00:00:00Z', completed: false, subtaskCount: 0, completedSubtasks: 0, attachmentCount: 0, commentCount: 0 },
  { id: 6, title: '修复登录页样式问题', description: '移动端适配和暗色模式', projectId: 1, projectName: 'ProManage', sprintId: 2, sprintName: 'Sprint 2', assigneeId: 6, assignee: { id: 6, name: '孙七', avatar: '' }, reporterId: 2, reporter: { id: 2, name: '张三', avatar: '' }, status: 'todo', priority: 'low', type: 'BUG', progress: 0, estimatedHours: 8, actualHours: 0, dueDate: '2024-07-08', labels: ['UI', 'Bug'], tags: ['UI', 'Bug'], createdAt: '2024-06-12T00:00:00Z', updatedAt: '2024-06-12T00:00:00Z', completed: false, subtaskCount: 0, completedSubtasks: 0, attachmentCount: 0, commentCount: 0 },
  { id: 7, title: '性能优化', description: '首屏加载速度优化', projectId: 1, projectName: 'ProManage', sprintId: 3, sprintName: 'Sprint 3', assigneeId: 4, assignee: { id: 4, name: '王五', avatar: '' }, reporterId: 1, reporter: { id: 1, name: '管理员', avatar: '' }, status: 'todo', priority: 'high', type: 'FEATURE', progress: 0, estimatedHours: 16, actualHours: 0, dueDate: '2024-07-20', labels: ['性能'], tags: ['性能'], createdAt: '2024-06-15T00:00:00Z', updatedAt: '2024-06-15T00:00:00Z', completed: false, subtaskCount: 0, completedSubtasks: 0, attachmentCount: 0, commentCount: 0 }
]

const mockSprints = [
  { id: 1, projectId: 1, name: 'Sprint 1', goal: '完成基础架构和认证', status: 'CLOSED', startDate: '2024-06-01', endDate: '2024-06-15', progress: 100 },
  { id: 2, projectId: 1, name: 'Sprint 2', goal: '核心功能开发', status: 'ACTIVE', startDate: '2024-06-16', endDate: '2024-06-30', progress: 68 },
  { id: 3, projectId: 1, name: 'Sprint 3', goal: '测试和优化', status: 'PLANNING', startDate: '2024-07-01', endDate: '2024-07-15', progress: 0 }
]

export default [
  {
    url: '/api/v1/tasks',
    method: 'get',
    response: ({ query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      let list = [...mockTasks]
      if (query?.status) list = list.filter(t => t.status === query.status)
      if (query?.projectId) list = list.filter(t => t.projectId === Number(query.projectId))
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/projects/:projectId/tasks',
    method: 'get',
    response: ({ params, query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      const projectId = params?.projectId ? Number(params.projectId) : 1
      let list = mockTasks.filter(t => t.projectId === projectId)
      if (query?.status) list = list.filter(t => t.status === query.status)
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/tasks/:id',
    method: 'get',
    response: ({ params }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const task = mockTasks.find(t => t.id === tid) || mockTasks[0]
      return { code: 200, message: 'success', data: task, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:projectId/tasks',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '创建成功', data: { id: Date.now(), ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/tasks/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const task = mockTasks.find(t => t.id === tid) || mockTasks[0]
      return { code: 200, message: '更新成功', data: { ...task, ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/tasks/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/tasks/:id/status',
    method: 'put',
    response: ({ params, body }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const task = mockTasks.find(t => t.id === tid) || mockTasks[0]
      return { code: 200, message: '状态更新成功', data: { ...task, status: body?.status || task.status }, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/tasks/:id/assign',
    method: 'put',
    response: ({ params, body }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const task = mockTasks.find(t => t.id === tid) || mockTasks[0]
      return { code: 200, message: '分配成功', data: { ...task, assigneeId: body?.assigneeId || task.assigneeId }, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/tasks/:id/progress',
    method: 'put',
    response: ({ params, body }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const task = mockTasks.find(t => t.id === tid) || mockTasks[0]
      return { code: 200, message: '进度更新成功', data: { ...task, progress: body?.progress ?? task.progress }, timestamp: Date.now() }
    }
  },
  {
    url: '/tasks/stats',
    method: 'get',
    response: ({ query }: any) => {
      return {
        code: 200, message: 'success',
        data: {
          total: 7,
          byStatus: { todo: 3, in_progress: 2, done: 2 },
          byPriority: { high: 4, medium: 2, low: 1 },
          byType: { feature: 5, bug: 1, test: 1 },
          overdueCount: 0,
          completionRate: 28.6,
          averageProgress: 48
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/tasks/tags',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: ['架构', '设计', '认证', '安全', '前端', '项目', '看板', '测试', 'UI', 'Bug', '性能'], timestamp: Date.now() }
    }
  },
  {
    url: '/sprints',
    method: 'get',
    response: ({ query }: any) => {
      let list = [...mockSprints]
      if (query?.projectId) list = list.filter(s => s.projectId === Number(query.projectId))
      return { code: 200, message: 'success', data: list, timestamp: Date.now() }
    }
  },
  {
    url: '/sprints',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '创建成功', data: { id: Date.now(), ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/sprints/:id',
    method: 'put',
    response: ({ body }: any) => {
      return { code: 200, message: '更新成功', data: body, timestamp: Date.now() }
    }
  },
  {
    url: '/sprints/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  }
] as MockMethod[]
