# ProManage Frontend

> Vue 3 + TypeScript + Vite 单页应用，作为 [promanage-backend](../promanage-backend) 的官方 Web 客户端。

## 技术栈
- Vue 3.5 / TypeScript 5.8 / Vite 7
- Ant Design Vue 4 · Pinia 3 · Vue Router 4
- Vue I18n 10 · ECharts 5 · TinyMCE / md-editor-v3
- Vitest 2 · Vue Test Utils · Playwright 1.55

## 快速开始

```bash
npm install
npm run dev          # 启动开发服务器（默认 http://localhost:5173）
npm run test:run     # 单元测试
npm run type-check   # vue-tsc 严格类型检查
npm run lint         # ESLint --fix
npm run build        # 生产构建
```

## 目录结构

```
src/
├── api/modules/     # API Client（按后端 controller 分模块）
├── stores/modules/  # Pinia 状态（一个领域一个 store）
├── views/           # 路由级页面（按业务域分目录）
├── components/      # 可复用 Vue 组件
├── composables/     # useXxx 视图控制器与逻辑复用
├── services/        # 跨域服务（i18n / telemetry / mock 等）
├── layouts/         # 布局组件
├── locales/         # i18n 文案
├── router/          # 路由与守卫
└── tests/           # 单元/集成测试
```

## 文档入口
- 域语言术语表：[`CONTEXT.md`](./CONTEXT.md)
- Agent 行为约定：[`AGENTS.md`](./AGENTS.md)
- 开发计划：[`docs/superpowers/plans/`](./docs/superpowers/plans/)
- 架构决策：[`docs/adr/`](./docs/adr/)

## 开发准则（摘要，详见 AGENTS.md）
- 严格 TS（no `any`、no `as`、Branded ID）
- Store action 返回 `Result<T, E>`，UI 通知交给 View 层
- 复杂逻辑提到 composable，组件保持声明式
- 测试金字塔：单元 70% / 组件 20% / E2E 10%

## 与后端的契约
后端项目位于 `../promanage-backend`，请求基址通过 `VITE_API_BASE_URL` 环境变量配置。OpenAPI 规范见 `../promanage-backend/docs/04-api/openapi.yaml`。