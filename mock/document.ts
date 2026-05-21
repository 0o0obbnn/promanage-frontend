/* eslint-disable @typescript-eslint/no-explicit-any */
import type { MockMethod } from 'vite-plugin-mock'

const mockDocuments = [
  { id: 1, name: 'API 接口文档 v2.0', projectId: 1, projectName: 'ProManage', fileType: 'WORD', size: 102400, version: '2.0', tags: ['API', '后端'], author: { id: 1, name: '管理员', avatar: '' }, status: 'APPROVED', url: '#', downloadCount: 45, viewCount: 120, priority: 2, folderId: 1, createdAt: '2024-06-01T00:00:00Z', updatedAt: '2024-06-10T00:00:00Z' },
  { id: 2, name: '需求规格说明书', projectId: 1, projectName: 'ProManage', fileType: 'PDF', size: 204800, version: '1.5', tags: ['需求'], author: { id: 2, name: '张三', avatar: '' }, status: 'UNDER_REVIEW', url: '#', downloadCount: 12, viewCount: 56, priority: 3, folderId: 1, createdAt: '2024-06-05T00:00:00Z', updatedAt: '2024-06-12T00:00:00Z' },
  { id: 3, name: '数据库设计文档', projectId: 1, projectName: 'ProManage', fileType: 'EXCEL', size: 51200, version: '1.0', tags: ['数据库', '设计'], author: { id: 3, name: '李四', avatar: '' }, status: 'DRAFT', url: '#', downloadCount: 8, viewCount: 30, priority: 1, folderId: 2, createdAt: '2024-06-08T00:00:00Z', updatedAt: '2024-06-08T00:00:00Z' },
  { id: 4, name: 'UI 设计稿', projectId: 1, projectName: 'ProManage', fileType: 'IMAGE', size: 307200, version: '3.0', tags: ['UI', '设计'], author: { id: 6, name: '孙七', avatar: '' }, status: 'APPROVED', url: '#', downloadCount: 67, viewCount: 200, priority: 2, folderId: 3, createdAt: '2024-06-02T00:00:00Z', updatedAt: '2024-06-15T00:00:00Z' },
  { id: 5, name: '部署手册', projectId: 1, projectName: 'ProManage', fileType: 'PDF', size: 153600, version: '1.2', tags: ['运维'], author: { id: 4, name: '王五', avatar: '' }, status: 'ARCHIVED', url: '#', downloadCount: 5, viewCount: 18, priority: 1, folderId: 2, createdAt: '2024-05-20T00:00:00Z', updatedAt: '2024-05-25T00:00:00Z' }
]

const mockFolders = [
  { id: 1, name: '需求文档', projectId: 1, parentId: undefined, path: '/需求文档', level: 1, documentCount: 2, children: [] },
  { id: 2, name: '技术文档', projectId: 1, parentId: undefined, path: '/技术文档', level: 1, documentCount: 2, children: [] },
  { id: 3, name: '设计资源', projectId: 1, parentId: undefined, path: '/设计资源', level: 1, documentCount: 1, children: [] }
]

export default [
  {
    url: '/documents',
    method: 'get',
    response: ({ query }: any) => {
      const page = Number(query?.page || 1)
      const pageSize = Number(query?.pageSize || 10)
      let list = [...mockDocuments]
      if (query?.status) list = list.filter(d => d.status === query.status)
      if (query?.keyword) list = list.filter(d => d.name.includes(query.keyword))
      if (query?.folderId) list = list.filter(d => d.folderId === Number(query.folderId))
      if (query?.projectId) list = list.filter(d => d.projectId === Number(query.projectId))
      const start = (page - 1) * pageSize
      return {
        code: 200, message: 'success',
        data: { list: list.slice(start, start + pageSize), total: list.length, page, pageSize, totalPages: Math.ceil(list.length / pageSize) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/documents/:id',
    method: 'get',
    response: ({ params }: any) => {
      const did = params?.id ? Number(params.id) : 1
      const doc = mockDocuments.find(d => d.id === did) || mockDocuments[0]
      return { code: 200, message: 'success', data: doc, timestamp: Date.now() }
    }
  },
  {
    url: '/projects/:projectId/documents',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '创建成功', data: { id: Date.now(), ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/:id',
    method: 'put',
    response: ({ params, body }: any) => {
      const did = params?.id ? Number(params.id) : 1
      const doc = mockDocuments.find(d => d.id === did) || mockDocuments[0]
      return { code: 200, message: '更新成功', data: { ...doc, ...body }, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/upload',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '上传成功', data: { id: Date.now(), name: body?.file?.name || '上传文件', url: '#', size: 1024, fileType: 'OTHER' }, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/batch-delete',
    method: 'post',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/:id/tags',
    method: 'put',
    response: ({ params, body }: any) => {
      const did = params?.id ? Number(params.id) : 1
      const doc = mockDocuments.find(d => d.id === did) || mockDocuments[0]
      return { code: 200, message: '更新成功', data: { ...doc, tags: body?.tags || [] }, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/:id/versions',
    method: 'get',
    response: ({ params }: any) => {
      const did = params?.id ? Number(params.id) : 1
      return {
        code: 200, message: 'success',
        data: [
          { id: 1, documentId: did, version: '1.0', title: '初始版本', size: 102400, url: '#', changes: '创建文档', contentType: 'word', isCurrent: false, author: { id: 1, name: '管理员', avatar: '' }, createdAt: '2024-06-01T00:00:00Z' },
          { id: 2, documentId: did, version: '2.0', title: '修订版', size: 112400, url: '#', changes: '补充接口说明', contentType: 'word', isCurrent: true, author: { id: 2, name: '张三', avatar: '' }, createdAt: '2024-06-10T00:00:00Z' },
          { id: 3, documentId: did, version: '3.0', title: '最终版', size: 122400, url: '#', changes: '完成所有功能说明', contentType: 'word', isCurrent: false, author: { id: 4, name: '王五', avatar: '' }, createdAt: '2024-06-15T00:00:00Z' }
        ],
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/documents/:id/versions/diff',
    method: 'get',
    response: ({ params, query }: any) => {
      const did = params?.id ? Number(params.id) : 1
      const fromVersionId = query?.fromVersionId ? Number(query.fromVersionId) : 1
      const toVersionId = query?.toVersionId ? Number(query.toVersionId) : 2

      const versions = [
        { id: 1, documentId: did, version: '1.0', title: '初始版本', size: 102400, url: '#', changes: '创建文档', contentType: 'word', isCurrent: false, author: { id: 1, name: '管理员', avatar: '' }, createdAt: '2024-06-01T00:00:00Z' },
        { id: 2, documentId: did, version: '2.0', title: '修订版', size: 112400, url: '#', changes: '补充接口说明', contentType: 'word', isCurrent: true, author: { id: 2, name: '张三', avatar: '' }, createdAt: '2024-06-10T00:00:00Z' },
        { id: 3, documentId: did, version: '3.0', title: '最终版', size: 122400, url: '#', changes: '完成所有功能说明', contentType: 'word', isCurrent: false, author: { id: 4, name: '王五', avatar: '' }, createdAt: '2024-06-15T00:00:00Z' }
      ]

      const fromVer = versions.find(v => v.id === fromVersionId) || versions[0]
      const toVer = versions.find(v => v.id === toVersionId) || versions[1]

      const mockContents: Record<number, string> = {
        1: `# API 接口文档 v1.0\n\n## 接口列表\n\n### 1. 获取用户列表\n- 接口地址: /users\n- 请求方式: GET\n- 请求参数: 无\n- 返回数据: 用户列表数组\n\n### 2. 创建用户\n- 接口地址: /users\n- 请求方式: POST\n- 请求参数: username, email\n- 返回数据: 创建成功的用户信息\n`,
        2: `# API 接口文档 v2.0\n\n## 接口列表\n\n### 1. 获取用户列表\n- 接口地址: /api/v1/users\n- 请求方式: GET\n- 请求参数: page, limit\n- 返回数据: { list: [], total: 0 }\n\n### 2. 创建用户\n- 接口地址: /api/v1/users\n- 请求方式: POST\n- 请求参数: username, email, password\n- 返回数据: { success: true, data: User }\n\n### 3. 删除用户\n- 接口地址: /api/v1/users/:id\n- 请求方式: DELETE\n`,
        3: `# API 接口文档 v3.0 (最终版)\n\n## 接口列表\n\n### 1. 获取用户列表\n- 接口地址: /api/v1/users\n- 请求方式: GET\n- 请求参数: page, limit, keyword\n- 返回数据: { list: [], total: 0 }\n\n### 2. 创建用户\n- 接口地址: /api/v1/users\n- 请求方式: POST\n- 请求参数: username, email, password, role\n- 返回数据: { success: true, data: User }\n\n### 3. 删除用户\n- 接口地址: /api/v1/users/:id\n- 请求方式: DELETE\n- 返回数据: { success: true }\n`
      }

      return {
        code: 200,
        message: 'success',
        data: {
          documentId: did,
          fromVersion: fromVer,
          toVersion: toVer,
          fromContent: mockContents[fromVersionId] || mockContents[1],
          toContent: mockContents[toVersionId] || mockContents[2]
        },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/documents/:id/comments',
    method: 'get',
    response: ({ params }: any) => {
      const did = params?.id ? Number(params.id) : 1
      return {
        code: 200, message: 'success',
        data: [
          { id: 1, documentId: did, content: '文档很详细，赞！', author: { id: 2, name: '张三', avatar: '' }, createdAt: '2024-06-05T00:00:00Z', updatedAt: '2024-06-05T00:00:00Z' }
        ],
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/documents/:id/comments',
    method: 'post',
    response: ({ params, body }: any) => {
      const did = params?.id ? Number(params.id) : 1
      return { code: 200, message: '评论成功', data: { id: Date.now(), documentId: did, ...body, author: { id: 1, name: '管理员', avatar: '' }, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/:documentId/comments/:commentId',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/folders',
    method: 'get',
    response: ({ query }: any) => {
      let list = [...mockFolders]
      if (query?.projectId) list = list.filter(f => f.projectId === Number(query.projectId))
      return { code: 200, message: 'success', data: list, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/folders',
    method: 'post',
    response: ({ body }: any) => {
      return { code: 200, message: '创建成功', data: { id: Date.now(), ...body, path: `/${body.name}`, level: 1, documentCount: 0 }, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/folders/:id',
    method: 'put',
    response: ({ body }: any) => {
      return { code: 200, message: '更新成功', data: body, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/folders/:id',
    method: 'delete',
    response: () => {
      return { code: 200, message: '删除成功', data: null, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/:id/move',
    method: 'put',
    response: ({ params }: any) => {
      const did = params?.id ? Number(params.id) : 1
      const doc = mockDocuments.find(d => d.id === did) || mockDocuments[0]
      return { code: 200, message: '移动成功', data: doc, timestamp: Date.now() }
    }
  },
  {
    url: '/documents/stats',
    method: 'get',
    response: () => {
      return {
        code: 200, message: 'success',
        data: { totalCount: 5, totalSize: 819200, fileTypeDistribution: [], recentUploads: mockDocuments.slice(0, 2), popularDocuments: mockDocuments.slice(0, 2) },
        timestamp: Date.now()
      }
    }
  },
  {
    url: '/documents/tags',
    method: 'get',
    response: () => {
      return { code: 200, message: 'success', data: ['API', '后端', '需求', '数据库', '设计', '运维'], timestamp: Date.now() }
    }
  }
] as MockMethod[]
