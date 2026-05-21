import type { MockMethod } from 'vite-plugin-mock'
import Mock from 'mockjs'
const { Random } = Mock
import type {
  ChangeRequest,
  ChangeStatus,
  ChangeType,
  ChangePriority,
  ChangeStatistics,
  ChangeQueryParams
} from '@/types/change'

const changeTitles = [
  '升级生产环境数据库版本',
  '重构用户认证模块',
  '优化订单查询性能',
  '修复支付回调接口漏洞',
  '新增数据导出功能',
  '调整缓存过期策略',
  '迁移图片存储到OSS',
  '更新第三方SDK版本',
  '修改订单状态机逻辑',
  '增加API限流配置'
]

const changeDescriptions = [
  '本次变更旨在解决当前数据库版本存在的性能瓶颈，升级到最新稳定版本以获得更好的查询优化器 and 内存管理。',
  '对现有认证模块进行重构，引入JWT令牌刷新机制，提升安全性和用户体验。',
  '针对订单查询接口进行SQL优化和索引调整，预期将查询耗时降低60%以上。',
  '修复支付回调接口中存在的并发安全问题，增加幂等性校验和异常重试机制。',
  '为满足运营数据分析需求，增加多格式数据导出功能，支持Excel、CSV和JSON格式。',
  '调整Redis缓存过期策略，采用滑动过期机制，减少缓存穿透和雪崩风险。',
  '将本地存储的图片资源迁移至阿里云OSS，降低服务器存储压力，提升图片加载速度。',
  '升级支付SDK至最新版本，修复已知安全漏洞，支持新的支付方式。'
]

const modules = ['用户中心', '订单系统', '支付网关', '商品管理', '消息推送', '数据分析', '权限管理', '日志系统']
const risks = ['服务短暂不可用', '数据迁移异常', '性能回退', '兼容性问题', '配置错误']

const statusList: ChangeStatus[] = ['DRAFT', 'PENDING', 'REVIEWING', 'APPROVED', 'REJECTED', 'IMPLEMENTING', 'COMPLETED', 'CANCELLED']
const typeList: ChangeType[] = ['FEATURE', 'BUGFIX', 'OPTIMIZATION', 'REFACTOR', 'CONFIG', 'OTHER']
const priorityList: ChangePriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

function generateChanges(count: number): ChangeRequest[] {
  return Array.from({ length: count }, (_, i) => {
    const status = statusList[Random.integer(0, statusList.length - 1)]
    const priority = priorityList[Random.integer(0, priorityList.length - 1)]
    const type = typeList[Random.integer(0, typeList.length - 1)]
    const createdAt = Random.date('yyyy-MM-dd HH:mm:ss')

    return {
      id: i + 1,
      title: changeTitles[Random.integer(0, changeTitles.length - 1)] + ` #${i + 1}`,
      description: changeDescriptions[Random.integer(0, changeDescriptions.length - 1)],
      type,
      status,
      priority,
      requesterId: Random.integer(1, 10),
      requesterName: Random.cname(),
      projectId: Random.integer(1, 5),
      projectName: `项目 ${Random.integer(1, 5)}`,
      impact: {
        modules: Random.pick(modules, Random.integer(1, 3)),
        risks: Random.pick(risks, Random.integer(1, 2)),
        rollbackPlan: '回滚至上一版本，恢复数据库备份',
        testStrategy: '单元测试 + 集成测试 + 灰度发布'
      },
      approvals: generateApprovals(status),
      scheduledAt: status !== 'DRAFT' ? Random.date('yyyy-MM-dd HH:mm:ss') : undefined,
      completedAt: ['COMPLETED', 'REJECTED', 'CANCELLED'].includes(status) ? Random.date('yyyy-MM-dd HH:mm:ss') : undefined,
      createdAt,
      updatedAt: Random.date('yyyy-MM-dd HH:mm:ss')
    }
  })
}

function generateApprovals(status: ChangeStatus) {
  const approvers = ['张经理', '李总监', '王架构师', '赵运维']
  const approvalStatus = ['PENDING', 'APPROVED', 'REJECTED'] as const

  if (status === 'DRAFT') return []

  return approvers.slice(0, Random.integer(1, 3)).map((name, idx) => ({
    id: idx + 1,
    changeId: 0,
    approverId: idx + 1,
    approverName: name,
    status: status === 'PENDING' ? 'PENDING' : approvalStatus[Random.integer(0, 2)],
    comment: status === 'REJECTED' ? '影响范围过大，建议拆分' : undefined,
    createdAt: Random.date('yyyy-MM-dd HH:mm:ss'),
    updatedAt: Random.date('yyyy-MM-dd HH:mm:ss')
  }))
}

const allChanges = generateChanges(48)

const handleList = ({ query }: { query: ChangeQueryParams }) => {
  const page = Number(query.page) || 1
  const pageSize = Number(query.pageSize) || 12
  let list = [...allChanges]

  if (query.status) {
    list = list.filter(c => c.status === query.status)
  }
  if (query.type) {
    list = list.filter(c => c.type === query.type)
  }
  if (query.priority) {
    list = list.filter(c => c.priority === query.priority)
  }
  if (query.keyword) {
    const kw = query.keyword.toLowerCase()
    list = list.filter(c =>
      c.title.toLowerCase().includes(kw) ||
      c.description.toLowerCase().includes(kw)
    )
  }
  if (query.projectId) {
    list = list.filter(c => c.projectId === Number(query.projectId))
  }

  const total = list.length
  const start = (page - 1) * pageSize
  const end = start + pageSize
  list = list.slice(start, end)

  return {
    code: 200,
    message: 'success',
    data: {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    }
  }
}

export default [
  {
    url: '/api/v1/change-requests',
    method: 'get',
    response: handleList
  },
  {
    url: '/api/v1/projects/:projectId/change-requests',
    method: 'get',
    response: handleList
  },
  {
    url: '/api/v1/change-requests/statistics',
    method: 'get',
    response: () => {
      const stats: ChangeStatistics = {
        total: allChanges.length,
        pending: allChanges.filter(c => c.status === 'PENDING').length,
        reviewing: allChanges.filter(c => c.status === 'REVIEWING').length,
        approved: allChanges.filter(c => c.status === 'APPROVED').length,
        implementing: allChanges.filter(c => c.status === 'IMPLEMENTING').length,
        completed: allChanges.filter(c => c.status === 'COMPLETED').length,
        rejected: allChanges.filter(c => c.status === 'REJECTED').length
      }
      return { code: 200, message: 'success', data: stats }
    }
  },
  {
    url: '/api/v1/change-requests/:id',
    method: 'get',
    response: ({ query }: { query: { id: string } }) => {
      const change = allChanges.find(c => c.id === Number(query.id))
      if (!change) {
        return { code: 404, message: '变更请求不存在', data: null }
      }
      return { code: 200, message: 'success', data: change }
    }
  },
  {
    url: '/api/v1/projects/:projectId/change-requests',
    method: 'post',
    response: ({ body, query }: { body: Partial<ChangeRequest>, query: { projectId: string } }) => {
      const newChange: ChangeRequest = {
        id: allChanges.length + 1,
        ...body,
        projectId: Number(query.projectId),
        status: 'DRAFT',
        approvals: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      allChanges.unshift(newChange)
      return { code: 200, message: 'success', data: newChange }
    }
  },
  {
    url: '/api/v1/change-requests/:id/approve',
    method: 'post',
    response: ({ query, body }: { query: { id: string }, body: { status?: string } }) => {
      const change = allChanges.find(c => c.id === Number(query.id))
      if (!change) {
        return { code: 404, message: '变更请求不存在', data: null }
      }
      change.status = body.status === 'APPROVED' ? 'APPROVED' : 'REJECTED'
      change.updatedAt = new Date().toISOString()

      // Update or add approval record
      const currentApproverName = '当前用户 (管理员)'
      const existingApproval = change.approvals.find(a => a.approverName === currentApproverName)
      if (existingApproval) {
        existingApproval.status = body.status
        existingApproval.comment = body.comment || ''
        existingApproval.updatedAt = new Date().toISOString()
      } else {
        change.approvals.push({
          id: change.approvals.length + 1,
          changeId: change.id,
          approverId: 99,
          approverName: currentApproverName,
          status: body.status,
          comment: body.comment || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })
      }

      return { code: 200, message: 'success', data: change }
    }
  },
  {
    url: '/api/v1/change-requests/:id/implement',
    method: 'post',
    response: ({ query }: { query: { id: string } }) => {
      const change = allChanges.find(c => c.id === Number(query.id))
      if (!change) {
        return { code: 404, message: '变更请求不存在', data: null }
      }
      change.status = 'IMPLEMENTING'
      change.updatedAt = new Date().toISOString()
      return { code: 200, message: 'success', data: change }
    }
  },
  {
    url: '/api/v1/change-requests/:id/complete',
    method: 'post',
    response: ({ query }: { query: { id: string } }) => {
      const change = allChanges.find(c => c.id === Number(query.id))
      if (!change) {
        return { code: 404, message: '变更请求不存在', data: null }
      }
      change.status = 'COMPLETED'
      change.completedAt = new Date().toISOString()
      change.updatedAt = new Date().toISOString()
      return { code: 200, message: 'success', data: change }
    }
  },
  {
    url: '/api/v1/change-requests/:id/impact-analysis',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: {
          impactedModules: Random.pick(modules, Random.integer(1, 3)),
          risks: Random.pick(risks, Random.integer(1, 2)),
          rollbackPlan: '回滚至上一版本，恢复数据库备份',
          testStrategy: '单元测试 + 集成测试 + 灰度发布'
        }
      }
    }
  }
] as MockMethod[]
