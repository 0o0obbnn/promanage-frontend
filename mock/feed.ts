/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MockMethod } from 'vite-plugin-mock'

const mockFeedItems = [
  {
    id: 1,
    type: 'change',
    title: '用户权限级别升级至 RBAC 多级管控',
    action: '提交了变更请求',
    content: '本次变更调整了 DEV、QA、PM 角色对应的系统管理与功能激活权限，新增了二级主管审批流。影响接口: `/api/v1/auth/roles`。',
    createdAt: '2024-06-18T16:00:00Z',
    creator: { id: 2, name: '张三', avatar: '' },
    entityId: 301,
    entityUrl: '/changes'
  },
  {
    id: 2,
    type: 'task',
    title: '行级 Myers/LCS 文本比较引擎研发',
    action: '完成了开发任务',
    content: '通过 LCS 算法计算文档版本之间的行级 Diff 并实现双栏对齐对比渲染，计算出具体的新增、删除与修改行号，所有边界情况单元测试已通过。',
    createdAt: '2024-06-15T11:00:00Z',
    creator: { id: 3, name: '李四', avatar: '' },
    entityId: 202,
    entityUrl: '/tasks'
  },
  {
    id: 3,
    type: 'task',
    title: '实现拖拽排序与 localStorage 布局持久化',
    action: '开始执行开发任务',
    content: '已引入 SortableJS 并完成了拖拽的封装，正在处理跨浏览器局部拖拽状态闪烁问题，预计下午可以实现状态持久化存储。',
    createdAt: '2024-06-12T09:00:00Z',
    creator: { id: 1, name: '管理员', avatar: '' },
    entityId: 201,
    entityUrl: '/tasks'
  },
  {
    id: 4,
    type: 'document',
    title: 'API 接口规范文档 v2.0',
    action: '发布了新版本的文档',
    content: '添加了关于工作台 Personalized Cards 配置、全局搜索 `/api/v1/search` 及订阅动态 Feed 流 `/api/v1/feed` 的接口细节规范。',
    createdAt: '2024-06-10T12:00:00Z',
    creator: { id: 2, name: '张三', avatar: '' },
    entityId: 101,
    entityUrl: '/documents/1'
  },
  {
    id: 5,
    type: 'document',
    title: '系统部署与维护手册',
    action: '更新了文档内容',
    content: '修正了 Nginx 代理配置中的 WebSocket 后端代理标头配置，防止在断开重连时发生超时报错。',
    createdAt: '2024-05-20T14:30:00Z',
    creator: { id: 4, name: '王五', avatar: '' },
    entityId: 102,
    entityUrl: '/documents/2'
  },
  {
    id: 6,
    type: 'project',
    title: 'AI 智能辅助诊断系统',
    action: '审核通过并激活项目',
    content: '基于企业自建大模型的系统性代码分析工程已获批立项，正式启动并导入首批 12 个基础微服务仓库。',
    createdAt: '2024-03-15T10:00:00Z',
    creator: { id: 2, name: '张三', avatar: '' },
    entityId: 2,
    entityUrl: '/projects/2'
  },
  {
    id: 7,
    type: 'project',
    title: 'ProManage 项目管理平台开发',
    action: '初始化了项目脚手架',
    content: '完成了 Vue 3.5 + TypeScript + Ant Design Vue 4 的核心框架整合，开启 Pinia 状态层，配置 ESLint 和 Prettier 统一开发规约。',
    createdAt: '2024-01-10T08:30:00Z',
    creator: { id: 1, name: '管理员', avatar: '' },
    entityId: 1,
    entityUrl: '/projects/1'
  },
  {
    id: 8,
    type: 'task',
    title: '修复通知设置在极速切换下的状态失效 Bug',
    action: '完成了修复与单元测试',
    content: '通过在 api 请求拦截器中加入 cancelToken，有效规避了连续切换配置项时并发请求顺序颠倒造成状态复写的缺陷。',
    createdAt: '2024-01-08T18:22:00Z',
    creator: { id: 3, name: '李四', avatar: '' },
    entityId: 203,
    entityUrl: '/tasks'
  }
]

export default [
  {
    url: '/api/v1/feed',
    method: 'get',
    response: ({ query }: any) => {
      const type = query.type || 'all'
      const page = Number(query.page || 1)
      const pageSize = Number(query.pageSize || 10)

      let filtered = [...mockFeedItems]
      if (type !== 'all') {
        filtered = filtered.filter(item => item.type === type)
      }

      // 按时间降序
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

      const start = (page - 1) * pageSize
      const paginatedList = filtered.slice(start, start + pageSize)
      const totalPages = Math.ceil(filtered.length / pageSize)

      return {
        code: 200,
        message: 'success',
        data: {
          list: paginatedList,
          total: filtered.length,
          page,
          pageSize,
          totalPages
        },
        timestamp: Date.now()
      }
    }
  }
] as MockMethod[]
