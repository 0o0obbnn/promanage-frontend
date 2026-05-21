# ProManage 前端测试策略 (Testing Strategy)

根据审计报告反馈，本项目需要进一步提升集成测试和 E2E 测试的覆盖率。本文档定义了前端项目各个层级的测试规范和策略。

## 1. 测试层级与工具

我们采用以下测试金字塔模型：

1. **单元测试 (Unit Tests)**: 针对纯函数、Hooks、基础 UI 组件。
   - 工具: `Vitest` + `Vue Test Utils`
   - 目标覆盖率: > 80% (工具函数类需 100%)
2. **集成测试 (Integration Tests)**: 针对页面级组件、复杂业务组件、Store 状态与 API 的协同。
   - 工具: `Vitest` + `Vue Test Utils` (借助 MSW 进行 API Mock)
   - 目标覆盖率: 覆盖核心业务模块的主流程。
3. **E2E 测试 (End-to-End Tests)**: 针对关键用户故事的端到端浏览器自动化测试。
   - 工具: `Playwright` 或 `Cypress`
   - 目标覆盖率: 覆盖 P0 级业务流程（如登录、创建项目、甘特图拖拽、上传文档）。

## 2. 编写单元测试

### 工具函数测试
存放于 `src/utils/__tests__/` 目录下。必须覆盖所有边界条件和异常处理。

```typescript
// example: formatDate.spec.ts
import { describe, it, expect } from 'vitest'
import { formatDate } from '../formatDate'

describe('formatDate', () => {
  it('should format valid date correctly', () => {
    expect(formatDate('2025-01-01T12:00:00Z')).toBe('2025-01-01 12:00')
  })
})
```

### 组件测试
组件测试应侧重于组件的输入 (Props)、输出 (Emits/Events) 以及关键 DOM 的渲染状态。
- 不要在单元测试中测试 Vue 框架本身的行为。
- 对于第三方 UI 库，使用 mock 替代深度渲染。

## 3. 编写集成测试

集成测试用于验证多个模块共同工作的正确性，通常涉及 Pinia Store 和 API 联调。

**要求：**
- 使用 MSW (Mock Service Worker) 拦截请求，而不是直接 Mock Axios。
- 测试真实的组件交互流，例如：点击提交按钮 -> 触发 Store Action -> 发送 Request -> 更新视图状态。

## 4. 编写 E2E 测试

E2E 测试位于 `tests/e2e/` 目录下。

**核心场景要求：**
- **认证流程**: 登录、登出、Token 过期被踢出。
- **项目管理**: 创建项目、编辑项目属性。
- **任务看板**: 拖拽任务改变状态。
- **文档管理**: 创建、富文本编辑、保存。

**最佳实践：**
- 使用 `data-testid` 选择器，而不是依赖 CSS 类名或不稳定的 DOM 结构。
- 确保测试环境的数据隔离（在 `beforeEach` 中重置数据库状态或使用专用的测试用户）。

## 5. 测试运行与 CI 集成

所有的 PR 在合并前必须通过自动化测试：

```bash
# 运行单元测试与集成测试
npm run test

# 检查测试覆盖率
npm run coverage

# 运行 E2E 测试 (本地执行前需确保测试环境后端已启动)
npm run test:e2e
```

**持续集成 (CI)** 会强制拦截覆盖率不达标或测试失败的代码合并请求。
