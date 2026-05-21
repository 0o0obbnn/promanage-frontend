import type { MockMethod } from 'vite-plugin-mock'

const mockSearchResults = [
  // Projects
  {
    id: 1,
    type: 'project',
    title: 'ProManage 项目管理平台开发',
    description: '企业级研发效能管理平台，包含任务管理、变更请求、自动化测试与文档追踪。',
    content: 'ProManage 是为现代研发团队量身定制的协作与开发管理系统，支持多项目进度管控，集成 ECharts 统计看板，提供高度定制化的项目视图。',
    url: '/projects/1',
    createdAt: '2024-01-10T08:30:00Z',
    creator: { id: 1, name: '管理员', avatar: '' }
  },
  {
    id: 2,
    type: 'project',
    title: 'AI 智能辅助诊断系统',
    description: '基于大模型的企业缺陷自主修复与流水线超时诊断模块。',
    content: '通过机器学习和人工智能算法提供代码漏洞检测与自动修复方案，集成 WebSocket 实时日志推送。',
    url: '/projects/2',
    createdAt: '2024-03-15T10:00:00Z',
    creator: { id: 2, name: '张三', avatar: '' }
  },
  // Documents
  {
    id: 101,
    type: 'document',
    title: 'API 接口规范文档 v2.0',
    description: 'ProManage 核心 API 接口设计与版本控制说明。',
    content: '本文档详细说明了用户鉴权、工作台卡片自定义排版、全局搜索以及通知机制等模块的 RESTful 接口规范。',
    url: '/documents/1',
    createdAt: '2024-06-10T12:00:00Z',
    creator: { id: 2, name: '张三', avatar: '' }
  },
  {
    id: 102,
    type: 'document',
    title: '系统部署与维护手册',
    description: '流水线部署、Nginx 反向代理与微服务容器配置。',
    content: '包含了基于 Docker / Kubernetes 的多环境部署方案，描述了如何配置 SSL 证书和数据备份机制。',
    url: '/documents/2',
    createdAt: '2024-05-20T14:30:00Z',
    creator: { id: 4, name: '王五', avatar: '' }
  },
  // Tasks
  {
    id: 201,
    type: 'task',
    title: '实现拖拽排序与 localStorage 布局持久化',
    description: '支持工作台卡片拖拽自定义重新排序，断电重连或刷新页面后保持原有排序。',
    content: '使用 Sortable.js 实现 Vue 3 拖动，通过后端 API 或 LocalStorage 保存状态。针对 DEV、QA、PM 等角色提供不同的初始卡片配置。',
    url: '/tasks',
    createdAt: '2024-06-12T09:00:00Z',
    creator: { id: 1, name: '管理员', avatar: '' }
  },
  {
    id: 202,
    type: 'task',
    title: '行级 Myers/LCS 文本比较引擎研发',
    description: '通过 LCS 算法计算文档版本之间的行级 Diff 并实现双栏对齐对比渲染。',
    content: '计算最长公共子序列，找出新增、删除与修改的行。对齐行数并在 Diff 页面中分别呈红、绿背景色进行高亮显示。',
    url: '/tasks',
    createdAt: '2024-06-15T11:00:00Z',
    creator: { id: 3, name: '李四', avatar: '' }
  },
  // Changes
  {
    id: 301,
    type: 'change',
    title: '变更请求: 用户权限级别升级至 RBAC 多级管控',
    description: '为了适应更细粒度的组织架构，调整角色（DEV、QA、PM）对应的管理层级权限。',
    content: '影响范围包括接口 `/api/v1/auth/roles` 及用户管理前端。需要引入多级审批流。',
    url: '/changes',
    createdAt: '2024-06-18T16:00:00Z',
    creator: { id: 2, name: '张三', avatar: '' }
  }
]

// 辅助方法：生成高亮字段
function getHighlight(text: string, keyword: string): string | undefined {
  if (!text || !keyword) return undefined
  const regex = new RegExp(`(${keyword.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi')
  if (!regex.test(text)) return undefined
  return text.replace(regex, '<mark class="cyber-highlight">$1</mark>')
}

// 统一过滤逻辑
function filterResults(query: any) {
  const keyword = (query.keyword || '').trim().toLowerCase()
  const type = query.type || 'all'
  const creatorId = query.creatorId ? Number(query.creatorId) : null
  const startDate = query.startDate || null
  const endDate = query.endDate || null
  
  // 解析 scope
  let scopes: string[] = []
  if (query.scope) {
    if (Array.isArray(query.scope)) {
      scopes = query.scope
    } else {
      scopes = [query.scope]
    }
  }

  let filtered = [...mockSearchResults]

  // 1. 过滤关键词
  if (keyword) {
    filtered = filtered.filter(item => 
      item.title.toLowerCase().includes(keyword) || 
      (item.description && item.description.toLowerCase().includes(keyword)) ||
      (item.content && item.content.toLowerCase().includes(keyword))
    )
  }

  // 2. 过滤类型 (通过 type 或者是 scope)
  if (type !== 'all') {
    filtered = filtered.filter(item => item.type === type)
  } else if (scopes.length > 0) {
    filtered = filtered.filter(item => scopes.includes(item.type))
  }

  // 3. 过滤创建者
  if (creatorId) {
    filtered = filtered.filter(item => item.creator.id === creatorId)
  }

  // 4. 过滤起止时间
  if (startDate) {
    filtered = filtered.filter(item => item.createdAt >= startDate)
  }
  if (endDate) {
    // 结束日期含当天
    const endBound = endDate.includes('T') ? endDate : `${endDate}T23:59:59.999Z`
    filtered = filtered.filter(item => item.createdAt <= endBound)
  }

  // 排序：时间倒序
  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  // 分页
  const page = Number(query.page || 1)
  const pageSize = Number(query.pageSize || 20)
  const start = (page - 1) * pageSize
  const paginatedList = filtered.slice(start, start + pageSize)

  // 注入高亮
  const listWithHighlight = paginatedList.map(item => {
    if (!keyword) return item
    const highlightTitle = getHighlight(item.title, keyword)
    const highlightContent = getHighlight(item.content || item.description || '', keyword)
    
    return {
      ...item,
      highlight: {
        title: highlightTitle,
        content: highlightContent
      }
    }
  })

  return {
    total: filtered.length,
    list: listWithHighlight,
    page,
    pageSize
  }
}

export default [
  {
    url: '/api/v1/search',
    method: 'get',
    response: ({ query }: any) => {
      const data = filterResults(query)
      return {
        code: 200,
        message: 'success',
        data,
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/search/projects',
    method: 'get',
    response: ({ query }: any) => {
      const data = filterResults({ ...query, type: 'project' })
      return {
        code: 200,
        message: 'success',
        data,
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/search/documents',
    method: 'get',
    response: ({ query }: any) => {
      const data = filterResults({ ...query, type: 'document' })
      return {
        code: 200,
        message: 'success',
        data,
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/search/tasks',
    method: 'get',
    response: ({ query }: any) => {
      const data = filterResults({ ...query, type: 'task' })
      return {
        code: 200,
        message: 'success',
        data,
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/search/changes',
    method: 'get',
    response: ({ query }: any) => {
      const data = filterResults({ ...query, type: 'change' })
      return {
        code: 200,
        message: 'success',
        data,
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/search/suggestions',
    method: 'get',
    response: ({ query }: any) => {
      const keyword = (query?.keyword || '').trim().toLowerCase()
      if (!keyword) {
        return { code: 200, message: 'success', data: [], timestamp: Date.now() }
      }

      const suggestions = mockSearchResults
        .filter(item => item.title.toLowerCase().includes(keyword))
        .map(item => ({
          id: item.id,
          type: item.type,
          title: item.title,
          url: item.url
        }))
        .slice(0, 10)

      return {
        code: 200,
        message: 'success',
        data: suggestions,
        timestamp: Date.now()
      }
    }
  }
] as MockMethod[]
