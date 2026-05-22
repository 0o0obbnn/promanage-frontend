# 2026-05-21 系统管理台与协作收件箱实施计划（Frontend）

- 计划编号：PLAN-FE-SYS-INBOX-20260521
- 状态：done
- 对应 PRD 切片：`docs/01-requirements/PRD-系统管理台与协作收件箱.md`
- 对应页面清单：`docs/01-requirements/页面清单-系统管理台与协作收件箱.md`
- 对应 API 清单：`docs/04-api/API清单-系统管理台与协作收件箱.md`

## 1. 背景

当前项目已具备项目、任务、文档、测试、变更、通知等基础能力，但缺失“系统治理闭环”和“协作处理闭环”。本计划用于将系统管理台与协作收件箱从文档设计推进至可开发落地。

## 2. 目标

1. 建立系统管理台 MVP：角色权限矩阵 + 审计检索。
2. 建立协作收件箱 MVP：聚合列表 + 快速处理 + 上下文跳转。
3. 形成可验证交付：类型检查、单测、最小 E2E 通过。

## 3. 范围

### 3.1 In Scope

1. 路由与页面骨架：`/admin/*`、`/inbox*`。
2. API Client：`system.ts`、`inbox.ts`。
3. Pinia Store：`useSystemStore`、`useInboxStore`。
4. 两条关键链路：
- 管理员更新角色权限并保存。
- 用户在收件箱处理审批并跳转上下文。

### 3.2 Out of Scope

1. 后端权限模型重构。
2. 协作实时推送重构（WebSocket 深化）。
3. 审计可视化高级能力（Diff 图谱、链路图）。

## 4. 里程碑

1. M1（D1-D2）：骨架落地
- 完成路由、页面空壳、API/Store 空实现。

2. M2（D3-D5）：MVP 功能闭环
- 完成角色权限编辑保存。
- 完成收件箱聚合、处理、跳转。

3. M3（D6-D7）：质量与验收
- 单测、路由守卫测试、最小 E2E。
- 文档回填与发布说明。

## 5. 实施阶段

### 阶段 A：工程接入

1. 新增路由节点与权限 meta。
2. 新增 API 模块（统一 `/api/v1`）。
3. 新增 Store 模块（Result 返回）。

### 阶段 B：系统管理台 MVP

1. `/admin/roles`：角色列表 + 权限矩阵编辑。
2. `/admin/audit`：审计检索 + 详情抽屉。

### 阶段 C：协作收件箱 MVP

1. `/inbox`：聚合列表 + 筛选 + 批量动作。
2. `/inbox/approvals`：审批队列 + 高风险二次确认。

### 阶段 D：测试与验收

1. 单测：Store 与关键 Composable。
2. 路由守卫测试：权限不足跳转 403。
3. E2E：
- Admin 角色进入 `/admin/roles` 并提交权限变更。
- 普通用户在 `/inbox` 完成一条审批处理。

## 6. 依赖与前置条件

1. 后端提供或对齐 API 清单中的核心接口。
2. RBAC 权限码与前端路由 meta 一致。
3. 测试账号具备 ADMIN 与普通用户双角色样本。

## 7. 风险与缓解

1. 风险：后端接口未完全就绪。
- 缓解：先以 MSW/Mock Server 封装契约，接口就绪后切换。

2. 风险：权限码不一致导致页面误拦截。
- 缓解：建立权限映射表并增加守卫单测。

3. 风险：收件项来源字段不统一。
- 缓解：前端定义 `InboxItem` 统一适配层。

## 8. 验收标准

1. 功能
- 系统管理台完成角色权限编辑与保存反馈。
- 协作收件箱完成聚合、批量处理、上下文跳转。

2. 质量
- `npm run type-check` 通过。
- `npm run lint` 通过。
- `npm run test:run` 通过。

3. 安全
- 无 `system:*` 权限访问 `/admin/*` 必须跳转 403。
- 高风险审批动作必须二次确认。

## 9. 交付物

1. 代码：路由、页面、API、Store、测试。
2. 文档：计划执行记录、任务状态、验收清单更新。
3. 报告：实现说明与风险留存。

## 10. 执行结果（2026-05-22）

1. 已完成范围（对应任务 T1-T11）
- 路由与权限守卫：`/admin/*`、`/inbox*` 路由接入并校验 403。
- API 模块：`src/api/modules/system.ts`、`src/api/modules/inbox.ts`。
- Store 模块：`src/stores/modules/system.ts`、`src/stores/modules/inbox.ts`。
- 页面 MVP：
  - `src/views/admin/Roles.vue`
  - `src/views/admin/Audit.vue`
  - `src/views/inbox/index.vue`
  - `src/views/inbox/Approvals.vue`
- 测试：
  - Store 与守卫单测通过（system/inbox/router guards）。
  - 新增最小 E2E：`e2e/admin-inbox.spec.ts`，覆盖 admin 权限流 + inbox 审批处理流。

2. 验证记录
- `npm run type-check`：通过
- `npm run test:run -- src/stores/modules/__tests__/inbox.test.ts src/stores/modules/__tests__/system.test.ts src/router/__tests__/guards.test.ts`：通过
- `npx playwright test e2e/admin-inbox.spec.ts --project=chromium --reporter=list`：通过（2/2）

3. 收尾状态
- T12 文档回填已完成，本计划对应任务集（T1-T12）全部完成。
