import type { MockMethod } from 'vite-plugin-mock'

const mockTestCases = [
  { id: 1, title: '用户登录功能测试', description: '验证用户登录流程', priority: 'HIGH', status: 'PASSED', type: 'FUNCTIONAL', projectId: 1, projectName: 'ProManage', moduleId: 1, moduleName: '认证模块', preconditions: '用户已注册', steps: [{ id: 1, stepNumber: 1, description: '打开登录页', expectedResult: '显示登录表单', status: 'passed' }], assignee: { id: 3, name: '李四', avatar: '' }, author: { id: 5, name: '赵六', avatar: '' }, tags: ['登录', '认证'], executionCount: 5, passedCount: 5, failedCount: 0, createdAt: '2024-06-01T00:00:00Z', updatedAt: '2024-06-10T00:00:00Z' },
  { id: 2, title: '任务创建接口测试', description: '验证创建任务 API', priority: 'HIGH', status: 'READY', type: 'INTEGRATION', projectId: 1, projectName: 'ProManage', moduleId: 2, moduleName: '任务模块', preconditions: '项目存在', steps: [{ id: 2, stepNumber: 1, description: '调用创建接口', expectedResult: '返回 200', status: 'passed' }], assignee: { id: 4, name: '王五', avatar: '' }, author: { id: 5, name: '赵六', avatar: '' }, tags: ['API', '任务'], executionCount: 2, passedCount: 2, failedCount: 0, createdAt: '2024-06-05T00:00:00Z', updatedAt: '2024-06-08T00:00:00Z' },
  { id: 3, title: '性能测试-并发登录', description: '1000 并发用户登录', priority: 'MEDIUM', status: 'FAILED', type: 'PERFORMANCE', projectId: 1, projectName: 'ProManage', moduleId: 1, moduleName: '认证模块', preconditions: '压力测试环境就绪', steps: [{ id: 3, stepNumber: 1, description: '启动 1000 并发', expectedResult: '响应时间 < 2s', status: 'failed' }], assignee: { id: 4, name: '王五', avatar: '' }, author: { id: 5, name: '赵六', avatar: '' }, tags: ['性能'], executionCount: 3, passedCount: 1, failedCount: 2, createdAt: '2024-06-10T00:00:00Z', updatedAt: '2024-06-15T00:00:00Z' }
]

const mockBugs = [
  { id: 1, title: '登录页在移动端显示异常', description: '布局错乱', severity: 'MAJOR', priority: 'HIGH', status: 'OPEN', projectId: 1, projectName: 'ProManage', moduleId: 1, moduleName: '认证模块', stepsToReproduce: ['打开登录页', '切换到手机视图'], expectedBehavior: '正常显示', actualBehavior: '布局错乱', assignee: { id: 2, name: '张三', avatar: '' }, reporter: { id: 5, name: '赵六', avatar: '' }, tags: ['UI', '移动端'], createdAt: '2024-06-12T00:00:00Z', updatedAt: '2024-06-12T00:00:00Z' },
  { id: 2, title: '任务状态更新后看板未刷新', description: '拖拽后状态未同步', severity: 'CRITICAL', priority: 'CRITICAL', status: 'IN_PROGRESS', projectId: 1, projectName: 'ProManage', moduleId: 2, moduleName: '任务模块', stepsToReproduce: ['拖拽任务', '刷新页面'], expectedBehavior: '状态同步', actualBehavior: '状态回退', assignee: { id: 3, name: '李四', avatar: '' }, reporter: { id: 5, name: '赵六', avatar: '' }, tags: ['看板', '状态'], createdAt: '2024-06-14T00:00:00Z', updatedAt: '2024-06-14T00:00:00Z' }
]

const mockTestPlans = [
  { id: 1, name: 'Sprint 2 测试计划', description: 'Sprint 2 功能验证', projectId: 1, projectName: 'ProManage', startDate: '2024-06-16', endDate: '2024-06-30', status: 'in_progress', testCaseIds: [1, 2], testCaseCount: 2, passedCount: 1, failedCount: 0, blockedCount: 0, skippedCount: 0, progress: 50, owner: { id: 5, name: '赵六', avatar: '' }, members: [{ id: 4, name: '王五', avatar: '' }], createdAt: '2024-06-16T00:00:00Z', updatedAt: '2024-06-16T00:00:00Z' }
]

export default [
  {
    url: '/test/cases',
    method: 'get',
    response: ({ query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      let list = [...mockTestCases]
      if (query?.status) list = list.filter(t => t.status === query.status)
      if (query?.type) list = list.filter(t => t.type === query.type)
      if (query?.priority) list = list.filter(t => t.priority === query.priority)
      if (query?.keyword) list = list.filter(t => t.title.includes(query.keyword))
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/test/cases/:id',
    method: 'get',
    response: ({ params }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const tc = mockTestCases.find(t => t.id === tid) || mockTestCases[0]
      return { code: 200, message: 'success', data: tc, timestamp: Date.now() }
    }
  },
  {
    url: '/test/cases',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '创建成功', data: { id: Date.now(), ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/cases/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const tc = mockTestCases.find(t => t.id === tid) || mockTestCases[0]
      return { code: 200, message: '更新成功', data: { ...tc, ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/cases/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/test/cases/batch-delete',
    method: 'post',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/test/cases/:id/copy',
    method: 'post',
    response: ({ params }: any) => {
      const tid = params?.id ? Number(params.id) : 1
      const tc = mockTestCases.find(t => t.id === tid) || mockTestCases[0]
      return { code: 200, message: '复制成功', data: { ...tc, id: Date.now(), title: tc.title + ' (副本)' }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/executions',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '执行成功', data: { id: Date.now(), ...body, executedAt: new Date().toISOString() }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/plans',
    method: 'get',
    response: ({ query }: any) => {
      let list = [...mockTestPlans]
      if (query?.projectId) list = list.filter(p => p.projectId === Number(query.projectId))
      return { code: 200, message: 'success', data: list, timestamp: Date.now() }
    }
  },
  {
    url: '/test/plans/:id',
    method: 'get',
    response: ({ params }: any) => {
      const pid = params?.id ? Number(params.id) : 1
      const plan = mockTestPlans.find(p => p.id === pid) || mockTestPlans[0]
      return { code: 200, message: 'success', data: plan, timestamp: Date.now() }
    }
  },
  {
    url: '/test/plans',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '创建成功', data: { id: Date.now(), ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/plans/:id',
    method: 'put',
    response: ({ body }: any) => {
      return { code: 200, message: '更新成功', data: body, timestamp: Date.now() }
    }
  },
  {
    url: '/test/plans/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/test/bugs',
    method: 'get',
    response: ({ query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      let list = [...mockBugs]
      if (query?.status) list = list.filter(b => b.status === query.status)
      if (query?.severity) list = list.filter(b => b.severity === query.severity)
      if (query?.priority) list = list.filter(b => b.priority === query.priority)
      if (query?.keyword) list = list.filter(b => b.title.includes(query.keyword))
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/test/bugs/:id',
    method: 'get',
    response: ({ params }: any) => {
      const bid = params?.id ? Number(params.id) : 1
      const bug = mockBugs.find(b => b.id === bid) || mockBugs[0]
      return { code: 200, message: 'success', data: bug, timestamp: Date.now() }
    }
  },
  {
    url: '/test/bugs',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '创建成功', data: { id: Date.now(), ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/bugs/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const bid = params?.id ? Number(params.id) : 1
      const bug = mockBugs.find(b => b.id === bid) || mockBugs[0]
      return { code: 200, message: '更新成功', data: { ...bug, ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/bugs/:id/status',
    method: 'put',
    response: ({ params, body }: any) => {
      const bid = params?.id ? Number(params.id) : 1
      const bug = mockBugs.find(b => b.id === bid) || mockBugs[0]
      return { code: 200, message: '状态更新成功', data: { ...bug, status: body?.status || bug.status }, timestamp: Date.now() }
    }
  },
  {
    url: '/test/bugs/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/test/bugs/batch-delete',
    method: 'post',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/test/statistics',
    method: 'get',
    response: () => {
      return {
        code: 200, message: 'success',
        data: {
          testCaseStats: { total: 3, draft: 0, ready: 1, passed: 1, failed: 1, blocked: 0, skipped: 0, passRate: 33.3 },
          bugStats: { total: 2, open: 1, inProgress: 1, resolved: 0, closed: 0, reopened: 0, byPriority: { critical: 1, high: 1, medium: 0, low: 0 }, bySeverity: { blocker: 0, critical: 1, major: 1, minor: 0, trivial: 0 } },
          executionStats: { totalExecutions: 10, recentExecutions: [], passRate: 60, avgDuration: 120 },
          testPlanStats: { total: 1, planning: 0, inProgress: 1, completed: 0, cancelled: 0 }
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/test/tags',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: ['登录', '认证', 'API', '任务', '性能', 'UI', '移动端', '看板', '状态'], timestamp: Date.now() }
    }
  },
  {
    url: '/test/modules',
    method: 'get',
    response: () => {
      return {
        code: 200, message: 'success',
        data: [
          { id: 1, name: '认证模块' },
          { id: 2, name: '任务模块' }
        ],
        timestamp: Date.now()
      }
    }
  }
] as MockMethod[]
