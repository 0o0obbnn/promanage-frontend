import type { MockMethod } from 'vite-plugin-mock'


function lastNDays(n: number): string[] {
  const dates: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    dates.push(d.toISOString().split('T')[0])
  }
  return dates
}

const dates30 = lastNDays(30)

export default [
  {
    url: '/analytics/dashboard/stats',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        completionRate: 68,
        completionRateDelta: 5.2,
        onTimeRate: 82,
        onTimeRateDelta: 3.1,
        collaborationScore: 78,
        collaborationScoreDelta: -1.5,
        testReuseRate: 65,
        testReuseRateDelta: 8.0
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/project/progress',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: [
        {
          id: '1',
          name: 'ProManage 系统重构',
          progress: 68,
          status: 'on_track',
          color: '#1890ff',
          startDate: '2025-01-01',
          endDate: '2025-12-31',
          tasksTotal: 120,
          tasksCompleted: 82,
          membersCount: 8
        },
        {
          id: '2',
          name: '企业官网升级',
          progress: 45,
          status: 'at_risk',
          color: '#faad14',
          startDate: '2025-03-01',
          endDate: '2025-08-31',
          tasksTotal: 60,
          tasksCompleted: 27,
          membersCount: 5
        },
        {
          id: '3',
          name: '移动App开发',
          progress: 10,
          status: 'on_track',
          color: '#52c41a',
          startDate: '2025-05-01',
          endDate: '2025-11-30',
          tasksTotal: 80,
          tasksCompleted: 8,
          membersCount: 6
        }
      ],
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/task/trend',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        period: 'month',
        data: dates30.map((date) => ({
          date,
          created: Math.floor(Math.random() * 5) + 1,
          inProgress: Math.floor(Math.random() * 8) + 2,
          completed: Math.floor(Math.random() * 6) + 1,
          total: Math.floor(Math.random() * 15) + 5
        }))
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/team/workload',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        members: [
          { userId: '1', userName: '张三', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan', todo: 3, inProgress: 4, completed: 12, total: 19, efficiency: 92 },
          { userId: '2', userName: '李四', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi', todo: 2, inProgress: 5, completed: 10, total: 17, efficiency: 88 },
          { userId: '3', userName: '王五', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu', todo: 4, inProgress: 3, completed: 8, total: 15, efficiency: 85 },
          { userId: '4', userName: '赵六', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaoliu', todo: 1, inProgress: 2, completed: 15, total: 18, efficiency: 95 },
          { userId: '5', userName: '钱七', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=qianqi', todo: 5, inProgress: 4, completed: 6, total: 15, efficiency: 78 }
        ],
        avgWorkload: 16.8,
        maxWorkload: 19
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/bug/analysis',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        bySeverity: [
          { name: '严重', value: 3, percentage: 10, color: '#ff4d4f' },
          { name: '高', value: 8, percentage: 27, color: '#faad14' },
          { name: '中', value: 12, percentage: 40, color: '#1890ff' },
          { name: '低', value: 7, percentage: 23, color: '#52c41a' }
        ],
        byModule: [
          { name: '用户模块', value: 10, percentage: 33 },
          { name: '项目模块', value: 8, percentage: 27 },
          { name: '任务模块', value: 7, percentage: 23 },
          { name: '报表模块', value: 5, percentage: 17 }
        ],
        byStatus: [
          { name: '已解决', value: 22, percentage: 73 },
          { name: '待处理', value: 5, percentage: 17 },
          { name: '已关闭', value: 3, percentage: 10 }
        ],
        total: 30,
        resolved: 22,
        pending: 5,
        resolveRate: 73.3
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/document/activity',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        data: dates30.slice(-7).map((date) => ({
          date,
          created: Math.floor(Math.random() * 3),
          updated: Math.floor(Math.random() * 5) + 1,
          views: Math.floor(Math.random() * 20) + 5
        })),
        stats: {
          total: 156,
          todayCreated: 2,
          todayUpdated: 5,
          avgViews: 12.5,
          activeDocuments: 42
        }
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/change/impact',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        data: dates30.slice(-14).map((date) => ({
          date,
          changes: Math.floor(Math.random() * 5),
          affectedModules: Math.floor(Math.random() * 3) + 1,
          notifiedUsers: Math.floor(Math.random() * 8) + 2,
          avgResponseTime: Math.floor(Math.random() * 60) + 10
        })),
        stats: {
          weeklyChanges: 12,
          autoNotifyRate: 85,
          avgResponseTime: 35,
          criticalChanges: 2
        }
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/task/details',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        list: [
          {
            id: 'T001',
            title: '完成用户认证模块',
            status: 'DONE',
            priority: 'HIGH',
            assignee: { id: '1', name: '张三', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan' },
            startDate: '2025-04-01',
            endDate: '2025-04-15',
            completedDate: '2025-04-14',
            estimatedHours: 40,
            actualHours: 38,
            projectName: 'ProManage 系统重构',
            progress: 100
          },
          {
            id: 'T002',
            title: '设计项目看板界面',
            status: 'IN_PROGRESS',
            priority: 'MEDIUM',
            assignee: { id: '2', name: '李四', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi' },
            startDate: '2025-04-10',
            endDate: '2025-04-25',
            estimatedHours: 32,
            actualHours: 20,
            projectName: 'ProManage 系统重构',
            progress: 62
          },
          {
            id: 'T003',
            title: '集成消息通知服务',
            status: 'TODO',
            priority: 'HIGH',
            assignee: { id: '3', name: '王五', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu' },
            startDate: '2025-04-20',
            endDate: '2025-05-05',
            estimatedHours: 24,
            projectName: '企业官网升级',
            progress: 0
          }
        ],
        pagination: { total: 3, page: 1, pageSize: 10, totalPages: 1 }
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/reports',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: [
        {
          id: 'R001',
          name: '项目进度周报',
          description: '每周项目进度汇总报告',
          type: 'project_overview',
          config: {
            name: '项目进度周报',
            type: 'project_overview',
            includeCharts: true,
            includeTables: true,
            includeStats: true,
            saveAsTemplate: false
          },
          createdAt: '2025-04-01T10:00:00Z',
          createdBy: { id: '1', name: '管理员' },
          lastGenerated: '2025-04-28T10:00:00Z',
          fileUrl: '/reports/project_weekly.pdf'
        }
      ],
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/member/contribution',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: [
        { userId: '1', userName: '张三', tasksCompleted: 15, codeCommits: 120, documentsUpdated: 8, comments: 45, reviewsCompleted: 22, contributionScore: 92, trend: 'up' },
        { userId: '2', userName: '李四', tasksCompleted: 12, codeCommits: 95, documentsUpdated: 6, comments: 38, reviewsCompleted: 18, contributionScore: 85, trend: 'stable' },
        { userId: '3', userName: '王五', tasksCompleted: 10, codeCommits: 80, documentsUpdated: 5, comments: 30, reviewsCompleted: 15, contributionScore: 78, trend: 'down' }
      ],
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/quality/metrics',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: [
        {
          projectId: '1',
          projectName: 'ProManage 系统重构',
          testCoverage: 78,
          bugDensity: 2.1,
          codeQuality: 85,
          documentationScore: 80,
          overallScore: 82,
          trend: 'up',
          status: 'good'
        },
        {
          projectId: '2',
          projectName: '企业官网升级',
          testCoverage: 65,
          bugDensity: 3.5,
          codeQuality: 72,
          documentationScore: 60,
          overallScore: 68,
          trend: 'stable',
          status: 'fair'
        }
      ],
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/timeline/analysis',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        events: [
          { id: 'E1', type: 'milestone', title: '需求评审完成', date: '2025-04-01', status: 'completed', importance: 'high' },
          { id: 'E2', type: 'release', title: 'v1.0 内测版', date: '2025-05-15', status: 'in_progress', importance: 'critical' },
          { id: 'E3', type: 'change', title: '架构调整', date: '2025-06-01', status: 'pending', importance: 'medium' }
        ],
        phases: [
          { name: '需求分析', startDate: '2025-01-01', endDate: '2025-03-31', progress: 100, color: '#52c41a' },
          { name: '设计开发', startDate: '2025-04-01', endDate: '2025-08-31', progress: 45, color: '#1890ff' },
          { name: '测试上线', startDate: '2025-09-01', endDate: '2025-12-31', progress: 0, color: '#faad14' }
        ]
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/team/efficiency',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        avgCompletionTime: 5.2,
        avgResponseTime: 2.1,
        collaborationIndex: 78,
        productivityTrend: dates30.slice(-14).map((date) => ({ date, value: Math.floor(Math.random() * 30) + 60 }))
      },
      timestamp: Date.now()
    })
  },
  {
    url: '/analytics/risk/alerts',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: [
        {
          id: 'A1',
          type: 'delay',
          severity: 'high',
          title: '企业官网升级进度延迟',
          description: '关键任务延期3天',
          affectedItems: ['T005', 'T006'],
          suggestedActions: ['增加人手', '调整排期']
        },
        {
          id: 'A2',
          type: 'quality',
          severity: 'medium',
          title: '测试覆盖率不足',
          description: '当前覆盖率65%，目标80%',
          affectedItems: ['企业官网升级'],
          suggestedActions: ['补充测试用例']
        }
      ],
      timestamp: Date.now()
    })
  },
  {
    url: '/api/v1/analytics/project/:id/overview',
    method: 'get',
    response: () => ({
      code: 200,
      message: 'success',
      data: {
        stats: {
          completionRate: 68,
          completionRateDelta: 5.2,
          onTimeRate: 82,
          onTimeRateDelta: 3.1,
          collaborationScore: 78,
          collaborationScoreDelta: -1.5,
          testReuseRate: 65,
          testReuseRateDelta: 8.0
        },
        progress: {
          id: '1',
          name: 'ProManage 系统重构',
          progress: 68,
          status: 'on_track',
          color: '#1890ff',
          startDate: '2025-01-01',
          endDate: '2025-12-31',
          tasksTotal: 120,
          tasksCompleted: 82,
          membersCount: 8
        },
        recentActivities: [
          { id: '1', type: 'task', content: '张三完成了任务 T001', time: '2025-04-28T10:00:00Z' }
        ],
        members: [
          { id: '1', name: '张三', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan', role: '开发' }
        ]
      },
      timestamp: Date.now()
    })
  }
] as MockMethod[]
