# ProManage Frontend — Agent Configuration

> This file governs AI agent behavior for the ProManage Frontend project.
> Last updated: 2026-05-13

## Tech Stack

- **Framework**: Vue 3.5 + TypeScript 5.8 + Vite 7
- **UI Library**: Ant Design Vue 4
- **State**: Pinia 3
- **Router**: Vue Router 4
- **Testing**: Vitest 2 + Vue Test Utils + Playwright
- **Build**: Vite + vue-tsc + ESLint + Prettier
- **Charts**: ECharts 5
- **Utilities**: VueUse, Axios, Dayjs, Date-fns

## Code Standards

### TypeScript
- Strict mode (`strict: true`) — non-negotiable
- No `any`. Use `unknown` + type guards for API responses
- No `as` assertions. Find proper types, generics, or discriminated unions
- Use branded types (`declare const __brand: unique symbol`) for Entity IDs
- Use `satisfies` for config objects to preserve literal inference
- Use `ComponentProps<typeof X>` to extract props from Ant Design Vue components

### Vue Components
- Use `<script setup>` + `defineProps<Props>()` with interface
- Use `defineEmits<Emits>()` for typed emits
- Props interface must have JSDoc for each prop
- Extract complex logic to composables
- No Props Drilling beyond 2 levels — use provide/inject or store

### Composables
- Name: `useXxx.ts`
- Return object with named properties (not array unless stable order)
- Document reactive vs readonly returns

### Stores (Pinia)
- One domain = one store module in `src/stores/modules/`
- Actions for async operations, getters for computed state
- No UI concerns in stores (no modals, no toasts)

### API Layer
- All API calls through `src/api/` modules
- Use DTO types for request/response
- Handle errors at seam, not scattered in components
- Use branded types for IDs in DTOs

## Testing Requirements

### Unit Tests (Vitest)
- Composables: test through returned interface
- Stores: test actions and getters
- Utils: test pure functions

### Component Tests (Vue Test Utils + Vitest)
- Test behavior, not implementation
- Use `mount()` not `shallowMount()` (test real integration)
- Assert on rendered output and emitted events

### E2E Tests (Playwright)
- One spec per user flow
- Use page object pattern in `e2e/pages/`
- Test critical paths: auth, CRUD, navigation

### Quality Gates
```bash
npm run type-check   # vue-tsc --noEmit
npm run lint         # ESLint
npm run test:run     # Vitest
```

## Agent Skills

### Issue Tracker
- GitHub Issues in this repo
- See `docs/agents/issue-tracker.md`

### Domain Docs
- Single-context: `CONTEXT.md` at repo root + `docs/adr/`
- See `docs/agents/domain.md`

### Available Skills

Trigger these skills by referencing them in conversation:

- **`/diagnose`** — Disciplined 6-phase debugging for hard bugs
- **`/prototype`** — Throwaway prototype for logic or UI questions
- **`/tdd`** — Vertical-slice red-green-refactor development
- **`/improve-architecture`** — Find deep module opportunities
- **`/grill-with-docs`** — Stress-test plan against domain model, update CONTEXT.md

### Workflow Integration

```
New Feature:
  /grill-with-docs → align on domain language
  /prototype       → validate state model or UI direction
  /tdd             → vertical slice development
  /diagnose        → if bugs encountered
  /improve-architecture → if code smells emerge

Refactoring:
  /improve-architecture → identify candidates
  /grill-with-docs      → align on changes
  /tdd                  → ensure behavior preserved

Bug Fix:
  /diagnose → strict 6-phase process
  /tdd      → regression test first
```

## Review Gates

Before any PR:
- [ ] `npm run type-check` passes
- [ ] `npm run lint` passes
- [ ] `npm run test:run` passes
- [ ] No `console.log` left in production code
- [ ] No `.env` files modified
- [ ] New terms added to `CONTEXT.md` if introduced

## Communication Style

- Use domain vocabulary from `CONTEXT.md` exactly
- When suggesting names: prefer `CONTEXT.md` terms
- When encountering conflicts: code wins, update `CONTEXT.md`
- For complex decisions: offer to record ADR
