import type { MockMethod } from 'vite-plugin-mock'

const mockProjects = [
  {
    id: 1,
    name: 'ProManage 项目管理系统',
    code: 'PROJ-001',
    description: '基于 Vue 3 + TypeScript 的现代化项目管理系统前端项目',
    leaderId: 1,
    leaderName: '管理员',
    status: 'ACTIVE',
    visibility: 'PUBLIC',
    startDate: '2024-01-01',
    endDate: '2024-12-31',
    progress: 68,
    memberCount: 7,
    taskCount: 45,
    completedTaskCount: 28,
    color: '#1890ff',
    priority: 1,
    type: 'WEB',
    isPublic: true,
    allowJoin: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-06-15T00:00:00Z'
  },
  {
    id: 2,
    name: '企业官网重构',
    code: 'PROJ-002',
    description: '公司官方网站全面重构，采用响应式设计和现代化技术栈',
    leaderId: 2,
    leaderName: '张三',
    status: 'ACTIVE',
    visibility: 'PUBLIC',
    startDate: '2024-03-01',
    endDate: '2024-08-31',
    progress: 45,
    memberCount: 4,
    taskCount: 32,
    completedTaskCount: 12,
    color: '#52c41a',
    priority: 2,
    type: 'WEB',
    isPublic: true,
    allowJoin: false,
    createdAt: '2024-03-01T00:00:00Z',
    updatedAt: '2024-06-10T00:00:00Z'
  },
  {
    id: 3,
    name: '移动端 App 开发',
    code: 'PROJ-003',
    description: '基于 Flutter 的跨平台移动应用开发',
    leaderId: 3,
    leaderName: '李四',
    status: 'PLANNING',
    visibility: 'PRIVATE',
    startDate: '2024-07-01',
    endDate: '2024-12-31',
    progress: 10,
    memberCount: 5,
    taskCount: 20,
    completedTaskCount: 2,
    color: '#faad14',
    priority: 1,
    type: 'APP',
    isPublic: false,
    allowJoin: false,
    createdAt: '2024-05-01T00:00:00Z',
    updatedAt: '2024-06-01T00:00:00Z'
  },
  {
    id: 4,
    name: '数据分析平台',
    code: 'PROJ-004',
    description: '基于 ECharts 的数据可视化分析平台',
    leaderId: 4,
    leaderName: '王五',
    status: 'ACTIVE',
    visibility: 'PRIVATE',
    startDate: '2024-02-01',
    endDate: '2024-09-30',
    progress: 55,
    memberCount: 3,
    taskCount: 28,
    completedTaskCount: 15,
    color: '#722ed1',
    priority: 2,
    type: 'DATA',
    isPublic: false,
    allowJoin: true,
    createdAt: '2024-02-01T00:00:00Z',
    updatedAt: '2024-06-12T00:00:00Z'
  },
  {
    id: 5,
    name: '旧系统维护',
    code: 'PROJ-005',
    description: '遗留系统的日常维护和 bug 修复',
    leaderId: 5,
    leaderName: '赵六',
    status: 'ARCHIVED',
    visibility: 'PUBLIC',
    startDate: '2023-06-01',
    endDate: '2024-03-31',
    progress: 100,
    memberCount: 2,
    taskCount: 15,
    completedTaskCount: 15,
    color: '#8c8c8c',
    priority: 3,
    type: 'MAINTENANCE',
    isPublic: true,
    allowJoin: false,
    createdAt: '2023-06-01T00:00:00Z',
    updatedAt: '2024-04-01T00:00:00Z'
  }
]

const mockProjectMembers = [
  { id: 1, projectId: 1, userId: 1, userName: '管理员', roleId: 1, roleName: '项目经理', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 2, projectId: 1, userId: 2, userName: '张三', roleId: 2, roleName: '开发人员', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 3, projectId: 1, userId: 3, userName: '李四', roleId: 2, roleName: '开发人员', createdAt: '2024-02-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 4, projectId: 1, userId: 5, userName: '赵六', roleId: 3, roleName: '测试人员', createdAt: '2024-02-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 5, projectId: 1, userId: 6, userName: '孙七', roleId: 4, roleName: '设计师', createdAt: '2024-03-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' }
]

export default [
  {
    url: '/api/v1/projects',
    method: 'get',
    response: ({ query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      let list = [...mockProjects]
      if (query?.status) list = list.filter(p => p.status === query.status)
      if (query?.keyword) list = list.filter(p => p.name.includes(query.keyword) || p.code.includes(query.keyword))
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/projects/:id',
    method: 'get',
    response: ({ params }: any) => {
      const pid = params?.id ? Number(params.id) : 1
      const project = mockProjects.find(p => p && p.id === pid) || mockProjects[0]
      return { code: 200, message: 'success', data: { ...project, documents: [], sprints: [] }, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects',
    method: 'post',
    response: ({ body }: any) => {
      const newProject = { id: Date.now(), ...body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
      return { code: 200, message: '创建成功', data: newProject, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const pid = params?.id ? Number(params.id) : 1
      const project = mockProjects.find(p => p && p.id === pid) || mockProjects[0]
      return { code: 200, message: '更新成功', data: { ...project, ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:id/archive',
    method: 'post',
    response: () => {
      return { code: 200, message: '归档成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:id/restore',
    method: 'post',
    response: () => {
      return { code: 200, message: '恢复成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:projectId/members',
    method: 'get',
    response: ({ params = {}, query = {} }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      let list = mockProjectMembers.filter(m => m.projectId === Number(params.projectId))
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/projects/:projectId/members',
    method: 'post',
    response: () => {
      return { code: 200, message: '添加成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:projectId/members/:userId',
    method: 'put',
    response: () => {
      return { code: 200, message: '更新成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:projectId/members/:userId',
    method: 'delete',
    response: () => {
      return { code: 200, message: '移除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/projects/:projectId/statistics',
    method: 'get',
    response: ({ params }: any) => {
      return {
        code: 200, message: 'success',
        data: {
          totalTasks: 45,
          completedTasks: 28,
          inProgressTasks: 10,
          pendingTasks: 7,
          overdueTasks: 2,
          totalMembers: 5,
          totalDocuments: 12,
          sprintProgress: 68
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/projects/check-code',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: false, timestamp: Date.now() }
    }
  }
] as MockMethod[]
