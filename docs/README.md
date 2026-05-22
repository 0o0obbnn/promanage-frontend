# ProManage Frontend Docs

This directory contains frontend-specific ProManage development documents. It now follows the same lifecycle granularity used by the backend docs, while keeping the existing frontend file layout intact.

See [DOCUMENT_SOURCE_OF_TRUTH.md](./DOCUMENT_SOURCE_OF_TRUTH.md) for canonical ownership and conflict-handling rules.

See [DOCUMENTATION_GRANULARITY_ALIGNMENT.md](./DOCUMENTATION_GRANULARITY_ALIGNMENT.md) for the shared frontend/backend alignment matrix.

## Documentation Structure

### 00 Product

Product intent is shared with the backend repository and should not be forked here.

| Source | Description |
|---|---|
| `../../promanage-backend/docs/00-product/` | Product vision, users, metrics, and competitive context |
| [00-product/](./00-product/) | Frontend execution snapshot (non-canonical, must trace back to backend source) |

### 01 Requirements

Frontend requirement refinements must trace back to shared PRD pages, roles, workflows, or acceptance criteria.

| Document | Description |
|---|---|
| `../../promanage-backend/docs/01-requirements/` | Shared PRD, page list, roles, workflows, and acceptance criteria |
| [01-requirements/](./01-requirements/) | Frontend implementation-ready requirement slice (non-canonical source mirror) |
| [01-requirements/PRD-系统管理台与协作收件箱.md](./01-requirements/PRD-系统管理台与协作收件箱.md) | Development-ready slice for system admin + collaboration inbox |
| [design/](./design/) | UI-facing requirement refinements and page-level interaction design |
| [notes/](./notes/) | Focused integration notes for documents, RBAC, and joint debugging |

### 02 Architecture

| Document | Description |
|---|---|
| [design/ProManage_Technical_Design_Complete.md](./design/ProManage_Technical_Design_Complete.md) | Frontend technical design and implementation architecture |
| [design/vue-implementation-guide.md](./design/vue-implementation-guide.md) | Vue implementation conventions |
| [adr/](./adr/) | Frontend architecture decision records |
| [agents/domain.md](./agents/domain.md) | Domain context used by frontend agents |

### 03 Database

The frontend does not own database source-of-truth documents. Persisted concepts should be consumed through API contracts, DTO types, and state-management docs.

| Source | Description |
|---|---|
| `../../promanage-backend/docs/03-database/` | Shared database design and migration references |
| [03-database/](./03-database/) | Frontend data-model notes (non-canonical, for FE mapping only) |

### 04 API

| Document | Description |
|---|---|
| `../../promanage-backend/docs/04-api/` | Backend-owned OpenAPI, error code, and permission contract |
| [04-api/](./04-api/) | Frontend integration checklist and draft mirrors (non-canonical) |
| [04-api/API清单-系统管理台与协作收件箱.md](./04-api/API清单-系统管理台与协作收件箱.md) | Frontend API checklist for system admin + collaboration inbox |
| [guides/API_INTEGRATION_GUIDE.md](./guides/API_INTEGRATION_GUIDE.md) | Frontend API consumption, request handling, and integration rules |
| [guides/STATE_MANAGEMENT.md](./guides/STATE_MANAGEMENT.md) | Frontend state model and API data flow |

### 05 Design

| Document | Description |
|---|---|
| [design/](./design/) | UI/UX design specs, page specs, implementation guides, and component rules |
| [../design-system/promanage/MASTER.md](../design-system/promanage/MASTER.md) | Frontend design-system reference |
| [screenshots/](./screenshots/) | Visual evidence for implemented frontend states |
| [workplat/](./workplat/) | Workbench visual snapshots and prototypes |

### 06 Test

| Document | Description |
|---|---|
| [guides/TESTING_STRATEGY.md](./guides/TESTING_STRATEGY.md) | Frontend testing strategy |
| `../e2e/` | Playwright user-flow tests |
| [reports/](./reports/) | Test, audit, security, performance, and fix evidence |

### 07 Agent and Development Rules

| Document | Description |
|---|---|
| [../AGENTS.md](../AGENTS.md) | Frontend agent and engineering rules |
| [../CONTEXT.md](../CONTEXT.md) | Frontend domain vocabulary and current context |
| [agents/](./agents/) | Agent-facing domain and issue-tracker docs |
| [guides/CONTRIBUTING.md](./guides/CONTRIBUTING.md) | Frontend development and contribution guide |

## Operational Documents

| Directory | Description |
|---|---|
| [guides/](./guides/) | Setup, deployment, split notes, feature usage, API, state, and testing guides |
| [plans/](./plans/) | Forward-looking frontend implementation plans |
| [reports/](./reports/) | Audit, security, performance, and fix summary reports |
| [tasks/](./tasks/) | Historical implementation notes grouped by task range |
| [superpowers/](./superpowers/) | Superpowers planning and execution artifacts |

## Maintenance Rules

1. Keep product, PRD, database, and API contract source-of-truth documents in the backend docs unless a frontend-specific decision is required.
2. Put durable frontend decisions in `docs/adr/`, design docs, API integration docs, or testing docs; keep reports and task files as historical evidence.
3. When adding a plan or report, include the lifecycle layer it affects and link to the source requirement, API contract, design spec, or test strategy.
