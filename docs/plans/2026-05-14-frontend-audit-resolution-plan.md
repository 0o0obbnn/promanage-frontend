# Frontend Audit Resolution Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Resolve ESLint 9 migration, consolidate WebSocket utilities, implement CSRF/Sentry security hardening, and eliminate build/test warnings.

**Architecture:** Use ESLint Flat Config, merge WebSocket functionality into a single canonical class, and encapsulate monitoring logic in a Vue plugin.

**Tech Stack:** Vue 3.5, TypeScript 5.8, ESLint 9, Vite 7, Ant Design Vue 4, Sentry (placeholder).

---

### Task 1: ESLint 9 Flat Config Migration

**Files:**
- Delete: `.eslintrc.cjs`
- Create: `eslint.config.js`
- Modify: `package.json`

**Step 1: Delete legacy config**
Run: `rm .eslintrc.cjs`

**Step 2: Create new Flat Config**
Create `eslint.config.js` with the following content:
```javascript
import js from '@eslint/js'
import typescriptEslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import configPrettier from 'eslint-config-prettier'

export default typescriptEslint.config(
  js.configs.recommended,
  ...typescriptEslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  configPrettier,
  {
    files: ['**/*.{js,ts,vue,tsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        parser: typescriptEslint.parser,
      },
    },
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off'
    }
  }
)
```

**Step 3: Update package.json scripts**
Modify `"lint"` script in `package.json`:
- From: `"eslint . --ext .vue,.js,.jsx,.ts,.tsx --fix"`
- To: `"eslint . --fix"`

**Step 4: Verify linting**
Run: `npm run lint`
Expected: Passes or shows relevant warnings without crash.

**Step 5: Commit**
Run: `git add . && git commit -m "chore: migrate to eslint 9 flat config"`

---

### Task 2: WebSocket Consolidation

**Files:**
- Modify: `src/utils/websocket-client.ts`
- Delete: `src/utils/websocket.ts`
- Modify: `src/stores/notification.ts` (and other consumers)

**Step 1: Enhance WebSocketClient**
Ensure `WebSocketClient` in `src/utils/websocket-client.ts` has a simple `onMessage` subscription if needed. (Check file first).

**Step 2: Search for all usages of WebSocketManager**
Run: `grep -r "WebSocketManager" src`

**Step 3: Replace usages with WebSocketClient**
Update identified files to import and use `WebSocketClient`.

**Step 4: Delete legacy utility**
Run: `rm src/utils/websocket.ts`

**Step 5: Verify build**
Run: `npm run type-check`
Expected: No errors.

**Step 6: Commit**
Run: `git add . && git commit -m "refactor: consolidate websocket utilities"`

---

### Task 3: Security & Monitoring Hardening

**Files:**
- Modify: `src/api/request.ts`
- Create: `src/plugins/monitor.ts`
- Modify: `src/main.ts`
- Modify: `.env.example`

**Step 1: Configure CSRF in Axios**
Modify `src/api/request.ts`:
```typescript
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN'
})
```

**Step 2: Create Monitor Plugin**
Create `src/plugins/monitor.ts` to wrap Sentry initialization (using placeholder logic).

**Step 3: Integrate Plugin in main.ts**
Update `src/main.ts` to use the new plugin and cleanup the inline error handler.

**Step 4: Add DSN to environment example**
Add `VITE_SENTRY_DSN=` to `.env.example`.

**Step 5: Commit**
Run: `git add . && git commit -m "feat: add CSRF protection and error monitoring plugin"`

---

### Task 4: Build & Test Cleanup

**Files:**
- Modify: `vite.config.ts`
- Modify: `vitest.setup.ts` (or equivalent)

**Step 1: Fix Sass warnings**
Update `vite.config.ts` css preprocessor options.
```typescript
css: {
  preprocessorOptions: {
    scss: {
      api: 'modern-compiler'
    }
  }
}
```

**Step 2: Fix Vitest component resolution**
Ensure `AntDesignVue` is correctly mocked or provided in test setups.

**Step 3: Run full verification suite**
Run: `npm run type-check && npm run lint && npm run test:run`
Expected: ALL PASS with zero warnings.

**Step 4: Commit**
Run: `git add . && git commit -m "chore: cleanup build and test warnings"`
