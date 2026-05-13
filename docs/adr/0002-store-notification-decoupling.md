# ADR 0002: Store Notification Decoupling

## Status

Accepted

## Context

Pinia stores across the codebase were tightly coupled to UI notification services (`notification.success()`, `showError()`, etc.). This created several problems:

1. **Shallow module leakage** — Stores are state-management modules; calling toast notifications bleeds UI concerns into the state layer, violating the deep-module principle.
2. **Test friction** — Every store test had to mock the notification service, adding boilerplate and making tests brittle.
3. **Inconsistent error handling** — Some actions threw, some returned raw values, some called toast and then threw. Callers had no uniform way to know if an action succeeded.
4. **Reusability loss** — A store action used in a background job or CLI context would forcefully show UI toasts.

## Decision

**Store actions must NOT call notification services directly.**

Instead, actions return a `Result<T, E>` discriminated union:

```typescript
type Result<T, E = string> =
  | { success: true; data: T }
  | { success: false; error: E }
```

Views and components are responsible for presenting success / error UI based on the `Result` they receive.

## Consequences

### Positive

- Stores become pure state-management modules with simple, predictable interfaces.
- Unit tests no longer need notification mocks; they assert `Result` shapes.
- Error handling is explicit and uniform across all stores.
- Store actions can be reused in non-UI contexts (web workers, scripts, SSR) without side effects.

### Negative

- Views must add a small amount of boilerplate to check `result.success` and show messages.
- Existing views using `try/catch` around store calls need migration to `Result` inspection.

## Migration Strategy

1. Introduce `Result<T, E>` type and `ok()` / `err()` helpers in `src/types/result.ts`.
2. Remove `notification` imports from stores.
3. Wrap every store action in `try/catch` and return `ok(data)` or `err('message')`.
4. Update views to check `result.success` and call `message.success()` / `message.error()`.
5. For list/pagination/query boilerplate, extract `useCrudStore<T, Q>` composable.

## Related

- `src/types/result.ts`
- `src/composables/useCrudStore.ts`
- `src/composables/useDocumentView.ts`
- Project store refactor (Phase 1-3)
- Task / Document / Test store refactor (Phase 4-6)
