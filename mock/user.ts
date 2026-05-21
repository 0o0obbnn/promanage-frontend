import type { MockMethod } from 'vite-plugin-mock'

const mockUsers = [
  { id: 1, username: 'admin', realName: '管理员', email: 'admin@promanage.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', phone: '13800138000', department: '技术部', position: '技术总监', status: 'ACTIVE', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 2, username: 'zhangsan', realName: '张三', email: 'zhangsan@promanage.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhangsan', phone: '13800138001', department: '产品部', position: '产品经理', status: 'ACTIVE', createdAt: '2024-01-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 3, username: 'lisi', realName: '李四', email: 'lisi@promanage.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lisi', phone: '13800138002', department: '研发部', position: '前端工程师', status: 'ACTIVE', createdAt: '2024-02-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 4, username: 'wangwu', realName: '王五', email: 'wangwu@promanage.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=wangwu', phone: '13800138003', department: '研发部', position: '后端工程师', status: 'ACTIVE', createdAt: '2024-02-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 5, username: 'zhaoliu', realName: '赵六', email: 'zhaoliu@promanage.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhaoliu', phone: '13800138004', department: '测试部', position: '测试工程师', status: 'ACTIVE', createdAt: '2024-03-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 6, username: 'sunqi', realName: '孙七', email: 'sunqi@promanage.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sunqi', phone: '13800138005', department: '设计部', position: 'UI设计师', status: 'ACTIVE', createdAt: '2024-03-15T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' },
  { id: 7, username: 'zhouba', realName: '周八', email: 'zhouba@promanage.com', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zhouba', phone: '13800138006', department: '运维部', position: '运维工程师', status: 'ACTIVE', createdAt: '2024-04-01T00:00:00Z', updatedAt: '2024-06-01T00:00:00Z' }
]

export default [
  {
    url: '/api/v1/users',
    method: 'get',
    response: ({ query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      const keyword = query?.keyword || ''
      let list = [...mockUsers]
      if (keyword) {
        list = list.filter(u => u.realName?.includes(keyword) || u.username?.includes(keyword) || u.email?.includes(keyword))
      }
      const start = (page - 1) * pageSize
      const end = start + pageSize
      return {
        code: 200,
        message: 'success',
        data: {
          list: list.slice(start, end),
          total: list.length,
          page,
          pageSize,
          totalPages: Math.ceil(list.length / pageSize)
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/api/v1/users/current',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: mockUsers[0], timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/users/search',
    method: 'get',
    response: ({ query }: any) => {
      const keyword = query?.keyword || ''
      let list = mockUsers
      if (keyword) {
        list = list.filter(u => u.realName?.includes(keyword) || u.username?.includes(keyword))
      }
      return { code: 200, message: 'success', data: list, timestamp: Date.now() }
    }
  },
  {
    url: '/api/v1/users/:id',
    method: 'get',
    response: ({ query, body, params }: any) => {
      const user = mockUsers.find(u => u.id === Number(params?.id)) || mockUsers[0]
      return { code: 200, message: 'success', data: user, timestamp: Date.now() }
    }
  }
] as MockMethod[]
