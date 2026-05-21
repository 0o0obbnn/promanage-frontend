/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MockMethod } from 'vite-plugin-mock'

const mockNotifications = [
  { id: 1, type: 'TASK', priority: 'HIGH', title: '任务即将到期', content: '您有一个高优先级任务"设计系统架构"将在2天后到期', isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString(), link: '/tasks/1', relatedId: 1, relatedType: 'TASK' },
  { id: 2, type: 'TASK', priority: 'NORMAL', title: '任务被分配给您', content: '管理员将任务"开发项目管理页面"分配给您', isRead: false, createdAt: new Date(Date.now() - 7200000).toISOString(), link: '/tasks/3', relatedId: 3, relatedType: 'TASK' },
  { id: 3, type: 'PROJECT', priority: 'NORMAL', title: '项目进度更新', content: 'ProManage 项目整体进度已达到 68%', isRead: true, createdAt: new Date(Date.now() - 86400000).toISOString(), link: '/projects/1', relatedId: 1, relatedType: 'PROJECT' },
  { id: 4, type: 'MENTION', priority: 'HIGH', title: '有人@了您', content: '张三在任务"开发任务看板"的评论中@了您', isRead: false, createdAt: new Date(Date.now() - 1800000).toISOString(), link: '/tasks/4', relatedId: 4, relatedType: 'TASK' },
  { id: 5, type: 'SYSTEM', priority: 'LOW', title: '系统维护通知', content: '系统将于本周日凌晨2点进行例行维护', isRead: true, createdAt: new Date(Date.now() - 172800000).toISOString(), link: null, relatedId: null, relatedType: null },
  { id: 6, type: 'TASK', priority: 'URGENT', title: '紧急 bug 修复', content: '生产环境发现一个严重 bug，需要立即处理', isRead: false, createdAt: new Date(Date.now() - 300000).toISOString(), link: '/tasks/6', relatedId: 6, relatedType: 'TASK' }
]

let mockRules = [
  {
    id: 'rule-1',
    name: '紧急变更邮件通知',
    trigger: {
      field: 'priority',
      operator: 'EQUALS',
      value: 'CRITICAL'
    },
    channels: ['email', 'push'],
    enabled: true
  },
  {
    id: 'rule-2',
    name: '用户中心模块通知',
    trigger: {
      field: 'projectName',
      operator: 'CONTAINS',
      value: '用户中心'
    },
    channels: ['push', 'desktop'],
    enabled: false
  }
]

export default [
  {
    url: '/api/v1/notifications',
    method: 'get',
    response: ({ query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      let list = [...mockNotifications]
      if (query?.type) list = list.filter(n => n.type === query.type)
      if (query?.isRead !== undefined) list = list.filter(n => n.isRead === (query.isRead === 'true'))
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/notifications/unread-count',
    method: 'get',
    response: () => {
      const unreadCount = mockNotifications.filter(n => !n.isRead).length
      return {
        code: 200, message: 'success',
        data: { total: unreadCount, byType: { TASK: 3, PROJECT: 0, MENTION: 1, SYSTEM: 0 } },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/notifications/:id',
    method: 'get',
    response: ({ params }: any) => {
      const nid = params?.id ? Number(params.id) : 1
      const n = mockNotifications.find(item => item.id === nid) || mockNotifications[0]
      return { code: 200, message: 'success', data: n, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/:id/read',
    method: 'put',
    response: () => {
      return { code: 200, message: '标记已读成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/read-all',
    method: 'put',
    response: () => {
      return { code: 200, message: '全部已读', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/batch-delete',
    method: 'post',
    response: () => {
      return { code: 200, message: '批量删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/clear-read',
    method: 'delete',
    response: () => {
      return { code: 200, message: '已清空已读通知', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/settings',
    method: 'get',
    response: () => {
      return {
        code: 200, message: 'success',
        data: { emailEnabled: true, pushEnabled: true, desktopEnabled: false, digestEnabled: true },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/notifications/settings',
    method: 'put',
    response: ({ body }: any) => {
      return { code: 200, message: '更新成功', data: body, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/rules',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: mockRules, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/rules',
    method: 'post',
    response: ({ body }: any) => {
      const newRule = {
        id: `rule-${Date.now()}`,
        ...body
      }
      mockRules.push(newRule)
      return { code: 200, message: '创建成功', data: newRule, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/rules/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const { id } = params
      const index = mockRules.findIndex(r => r.id === id)
      if (index > -1) {
        mockRules[index] = { ...mockRules[index], ...body }
        return { code: 200, message: '更新成功', data: mockRules[index], timestamp: Date.now() }
      }
      return { code: 404, message: '规则不存在', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/notifications/rules/:id',
    method: 'delete',
    response: ({ params }: any) => {
      const { id } = params
      mockRules = mockRules.filter(r => r.id !== id)
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  }
] as MockMethod[]
