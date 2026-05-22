# API清单-系统管理台与协作收件箱（Frontend 集成版）

- 文档类型：前端接口集成清单（非权威 OpenAPI）
- 权威契约来源：`../../promanage-backend/docs/04-api/openapi.yaml`
- 日期：2026-05-21

## 1. 约束

1. 路径统一使用 `/api/v1` 前缀。
2. 写接口必须声明权限码。
3. 高风险动作必须支持二次确认字段（例如 `confirmToken` 或 `approvalId`）。

## 2. 系统管理台 API

| 能力 | Method | Path | 权限 | 前端用途 |
|---|---|---|---|---|
| 组织成员列表 | GET | `/api/v1/admin/organizations/{orgId}/members` | `org:view` | 成员页列表/筛选 |
| 更新成员状态 | PATCH | `/api/v1/admin/organizations/{orgId}/members/{userId}/status` | `org:update` | 启停账号 |
| 角色列表 | GET | `/api/v1/admin/roles` | `role:view` | 角色页左侧列表 |
| 角色权限详情 | GET | `/api/v1/admin/roles/{roleId}/permissions` | `role:view` | 权限矩阵加载 |
| 更新角色权限 | PUT | `/api/v1/admin/roles/{roleId}/permissions` | `role:assign_permission` | 保存矩阵 |
| 策略列表 | GET | `/api/v1/admin/policies` | `policy:view` | 策略中心列表 |
| 创建策略 | POST | `/api/v1/admin/policies` | `policy:create` | 新建策略 |
| 更新策略 | PUT | `/api/v1/admin/policies/{policyId}` | `policy:update` | 编辑策略 |
| 启停策略 | PATCH | `/api/v1/admin/policies/{policyId}/status` | `policy:update` | 策略启停 |
| 审计日志检索 | GET | `/api/v1/admin/audit-logs` | `audit:view` | 审计列表查询 |
| 审计详情 | GET | `/api/v1/admin/audit-logs/{logId}` | `audit:view` | 审计回放详情 |

## 3. 协作收件箱 API

| 能力 | Method | Path | 权限 | 前端用途 |
|---|---|---|---|---|
| 收件项列表 | GET | `/api/v1/inbox/items` | `inbox:view` | 收件箱列表 |
| 收件项详情 | GET | `/api/v1/inbox/items/{itemId}` | `inbox:view` | 抽屉详情 |
| 批量标记已读 | POST | `/api/v1/inbox/items/read` | `inbox:update` | 批量处理 |
| 批量认领 | POST | `/api/v1/inbox/items/claim` | `inbox:update` | 批量处理 |
| 批量归档 | POST | `/api/v1/inbox/items/archive` | `inbox:update` | 批量处理 |
| 审批队列 | GET | `/api/v1/inbox/approvals` | `approval:view` | 审批列表 |
| 审批通过 | POST | `/api/v1/inbox/approvals/{approvalId}/approve` | `approval:approve` | 审批动作 |
| 审批拒绝 | POST | `/api/v1/inbox/approvals/{approvalId}/reject` | `approval:approve` | 审批动作 |
| 审批转交 | POST | `/api/v1/inbox/approvals/{approvalId}/reassign` | `approval:approve` | 审批转交 |

## 4. 查询参数与响应建议

### 4.1 收件列表查询参数

| 参数 | 类型 | 说明 |
|---|---|---|
| `page` | number | 页码 |
| `pageSize` | number | 每页数量 |
| `type` | string | `TASK/APPROVAL/MENTION/CHANGE/NOTIFICATION` |
| `status` | string | `PENDING/PROCESSING/DONE/ARCHIVED` |
| `priority` | string | `LOW/MEDIUM/HIGH/CRITICAL` |
| `assignee` | string | `me` 或用户 ID |

### 4.2 收件项最小响应字段

1. `id`
2. `type`
3. `title`
4. `status`
5. `priority`
6. `dueAt`
7. `entityType`
8. `entityId`
9. `entityUrl`
10. `traceId`

## 5. 错误码建议（前端需覆盖）

| 错误码 | 场景 | 前端处理 |
|---|---|---|
| `SYS-0401` | 未登录 | 跳转登录 |
| `SYS-0403` | 权限不足 | 跳转 403 |
| `POL-4001` | 策略校验失败 | 表单错误提示 |
| `APP-4091` | 审批状态冲突 | 刷新队列并提示重试 |
| `INB-4041` | 收件项不存在 | 刷新列表并提示 |

## 6. 前端落地清单

1. 新增 `src/api/modules/system.ts`。
2. 新增 `src/api/modules/inbox.ts`。
3. 新增 `src/stores/modules/system.ts`、`src/stores/modules/inbox.ts`。
4. 新增路由与页面后，补充权限守卫测试与最小 E2E。

## 7. 落地状态（2026-05-22）

1. API Client 已落地
- `src/api/modules/system.ts`
- `src/api/modules/inbox.ts`

2. 契约校验状态
- 路由权限守卫：已校验（无权限到 `/admin/*` 跳转 403）
- 审批动作：已校验高风险二次确认字段 `confirmToken`

3. 自动化验证
- Store 单测：`src/stores/modules/__tests__/system.test.ts`、`src/stores/modules/__tests__/inbox.test.ts`
- E2E：`e2e/admin-inbox.spec.ts`
