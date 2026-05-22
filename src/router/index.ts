/**
 * Vue Router 配置
 */
import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

// 路由配置
const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'Login',
        component: () => import('@/views/auth/Login.vue'),
        meta: {
          title: '登录',
          requiresAuth: false
        }
      }
    ]
  },
  {
    path: '/forgot-password',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'ForgotPassword',
        component: () => import('@/views/auth/ForgotPassword.vue'),
        meta: {
          title: '忘记密码',
          requiresAuth: false
        }
      }
    ]
  },
  {
    path: '/register',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'Register',
        component: () => import('@/views/auth/Register.vue'),
        meta: {
          title: '注册',
          requiresAuth: false
        }
      }
    ]
  },
  {
    path: '/',
    redirect: '/dashboard',
    component: () => import('@/layouts/DefaultLayout.vue'),
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: {
          title: '工作台',
          requiresAuth: true,
          icon: 'DashboardOutlined'
        }
      },
      {
        path: 'projects',
        name: 'Projects',
        component: () => import('@/views/project/index.vue'),
        meta: {
          title: '项目管理',
          requiresAuth: true,
          icon: 'ProjectOutlined',
          permissions: ['project:view']
        }
      },
      {
        path: 'projects/:id',
        name: 'ProjectDetail',
        component: () => import('@/views/project/Detail.vue'),
        meta: {
          title: '项目详情',
          requiresAuth: true,
          permissions: ['project:view']
        }
      },
      {
        path: 'documents',
        name: 'Documents',
        component: () => import('@/views/document/index.vue'),
        meta: {
          title: '文档管理',
          requiresAuth: true,
          icon: 'FileTextOutlined',
          permissions: ['document:view']
        }
      },
      {
        path: 'documents/:id',
        name: 'DocumentDetail',
        component: () => import('@/views/document/Detail.vue'),
        meta: {
          title: '文档详情',
          requiresAuth: true,
          permissions: ['document:view']
        }
      },
      {
        path: 'documents/:id/edit',
        name: 'DocumentEditor',
        component: () => import('@/views/document/Editor.vue'),
        meta: {
          title: '编辑文档',
          requiresAuth: true,
          permissions: ['document:edit']
        }
      },
      {
        path: 'documents/:id/versions/diff',
        name: 'DocumentDiff',
        component: () => import('@/views/document/Diff.vue'),
        meta: {
          title: '文档版本对比',
          requiresAuth: true,
          permissions: ['document:view']
        }
      },
      {
        path: 'tasks',
        name: 'Tasks',
        component: () => import('@/views/task/index.vue'),
        meta: {
          title: '任务管理',
          requiresAuth: true,
          icon: 'CheckSquareOutlined',
          permissions: ['task:view']
        }
      },
      {
        path: 'changes',
        name: 'Changes',
        component: () => import('@/views/change/index.vue'),
        meta: {
          title: '变更管理',
          requiresAuth: true,
          icon: 'SwapOutlined',
          permissions: ['change:view']
        }
      },
      {
        path: 'test',
        name: 'Test',
        component: () => import('@/views/test/index.vue'),
        meta: {
          title: '测试管理',
          requiresAuth: true,
          icon: 'ExperimentOutlined',
          permissions: ['test:view']
        }
      },
      {
        path: 'test/bugs',
        name: 'Bugs',
        component: () => import('@/views/test/bug.vue'),
        meta: {
          title: '缺陷管理',
          requiresAuth: true,
          icon: 'BugOutlined',
          permissions: ['test:view']
        }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/user/Profile.vue'),
        meta: {
          title: '个人资料',
          requiresAuth: true,
          icon: 'UserOutlined'
        }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/index.vue'),
        meta: {
          title: '系统设置',
          requiresAuth: true,
          icon: 'SettingOutlined'
        }
      },
      {
        path: 'dev/tokens',
        name: 'DevTokens',
        component: () => import('@/views/dev/Tokens.vue'),
        meta: {
          title: 'Dev · Tokens Preview',
          requiresAuth: true
        }
      },
      {
        path: 'notifications',
        name: 'Notifications',
        component: () => import('@/views/notification/index.vue'),
        meta: {
          title: '通知中心',
          requiresAuth: true
        }
      },
      {
        path: 'notifications/settings',
        name: 'NotificationSettings',
        component: () => import('@/views/notification/Settings.vue'),
        meta: {
          title: '通知设置',
          requiresAuth: true
        }
      },
      {
        path: 'search',
        name: 'Search',
        component: () => import('@/views/search/index.vue'),
        meta: {
          title: '全局搜索',
          requiresAuth: true
        }
      },
      {
        path: 'feed',
        name: 'Feed',
        component: () => import('@/views/feed/index.vue'),
        meta: {
          title: '订阅动态',
          requiresAuth: true
        }
      },
      {
        path: 'admin',
        name: 'Admin',
        component: () => import('@/views/admin/index.vue'),
        meta: {
          title: '系统管理台',
          requiresAuth: true,
          permissions: ['system:view']
        }
      },
      {
        path: 'admin/organization',
        name: 'AdminOrganization',
        component: () => import('@/views/admin/Organization.vue'),
        meta: {
          title: '组织与成员',
          requiresAuth: true,
          permissions: ['org:view']
        }
      },
      {
        path: 'admin/roles',
        name: 'AdminRoles',
        component: () => import('@/views/admin/Roles.vue'),
        meta: {
          title: '角色与权限矩阵',
          requiresAuth: true,
          permissions: ['role:view']
        }
      },
      {
        path: 'admin/policies',
        name: 'AdminPolicies',
        component: () => import('@/views/admin/Policies.vue'),
        meta: {
          title: '策略中心',
          requiresAuth: true,
          permissions: ['policy:view']
        }
      },
      {
        path: 'admin/audit',
        name: 'AdminAudit',
        component: () => import('@/views/admin/Audit.vue'),
        meta: {
          title: '审计中心',
          requiresAuth: true,
          permissions: ['audit:view']
        }
      },
      {
        path: 'inbox',
        name: 'Inbox',
        component: () => import('@/views/inbox/index.vue'),
        meta: {
          title: '协作收件箱',
          requiresAuth: true,
          permissions: ['inbox:view']
        }
      },
      {
        path: 'inbox/approvals',
        name: 'InboxApprovals',
        component: () => import('@/views/inbox/Approvals.vue'),
        meta: {
          title: '审批处理台',
          requiresAuth: true,
          permissions: ['approval:view']
        }
      }
    ]
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: {
      title: '403 - 权限不足',
      requiresAuth: false
    }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: {
      title: '404 - 页面不存在',
      requiresAuth: false
    }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

import { telemetry, EventName } from '@/services/telemetry'

router.afterEach((to) => {
  telemetry.track(EventName.PAGE_VIEW, {
    path: to.path,
    name: String(to.name ?? ''),
    title: String(to.meta?.title ?? '')
  })
})

export default router
