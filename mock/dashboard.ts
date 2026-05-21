import type { MockMethod } from 'vite-plugin-mock'

export default [
  {
    url: '/api/v1/dashboard/stats',
    method: 'get',
    response: () => {
      return {
        code: 200, message: 'success',
        data: {
          taskStats: { total: 156, completed: 89, inProgress: 45, pending: 22 },
          projectStats: { total: 12, active: 8, completed: 3, archived: 1 },
          changeStats: { total: 34, pending: 5, approved: 25, rejected: 4 },
          testStats: { total: 128, pending: 12, passed: 102, failed: 14 }
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/dashboard/project-progress',
    method: 'get',
    response: () => {
      return {
        code: 200, message: 'success',
        data: [
          { projectId: 1, projectName: 'ProManage', progress: 68, totalTasks: 45, completedTasks: 28 },
          { projectId: 2, projectName: '企业官网', progress: 45, totalTasks: 32, completedTasks: 12 },
          { projectId: 3, projectName: '移动App', progress: 10, totalTasks: 20, completedTasks: 2 },
          { projectId: 4, projectName: '数据分析平台', progress: 55, totalTasks: 28, completedTasks: 15 }
        ],
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/dashboard/team-activity',
    method: 'get',
    response: () => {
      const data = Array.from({ length: 30 }, (_, i) => ({
        date: new Date(Date.now() - (29 - i) * 86400000).toISOString().split('T')[0],
        count: Math.floor(Math.random() * 20) + 2
      }))
      return { code: 200, message: 'success', data, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/dashboard/activities',
    method: 'get',
    response: ({ query }: any) => {
      const limit = Number(query?.limit || 20)
      const activities = [
        { id: 1, type: 'task', user: { id: 3, name: '李四', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi' }, action: '完成了任务', target: '设计系统架构', targetId: 1, createdAt: new Date(Date.now() - 1800000).toISOString() },
        { id: 2, type: 'project', user: { id: 1, name: '管理员', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin' }, action: '创建了项目', target: '移动端 App 开发', targetId: 3, createdAt: new Date(Date.now() - 3600000).toISOString() },
        { id: 3, type: 'comment', user: { id: 2, name: '张三', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan' }, action: '发表了评论', target: '开发任务看板', targetId: 4, createdAt: new Date(Date.now() - 7200000).toISOString() },
        { id: 4, type: 'document', user: { id: 4, name: '王五', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu' }, action: '上传了文档', target: 'API 接口文档 v2.0', targetId: 1, createdAt: new Date(Date.now() - 86400000).toISOString() },
        { id: 5, type: 'task', user: { id: 5, name: '赵六', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaoliu' }, action: '提交了 bug', target: '登录页样式问题', targetId: 6, createdAt: new Date(Date.now() - 90000000).toISOString() },
        { id: 6, type: 'change', user: { id: 3, name: '李四', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi' }, action: '提交了变更', target: '数据库迁移脚本', targetId: 1, createdAt: new Date(Date.now() - 172800000).toISOString() }
      ]
      return { code: 200, message: 'success', data: activities.slice(0, limit), timestamp: Date.now() }
    }
  }
] as MockMethod[]
