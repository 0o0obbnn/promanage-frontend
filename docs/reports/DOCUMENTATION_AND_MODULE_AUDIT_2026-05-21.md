# ProManage Frontend 全面评估报告（功能模块 + 文档体系）

- 审查日期：2026-05-21
- 审查范围：`src/`、`e2e/`、`docs/`
- 审查方式：代码事实核对（路由/View/Store/API/Test）+ 文档与代码一致性比对

## 1. 结论摘要

1. 当前项目已具备 AI 智能项目管理系统的基础业务骨架：认证、项目、任务、文档、测试、变更、通知、搜索、订阅动态、工作台。
2. 你问的“系统管理”“协作”模块：需要补齐，而且是高优先级。现有仅部分能力（如通知规则、项目成员角色、路由守卫），但未形成“系统治理闭环”“协作闭环”。
3. 已开发模块里，业务模块总体设计方向合理，但存在三类关键缺口：
   - 治理能力不足（系统管理台/审计中心缺失）
   - Agent 生产化不足（以前端模拟为主，缺少真实编排接口与任务中心）
   - 契约一致性不足（API 前缀混用、文档分层冲突）
4. 文档层面已出现“新体系 vs 旧体系”并行，存在来源权威冲突，需要明确单一事实源（SoT）。

## 2. 当前已开发模块盘点（基于代码事实）

### 2.1 已落地模块

- 认证模块：登录/注册/找回密码路由已具备（`src/router/index.ts:13`、`src/router/index.ts:22`、`src/router/index.ts:31`），API 已有（`src/api/modules/auth.ts:23`）。
- 工作台模块：`/dashboard` 已实现多角色工作台（`src/router/index.ts:47`，`src/views/dashboard/index.vue:40`）。
- 项目模块：列表/详情路由与 API 完整（`src/router/index.ts:57`、`src/router/index.ts:68`、`src/api/modules/project.ts:21`）。
- 任务模块：路由与 API 完整（`src/router/index.ts:119`、`src/api/modules/task.ts:26`）。
- 文档模块：列表/详情/编辑/版本对比齐备（`src/router/index.ts:78`、`src/router/index.ts:99`、`src/router/index.ts:109`；API 支持版本 diff `src/api/modules/document.ts:208`）。
- 变更模块：路由 + 列表/审批/实施/完成/影响分析 API 已有（`src/router/index.ts:130`、`src/api/modules/change.ts:48`、`src/api/modules/change.ts:69`）。
- 测试模块：测试管理与缺陷页面路由存在（`src/router/index.ts:141`、`src/router/index.ts:152`），API 齐全（`src/api/modules/test.ts:23`）。
- 通知模块：通知中心与设置页路由、View、API 完整（`src/router/index.ts:192`、`src/router/index.ts:201`、`src/views/notification/index.vue:1`、`src/views/notification/Settings.vue:1`、`src/api/modules/notification.ts:17`）。
- 搜索与订阅：`/search`、`/feed` 已有（`src/router/index.ts:210`、`src/router/index.ts:219`；`src/api/modules/search.ts:78`、`src/api/modules/feed.ts:57`）。
- 权限守卫：路由 meta.permissions + guard 已接入（`src/router/index.ts:64`、`src/router/guards.ts:81`）。

### 2.2 已落地但仍偏“演示态/半闭环”能力

- Agent 能力目前主要在前端 store 中模拟状态机与审批流（`src/stores/modules/agent.ts:24`、`src/stores/modules/agent.ts:187`），缺少独立 Agent API Client 与任务中心页面。
- “系统设置”页当前是个人偏好设置（主题/通知/快捷键），并非系统管理台（`src/views/settings/index.vue:8`、`src/views/settings/index.vue:27`）。

## 3. 已开发模块设计合理性评估

### 3.1 设计合理（建议保留并迭代）

- 业务分层较清晰：`views` + `stores/modules` + `api/modules` 模式稳定，便于扩展。
- 通知与变更模块的交互与状态设计较完整，含规则、审批动作、状态迁移。
- 路由权限守卫机制已形成基础治理能力（页面级控制）。

### 3.2 需要重点修正的问题

1. API 契约前缀不一致（中高风险）
- 架构验收要求“禁止混用裸路径与 `/api/v1`”（`docs/02-architecture/验收标准.md:3`）。
- 代码中确有混用：例如 `src/api/modules/task.ts:91` (`/sprints`)、`src/api/modules/document.ts:57` (`/documents/upload`)、`src/api/modules/test.ts:38` (`/test/cases`)。
- 影响：环境切换、网关路由、mock 与联调一致性、错误追踪成本。

2. 系统治理能力缺失（高风险）
- PRD/需求明确要求“系统管理台（组织/角色/权限/审计）”（`docs/01-requirements/PRD-智能项目管理系统.md:15`，`docs/01-requirements/页面清单.md:19`）。
- 当前无对应独立路由与页面模块，仅有偏好设置页（`src/router/index.ts:173`，`src/views/settings/index.vue:3`）。

3. Agent 生产闭环未完成（高风险）
- 需求要求 Agent 执行编排中心 + HITL 审批审计（`docs/01-requirements/PRD-智能项目管理系统.md:13`、`docs/01-requirements/PRD-智能项目管理系统.md:14`）。
- 当前以前端模拟为主，缺少后端任务编排 API 与审计回放中心。

4. 测试策略与实际覆盖不一致（中风险）
- 测试策略要求 P0 E2E 覆盖登录/项目/任务/文档/变更/Agent（`docs/06-test/测试策略.md:8`）。
- 当前 E2E 仅 `auth/basic/notification` 三个文件（`e2e/auth.spec.ts:1`、`e2e/basic.spec.ts:1`、`e2e/notification.spec.ts:1`）。

## 4. 是否需要新增“系统管理”“协作”模块

结论：需要，且建议列为 P0-P1。

### 4.1 系统管理模块（必须补齐，P0）

依据：
- 明确写入需求与验收（`docs/01-requirements/PRD-智能项目管理系统.md:15`、`docs/01-requirements/验收标准.md:5`）。
- 当前仅有权限守卫和部分角色逻辑，缺少可配置管理台。

建议子模块：
- 组织与成员管理
- 角色与权限矩阵配置
- 策略中心（审批策略、风险等级）
- 审计日志检索与回放

### 4.2 协作模块（必须补齐，P0-P1）

依据：
- PRD 要求“协作闭环”和“统一工作收件箱”（`docs/01-requirements/PRD-智能项目管理系统.md:9`、`docs/01-requirements/PRD-智能项目管理系统.md:24`）。
- 目前有通知中心、订阅动态、评论 API 雏形，但缺统一任务入口和流程联动。

建议子模块：
- 统一收件箱（任务/审批/@提及/变更待办）
- 评论与@提及跨模块聚合
- 协作上下文串联（从通知直达对象并保留上下文）

## 5. 还应新增哪些必要模块（基于当前需求文档）

以下不是“凭空想象”，均来自现有需求文档条目：

1. 审批与审计中心（P0）
- 来源：`docs/01-requirements/页面清单.md:18`、`docs/01-requirements/PRD-智能项目管理系统.md:14`
- 价值：把变更审批、Agent 审批、高风险操作审计统一。

2. Agent 执行编排中心（P0）
- 来源：`docs/01-requirements/页面清单.md:17`、`docs/01-requirements/PRD-智能项目管理系统.md:13`
- 价值：将当前模拟态升级为任务化、可追踪、可回放执行。

3. 风险与依赖台账（P1）
- 来源：`docs/01-requirements/页面清单.md:20`
- 价值：补齐跨团队阻塞与风险治理视角。

4. 里程碑与发布中心（P1）
- 来源：`docs/01-requirements/页面清单.md:21`
- 价值：打通需求-开发-测试-变更-发布闭环的最后一公里。

## 6. 文档体系评估（是否“全面深入分析”）

本次已做代码与文档双向核对，但发现文档治理存在结构性问题：

1. SoT（单一事实源）冲突
- `docs/README.md` 明确 00/01/03/04 的权威来源应在 backend（`docs/README.md:11`、`docs/README.md:23`、`docs/README.md:42`、`docs/README.md:48`）。
- 当前 frontend 新增了本地 `docs/00-product`、`docs/01-requirements`、`docs/03-database`、`docs/04-api`，与 SoT 规则冲突。

2. 新旧文档并行且边界不清
- 目前同时存在 `docs/design`、`docs/plans`、`docs/reports`、`docs/superpowers` 与新 00-07 分层，未定义主从关系。

3. 前端 openapi 与 README 指向不一致
- README 指向 backend OpenAPI 为契约源（`README.md:50`）。
- frontend 本地 `docs/04-api/openapi.yaml` 当前是“接口草案”（`docs/04-api/openapi.yaml:5`），应标记为镜像/草案或移除，避免误用。

## 7. 优先级整改建议（落地版）

### P0（本周）

1. 锁定文档 SoT：
- frontend 的 00/01/03/04 改为“索引+链接后端权威文档”，避免双份维护。

2. 启动系统管理台 MVP：
- 至少包含 角色列表、权限矩阵、审计检索 三页。

3. 启动审批与审计中心 MVP：
- 汇总变更审批 + Agent 审批 + 审计记录查询。

4. API 前缀统一治理：
- 以 `/api/v1` 为基线完成模块收敛，补回归测试。

### P1（2-4 周）

1. 协作统一收件箱
2. Agent 执行编排中心（真实后端任务化）
3. 风险与依赖台账 + 里程碑发布中心
4. E2E 覆盖扩展到 PRD 核心链路（项目/任务/文档/变更/Agent）

## 8. 最终回答你的三个核心问题

1. 已开发模块设计是否合理？
- 基础业务模块整体合理，但在治理、Agent 生产闭环、契约一致性上仍未达到“可运营级”。

2. 是否需要增加“系统管理”“协作”模块？
- 需要，且必须优先补齐。这两块不是“锦上添花”，而是当前 PRD 已定义但尚未闭环的核心能力。

3. 还有哪些必要模块？
- 审批与审计中心、Agent 执行编排中心、风险与依赖台账、里程碑与发布中心（均来自现有需求文档，非凭空新增）。

