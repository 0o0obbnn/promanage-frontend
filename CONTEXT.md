# ProManage Frontend — Domain Glossary

> Shared language for the project. Maintained by `/grill-with-docs` sessions.
> When a term conflicts with code, code wins — update this file.

## Core Domain Terms

| Term | Definition | Aliases (FORBIDDEN in new code) |
|------|-----------|--------------------------------|
| **View** | Vue page component mapped to a route | page, screen, page-component |
| **Component** | Reusable Vue SFC with typed props | widget, element, UI-piece |
| **Module** | Cohesive unit with interface + implementation | service, util, helper |
| **Store** | Pinia state slice with actions/getters | state, context, model |
| **Composable** | Vue 3 composition function (useXxx) | hook, mixin, helper-fn |
| **API Client** | Axios instance + request/response interceptors | http, fetch, ajax |
| **Entity** | Domain object with branded ID type | object, record, item |
| **Seam** | Interface boundary where behavior can vary | boundary, layer, interface-point |
| **Route** | Vue Router route record | path, url, link |
| **Guard** | Navigation/route guard | middleware, interceptor |

## UI Component Classification

| Term | Definition | Example |
|------|-----------|---------|
| **Base Component** | Generic, unstyled, primitive (from Ant Design Vue) | AButton, AInput |
| **UI Component** | Styled wrapper around base, project-specific | UiDataTable, UiFilterPanel |
| **Business Component** | Domain-specific, knows business rules | ProjectCard, TaskGantt |
| **Layout Component** | Structural, no business logic | AppLayout, SidebarLayout |
| **Chart Component** | ECharts wrapper with config | BurndownChart, VelocityChart |

## State Management Terms

| Term | Definition |
|------|-----------|
| **Store Module** | Pinia store in `src/stores/modules/` |
| **Action** | Async operation that mutates state |
| **Getter** | Computed derivation from store state |
| **Hydration** | Restoring store state from persistence (localStorage) |

## API & Data Terms

| Term | Definition |
|------|-----------|
| **Endpoint** | Backend API path + method combination |
| **DTO** | Data Transfer Object — API request/response shape |
| **Branded ID** | Nominal typing for entity IDs (e.g., `ProjectId`, `UserId`) |
| **Mock** | Vite plugin mock or MockJS data for dev |

## Testing Terms

| Term | Definition |
|------|-----------|
| **Unit Test** | Vitest test for pure functions, composables, stores |
| **Component Test** | Vitest + Vue Test Utils for Vue SFC |
| **E2E Test** | Playwright test for user flows |
| **Seam Test** | Test through public interface, not implementation |

## Naming Conventions

| Pattern | Usage | Example |
|---------|-------|---------|
| `PascalCase.vue` | Vue SFC components | `ProjectCard.vue` |
| `camelCase.ts` | Composables, utils, stores | `useProjectStore.ts` |
| `kebab-case.ts` | Config, constants | `api-config.ts` |
| `__tests__/` | Co-located test directories | `components/__tests__/` |
| `*.test.ts` | Vitest test files | `useProjectStore.test.ts` |
| `*.spec.ts` | Playwright E2E specs | `login.spec.ts` |

## TypeScript Patterns

- Use `defineProps<Props>()` with interface (not type alias) for component props
- Use `ComponentProps<typeof X>` to extract props from Ant Design Vue components
- Use discriminated unions for conditional props, not optional chaining
- Use branded types (`declare const __brand: unique symbol`) for Entity IDs
- Use `satisfies` for config objects to preserve literal inference
- Avoid `any`. Use `unknown` + type guards for API responses
- Avoid `as` assertions. Find proper types, generics, or discriminated unions

## Architecture Patterns

| Pattern | Definition | Location |
|---------|-----------|----------|
| **Result<T, E>** | Discriminated union for decoupling store actions from UI notifications. Store actions return `Result<T, string>` instead of throwing or calling toast. | `src/types/result.ts` |
| **useCrudStore** | Generic composable extracting repeated list/pagination/query logic from Pinia stores. Reduces store boilerplate by ~40%. | `src/composables/useCrudStore.ts` |
| **useDocumentView** | View controller composable extracted from SFC script. Consolidates UI state, computed tree data, and event handlers. | `src/composables/useDocumentView.ts` |

### Store Action Contract

```typescript
// ✅ Correct — store returns Result, view handles UI
const result = await projectStore.createNewProject(data)
if (result.success) {
  message.success('创建成功')
} else {
  message.error(result.error)
}

// ❌ Wrong — store calls notification directly
// showSuccess('创建成功')  // inside store action
```
