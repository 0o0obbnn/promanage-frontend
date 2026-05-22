# 2026-05-21 系统管理台与协作收件箱任务分解

- 任务集编号：TASKSET-FE-SYS-INBOX-20260521
- 对应计划：`docs/plans/2026-05-21-system-admin-inbox-implementation-plan.md`
- 状态约定：`todo / in_progress / blocked / done`

## 1. 执行规则

1. 单任务周期控制在 1-2 天。
2. 每个任务必须具备输入、输出、验收。
3. 每个任务必须可追溯至 PRD/API 条目。

## 2. 任务清单

| ID | 任务 | 输入 | 输出 | 验收标准 | 预计 | 状态 |
|---|---|---|---|---|---|---|
| T1 | 新增 admin/inbox 路由骨架与权限 meta | 页面清单、权限清单 | `/admin/*`、`/inbox*` 路由可达 | 无权限跳转 403，路由可访问 | 0.5d | done |
| T2 | 新增 `src/api/modules/system.ts` | API 清单（系统管理台） | system API Client | 路径统一 `/api/v1`，类型通过 | 0.5d | done |
| T3 | 新增 `src/api/modules/inbox.ts` | API 清单（收件箱） | inbox API Client | 请求/响应类型齐全 | 0.5d | done |
| T4 | 新增 `useSystemStore` | T2 输出 | system store | Result 契约一致，单测通过 | 1d | done |
| T5 | 新增 `useInboxStore` | T3 输出 | inbox store | 筛选、批量动作状态完整 | 1d | done |
| T6 | 实现 `/admin/roles` 页面 MVP | T2、T4 | 角色权限矩阵页 | 可加载、编辑、保存、反馈 | 1d | done |
| T7 | 实现 `/admin/audit` 页面 MVP | T2、T4 | 审计检索页 | 可检索、可查看详情抽屉 | 1d | done |
| T8 | 实现 `/inbox` 页面 MVP | T3、T5 | 收件箱聚合页 | 可筛选、批量处理、跳转 | 1d | done |
| T9 | 实现 `/inbox/approvals` 页面 MVP | T3、T5 | 审批处理页 | 高风险动作二次确认 | 0.5d | done |
| T10 | 单测与守卫测试补齐 | T1-T9 | 测试用例 | store 与 guard 关键用例通过 | 1d | done |
| T11 | 最小 E2E 链路 | T1-T10 | 2 条 E2E | admin 权限流 + inbox 处理流通过 | 1d | done |
| T12 | 文档回填与验收清单更新 | T1-T11 | docs 更新 | PRD/计划/任务/验收状态一致 | 0.5d | done |

## 3. 任务依赖

1. T1 是前置。
2. T2/T3 完成后可并行推进 T4/T5。
3. T6/T7 依赖 T2/T4。
4. T8/T9 依赖 T3/T5。
5. T10 依赖 T1-T9。
6. T11 依赖 T10。
7. T12 最后执行。

## 4. 建议并行策略

1. 轨道 A：T2 -> T4 -> T6/T7。
2. 轨道 B：T3 -> T5 -> T8/T9。
3. 汇合：T10 -> T11 -> T12。

## 5. DoD（完成定义）

1. 代码已合并本地分支并可运行。
2. 三项质量门禁通过：type-check、lint、test:run。
3. 两条 E2E 关键链路通过。
4. 文档状态更新为 done，并可追溯到 PRD/API 条目。
