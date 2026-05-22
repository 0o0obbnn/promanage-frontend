# ProManage 文档单一事实源（SoT）规则

- 生效日期：2026-05-21
- 适用范围：`promanage-frontend/docs` 与 `promanage-backend/docs` 的跨仓文档协作

## 1. 目标

避免“同一主题多份主文档并行”导致的偏差、冲突和过期信息，明确每类文档的权威来源。

## 2. 权威来源矩阵

| 生命周期层 | 权威仓库 | 权威路径 | frontend 侧定位 |
|---|---|---|---|
| 00-product | backend | `promanage-backend/docs/00-product/` | 引用/摘录，不单独定义产品事实 |
| 01-requirements | backend | `promanage-backend/docs/01-requirements/` | 细化到前端可开发切片 |
| 02-architecture | frontend + backend | 双方各自维护边界 | frontend 维护前端实现架构，backend 维护服务端架构 |
| 03-database | backend | `promanage-backend/docs/03-database/` | 前端只保留映射说明，不作为数据库事实源 |
| 04-api | backend | `promanage-backend/docs/04-api/` | 前端维护集成清单/调用规范，不维护权威 OpenAPI |
| 05-design | frontend | `promanage-frontend/docs/design/` + `docs/05-design/` | 前端主责 |
| 06-test | frontend + backend | 各自维护测试策略 | 前端主责 UI/交互/E2E，后端主责服务契约/集成 |
| 07-rules | frontend + backend | 各自仓库规则文件 | 分仓治理 |

## 3. 冲突处理规则

1. 当 frontend 文档与 backend 权威文档冲突时，以 backend 文档为准。
2. frontend 中的 00/01/03/04 文档必须标记“非权威镜像/执行切片”。
3. frontend 文档新增需求条目时，必须可追溯到 backend PRD 条目或 issue。
4. 若 frontend 发现 backend 权威文档缺失或过期，先提变更建议，再临时在 frontend 标注“待后端回填”。

## 4. 维护动作

1. 每次大版本迭代前，执行一次 SoT 对齐检查（路径、日期、版本号、关键术语）。
2. frontend 的 API 文档只维护：接口使用说明、调用示例、权限映射、错误处理策略。
3. frontend 的产品/需求镜像文档应在开头声明“权威来源路径 + 同步日期”。

## 5. 本次收敛结果（2026-05-21）

1. 已在 `docs/README.md` 中补充 SoT 引导与非权威目录说明。
2. 保留 frontend 侧 00/01/03/04 目录作为执行切片，不再作为产品/需求/数据库/API 的最终事实源。
3. 后续新增“系统管理台/协作收件箱”文档将使用“可开发级切片”模式，并回指 backend PRD/需求源。
