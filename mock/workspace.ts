/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MockMethod } from 'vite-plugin-mock'

const mockWorkspaces = [
  { id: 1, name: 'ProManage 主工作空间', code: 'WS-PRIMARY-PMG', description: '公司核心研发与项目管理工作空间', status: 'ACTIVE', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 2, name: 'AI 实验室及沙盒空间', code: 'WS-AI-SANDBOX', description: 'AI Agent 自进化与集成沙盒测试空间', status: 'ACTIVE', createdAt: '2024-02-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' }
]

// 角色卡片配置
const devCards = [
  { id: 'dev-tasks', title: 'PENDING_TASKS', type: 'METRIC', componentName: 'PendingTasksCard', role: 'ROLE_DEVELOPER', size: 'small', config: { value: '05_UNITS', desc: 'NEW_INCOMING: 02' } },
  { id: 'dev-bugs', title: 'ACTIVE_BUGS', type: 'METRIC', componentName: 'ActiveBugsCard', role: 'ROLE_DEVELOPER', size: 'small', config: { value: '02_CRITICAL', desc: 'HEALING_REQUIRED' } },
  { id: 'dev-prs', title: 'PULL_REQUESTS', type: 'METRIC', componentName: 'PullRequestsCard', role: 'ROLE_DEVELOPER', size: 'small', config: { value: '01_ACTIVE', desc: 'WAITING_FOR_CI' } },
  { id: 'dev-defects', title: 'CRITICAL_DEFECT_QUEUE', type: 'LIST', componentName: 'CriticalDefectsCard', role: 'ROLE_DEVELOPER', size: 'large', config: { bugs: [
    { id: 'BUG-104', title: 'Layout overflow on mobile viewports' },
    { id: 'BUG-105', title: 'WebSocket exponential backoff failure' }
  ]} }
]

const pmCards = [
  { id: 'pm-projects', title: 'ACTIVE_PROJECTS', type: 'METRIC', componentName: 'ActiveProjectsCard', role: 'ROLE_PROJECT_MANAGER', size: 'small', config: { value: '08_ACTIVE', desc: 'TOTAL_PROJECTS: 12' } },
  { id: 'pm-health', title: 'PROJECT_HEALTH', type: 'METRIC', componentName: 'ProjectHealthCard', role: 'ROLE_PROJECT_MANAGER', size: 'small', config: { value: '94%', desc: 'STABLE_STATUS' } },
  { id: 'pm-changes', title: 'PENDING_CHANGES', type: 'METRIC', componentName: 'PendingChangesCard', role: 'ROLE_PROJECT_MANAGER', size: 'small', config: { value: '05_PENDING', desc: 'WAITING_APPROVAL' } },
  { id: 'pm-activities', title: 'RECENT_PROJECT_ACTIVITIES', type: 'LIST', componentName: 'RecentActivitiesCard', role: 'ROLE_PROJECT_MANAGER', size: 'large', config: { activities: [
    { id: 1, type: 'task', user: '李四', action: '完成了任务', target: '设计系统架构', time: '30分钟前' },
    { id: 2, type: 'project', user: '管理员', action: '创建了项目', target: '移动端 App 开发', time: '1小时前' }
  ]} }
]

const qaCards = [
  { id: 'qa-cases', title: 'TEST_CASES_TOTAL', type: 'METRIC', componentName: 'TotalCasesCard', role: 'ROLE_QA', size: 'small', config: { value: '128_CASES', desc: 'COVERAGE: 85%' } },
  { id: 'qa-executions', title: 'TEST_EXECUTIONS', type: 'METRIC', componentName: 'TestExecutionsCard', role: 'ROLE_QA', size: 'small', config: { value: '102_PASSED', desc: 'FAILED: 14' } },
  { id: 'qa-pipelines', title: 'PIPELINE_STATUS', type: 'METRIC', componentName: 'PipelineStatusCard', role: 'ROLE_QA', size: 'small', config: { value: 'CI_STABLE', desc: 'LAST_RUN: 20m_ago' } },
  { id: 'qa-queue', title: 'CI_CD_PIPELINE_STATUS', type: 'LIST', componentName: 'PipelineQueueCard', role: 'ROLE_QA', size: 'large', config: { runs: [
    { id: 'RUN-1084', pipeline: 'Build & Deploy', status: 'SUCCESS', time: '10m ago' },
    { id: 'RUN-1083', pipeline: 'Unit Tests', status: 'FAILED', time: '1h ago' }
  ]} }
]

// 存储在内存中的排序关系，方便模拟持久化
const cardOrders: Record<string, string[]> = {
  ROLE_DEVELOPER: devCards.map(c => c.id),
  ROLE_PROJECT_MANAGER: pmCards.map(c => c.id),
  ROLE_QA: qaCards.map(c => c.id)
}

export default [
  {
    url: '/api/v1/workspaces',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: mockWorkspaces, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/workspaces/:id',
    method: 'get',
    response: ({ params }: any) => {
      const ws = mockWorkspaces.find(w => w.id === Number(params?.id)) || mockWorkspaces[0]
      return { code: 200, message: 'success', data: ws, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/workspaces/personalized-cards',
    method: 'get',
    response: ({ query }: any) => {
      // 模拟根据当前用户角色（在实际场景中根据token或session获取）
      // 简化逻辑：这里可以通过请求参数 role 或者是从模拟的全局 role 获取，这里通过 query/headers 兜底
      const role = query?.role || 'ROLE_DEVELOPER'
      let cards = devCards
      if (role === 'ROLE_PROJECT_MANAGER') cards = pmCards
      if (role === 'ROLE_QA') cards = qaCards

      // 按顺序排列
      const order = cardOrders[role] || cards.map(c => c.id)
      const sortedCards = [...cards].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))

      return { code: 200, message: 'success', data: sortedCards, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/workspaces/personalized-cards/order',
    method: 'post',
    response: ({ body, query }: any) => {
      const cardIds = body?.cardIds || []
      const role = query?.role || 'ROLE_DEVELOPER'
      if (cardIds.length > 0) {
        cardOrders[role] = cardIds
      }
      return { code: 200, message: 'success', data: { success: true }, timestamp: Date.now() }
    }
  }
] as MockMethod[]
