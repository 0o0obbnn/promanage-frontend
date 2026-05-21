import type { MockMethod } from 'vite-plugin-mock'

/**
 * 生成一个有效的 mock JWT token（包含未来的 exp）
 */
function generateMockToken() {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }))
  const exp = Math.floor(Date.now() / 1000) + 7200 // 2小时后过期
  const payload = btoa(JSON.stringify({ sub: 'admin', iat: Math.floor(Date.now() / 1000), exp }))
  return `${header}.${payload}.mock_signature`
}

const mockUserInfo = {
  id: 1,
  username: 'admin',
  name: '管理员',
  email: 'admin@promanage.com',
  phone: '13800138000',
  realName: '系统管理员',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
  status: 1,
  bio: '系统管理员账号',
  department: '技术部',
  position: '技术总监',
  lastLoginTime: new Date().toISOString(),
  lastLoginIp: '127.0.0.1',
  createTime: '2024-01-01T00:00:00Z',
  updateTime: new Date().toISOString(),
  roles: [
    { id: 1, roleName: '超级管理员', roleCode: 'ROLE_SUPER_ADMIN', description: '系统超级管理员' }
  ]
}

export default [
  {
    url: '/auth/login',
    method: 'post',
    response: () => {
      return {
        code: 200,
        message: '登录成功',
        data: {
          token: generateMockToken(),
          refreshToken: 'mock_refresh_' + Date.now(),
          tokenType: 'Bearer',
          expiresIn: 7200,
          userInfo: mockUserInfo
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/auth/logout',
    method: 'post',
    response: () => {
      return { code: 200, message: '登出成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/auth/me',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: mockUserInfo, timestamp: Date.now() }
    }
  },
  {
    url: '/auth/permissions',
    method: 'get',
    response: () => {
      return {
        code: 200,
        message: 'success',
        data: [
          'system:manage', 'user:manage', 'project:manage', 'project:view',
          'task:manage', 'task:view', 'document:manage', 'document:view',
          'document:edit', 'test:manage', 'test:view', 'change:view',
          'change:manage', 'report:view', 'settings:manage'
        ],
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/auth/refresh',
    method: 'post',
    response: () => {
      return {
        code: 200,
        message: '刷新成功',
        data: {
          token: generateMockToken(),
          refreshToken: 'mock_refresh_' + Date.now(),
          tokenType: 'Bearer',
          expiresIn: 7200
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/auth/change-password',
    method: 'post',
    response: () => {
      return { code: 200, message: '密码修改成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/auth/forgot-password/send-code',
    method: 'post',
    response: () => {
      return { code: 200, message: '验证码已发送', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/auth/forgot-password/reset',
    method: 'post',
    response: () => {
      return { code: 200, message: '密码重置成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/auth/register',
    method: 'post',
    response: () => {
      return { code: 200, message: '注册成功', data: mockUserInfo, timestamp: Date.now() }
    }
  }
] as MockMethod[]
