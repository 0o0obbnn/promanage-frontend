# 2026-05-14 Frontend Audit Resolution Design

## Background
The ProManage frontend project currently has several technical debts and security gaps:
1. ESLint configuration is outdated (v8 format) while ESLint v9 is installed.
2. Redundant WebSocket implementations exist.
3. CSRF protection is not fully configured.
4. Production error monitoring (Sentry) is missing.
5. Build and test warnings (Sass legacy API, component resolution).

## Proposed Design

### 1. ESLint 9 Flat Config Migration
- **Action**: Delete `.eslintrc.cjs`, create `eslint.config.js`.
- **Packages**: `typescript-eslint`, `eslint-plugin-vue`, `eslint-config-prettier`.
- **Script Changes**: Update `package.json` to remove `--ext`.

### 2. WebSocket Consolidation
- **Canonical Module**: `src/utils/websocket-client.ts`.
- **Action**: 
  - Ensure `WebSocketClient` supports all features from `WebSocketManager`.
  - Delete `src/utils/websocket.ts`.
  - Refactor all consumers to use `WebSocketClient`.

### 3. Security & Monitoring
- **CSRF**: Configure Axios in `src/api/request.ts` to use `XSRF-TOKEN` cookie and `X-XSRF-TOKEN` header.
- **Sentry**: 
  - Create `src/plugins/monitor.ts`.
  - Add `VITE_SENTRY_DSN` placeholder to `.env.example`.
  - Integrate with Vue global error handler.

### 4. Build & Test Polish
- **Sass**: Update `vite.config.ts` to use modern compiler API.
- **Vitest**: Fix component resolution warnings by ensuring proper Ant Design Vue setup in tests.

## Success Criteria
- `npm run lint` passes with no errors.
- `npm run build` has no Sass deprecation warnings.
- `npm run test:run` has no component resolution warnings.
- CSRF headers are automatically added to XHR requests.
- WebSocket functionality remains stable across the app.
