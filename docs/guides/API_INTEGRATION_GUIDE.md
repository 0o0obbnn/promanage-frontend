# API 集成与联调规范 (API Integration Guide)

为了规范前后端的数据交互，提升网络请求的安全性和鲁棒性，本项目针对 Axios 进行了深度封装。所有涉及到 HTTP 请求的开发都必须遵循本指南。

## 1. 统一拦截器设计 (Interceptor)

所有的 API 请求必须通过 `src/api/request.ts` 暴露出的 axios 实例发送。

该实例已经配置了以下全局机制：
- **请求去重**: 连续发出相同的未完成请求时，前一个请求会被中止 (AbortController)。
- **统一 Token 处理**: 请求头自动携带 `Authorization: Bearer <Token>`。
- **CSRF 防护**: 对于非 GET 请求，自动提取 Meta 标签中的 CSRF Token 并放置在 `X-CSRF-Token` 头中。
- **全局错误处理**: 拦截 4xx 和 5xx 响应状态码，统一转为前端 Message 提示，并派发对应的 Error Event 以供全局 Error Boundary 捕获。

## 2. Token 刷新机制 (并发安全)

针对 JWT Token 的短期有效性，前端已实现了无感刷新 (Silent Refresh)。
机制如下：
1. 收到 `401 Unauthorized` 响应时，拦截器会将该请求挂起，推入重试队列。
2. 触发获取新 Token 的请求（该过程被加锁，防止并发触发多次 Refresh）。
3. 成功获取新 Token 后，将其写入 Store，并使用新 Token 重新执行被挂起的队列中的请求。
4. 如果刷新失败，则强制清理用户状态并重定向至 `/login`。

> [!WARNING]
> 不要绕过封装好的 request 实例自行实例化 axios 发送请求，否则将丢失自动刷新和安全防护能力。

## 3. 接口定义规范

在 `src/api/modules/` 目录下按业务实体定义接口请求函数。

```typescript
// src/api/modules/project.ts
import request from '../request'
import type { Project, CreateProjectDTO } from '@/types/project'

export const projectApi = {
  // 获取项目列表
  getList: (params: { page: number, size: number }) => {
    return request.get<{ total: number, items: Project[] }>('/projects', { params })
  },
  
  // 创建项目
  create: (data: CreateProjectDTO) => {
    return request.post<Project>('/projects', data)
  }
}
```

- 必须为请求的 Payload 和 Response 标注清晰的 TypeScript 泛型类型。
- 类型定义统一放置在 `src/types/` 目录下，并尽量和后端 Swagger/OpenAPI 定义保持一致。

## 4. 联调与 Mock 策略

- **开发环境联调**: 确保 `.env.development` 中的 `VITE_API_BASE_URL` 指向后端测试服务器或本地运行的后端服务。
- **本地 Mock**: 如果后端接口未就绪，使用 MSW 拦截指定的路由，返回 mock 数据。不要在组件中写死假数据。
  
> [!TIP]
> 提 PR 前请移除所有 `console.log` 调试代码，避免将调试信息带入生产环境。在生产环境中 (vite build 阶段)，`console` 默认已被禁用。
