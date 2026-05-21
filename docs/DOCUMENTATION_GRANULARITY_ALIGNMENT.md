# ProManage Documentation Granularity Alignment

Last updated: 2026-05-17

## Conclusion

The frontend and backend documentation are not fully aligned in granularity yet.

The backend docs already use a lifecycle structure: product, requirements, architecture, database, API, design, test, and agent/development rules. The frontend docs contain enough development material, but the entrypoint is too coarse and the files are grouped by artifact type rather than by lifecycle layer. This makes frontend work harder to compare against backend plans, API contracts, and acceptance criteria.

This document defines the shared granularity model for both repositories without moving existing files.

## Canonical Granularity Model

| Layer | Scope | Backend source | Frontend source | Alignment rule |
|---|---|---|---|---|
| 00 Product | Vision, personas, north-star metrics, competitive context | `promanage-backend/docs/00-product/` | Consumes backend shared docs | Product intent is shared; do not fork product definitions in frontend. |
| 01 Requirements | PRD, roles, permissions, workflows, page list, acceptance criteria | `promanage-backend/docs/01-requirements/` | `docs/design/`, `docs/guides/`, `docs/notes/` for UI-facing refinements | Frontend docs must trace back to PRD pages, roles, workflows, or acceptance criteria. |
| 02 Architecture | System architecture and implementation architecture | `promanage-backend/docs/02-architecture/` | `docs/design/ProManage_Technical_Design_Complete.md`, `docs/design/vue-implementation-guide.md`, `docs/adr/` | Shared architecture lives in backend docs; frontend ADRs capture UI/runtime-specific decisions. |
| 03 Database | Schema, migrations, DB operations | `promanage-backend/docs/03-database/` and `docs/database/` | No local database source of truth | Frontend only references persisted concepts through API and state docs. |
| 04 API | OpenAPI, error codes, permission mapping, integration notes | `promanage-backend/docs/04-api/` and `docs/api/` | `docs/guides/API_INTEGRATION_GUIDE.md` | Backend owns contract; frontend owns consumption patterns, typing, error handling, and integration notes. |
| 05 Design | UI system, prototypes, interaction rules, page specs | `promanage-backend/docs/05-design/` | `docs/design/`, `design-system/promanage/` | Frontend owns detailed UI/UX implementation guidance; backend keeps only shared product-level design references. |
| 06 Test | Strategy, test cases, acceptance checklist | `promanage-backend/docs/06-test/` and `docs/testing/` | `docs/guides/TESTING_STRATEGY.md`, `e2e/`, component/unit test docs in plans/reports | Both repos keep their own executable test guidance; acceptance criteria remain shared. |
| 07 Agent and Development Rules | Agent instructions, development conventions, task indexes | `promanage-backend/docs/07-codex/` | `AGENTS.md`, `CONTEXT.md`, `docs/agents/`, `docs/adr/` | Repo-local instructions override shared conventions for implementation details. |
| Plans | Forward-looking implementation work | `promanage-backend/docs/plans/` | `docs/plans/` | Plans should name affected lifecycle layer and link to source requirements or design. |
| Reports and Reviews | Audits, fix summaries, verification evidence | `promanage-backend/docs/reports/`, `docs/reviews/` | `docs/reports/`, `docs/audit_report.md`, `docs/audit_results.json` | Reports are evidence artifacts; they should not replace current source-of-truth docs. |
| Task Notes | Historical implementation notes | Backend task archives or reports | `docs/tasks/`, `docs/notes/` | Keep task notes as history unless promoted into product, architecture, API, design, or test docs. |

## Practical Rules

1. A new feature starts from shared product or requirement docs, then creates frontend/backend implementation plans under each repo's `docs/plans/`.
2. API changes are documented first in backend OpenAPI/API docs, then reflected in frontend API integration or state-management docs.
3. UI interaction changes are documented in frontend design docs first, with backend docs updated only when the product requirement or shared acceptance criteria changes.
4. Test strategy remains repo-local, but acceptance criteria and role/permission expectations remain shared.
5. Fix reports, audit reports, screenshots, and task notes are historical evidence. Promote durable decisions into ADRs, architecture docs, API docs, or design docs.

## Current Action Taken

- Added this alignment matrix so both repositories can evaluate docs at the same lifecycle granularity.
- Expanded the frontend `docs/README.md` to expose the same lifecycle layers that the backend docs already use.
