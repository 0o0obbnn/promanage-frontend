# Vue Implementation Guide — Bento Editorial Alignment

> Companion to `component-specs.md`. Every section below is a file-level change spec. Snippets are illustrative, not copy-paste ready — they show shape; the implementer reuses existing imports, stores, and form actions.

**Stack reminder.** Vue 3.5.21 + Ant Design Vue 4.2.3 + Pinia + Vue Router 4 + SCSS via Sass. No Tailwind in production. Icons via `@ant-design/icons-vue`. ECharts 5 for sparkline / donut. Stitch prototypes use Tailwind CDN — translate utility classes to project SCSS using the mixins documented here.

---

## 0 · File map

```
src/
├── assets/styles/
│   ├── variables.scss                          [MODIFY] §1 — append tokens
│   ├── global.scss                             [MODIFY] §1.5 — import components index
│   └── components/                             [NEW] all files below
│       ├── _index.scss                         [NEW] @forward all mixins
│       ├── _animations.scss                    [NEW] shake / float / fadeInDown / shimmer / stagger
│       ├── _typography.scss                    [NEW] mono-label, metric-numeral mixins
│       ├── _input.scss                         [NEW] tactical-input mixin
│       ├── _button.scss                        [NEW] tactical-button mixin
│       ├── _glass-card.scss                    [NEW] glass-panel mixin
│       └── _bento-cell.scss                    [NEW] bento-cell mixin
├── views/
│   ├── auth/
│   │   ├── Login.vue                           [MODIFY] §3 — extract input/button SCSS
│   │   ├── Register.vue                        [REWRITE] §4
│   │   └── ForgotPassword.vue                  [REWRITE] §5
│   └── dashboard/
│       ├── index.vue                           [MODIFY] §6 — CommandHubBar + TelemetryStrip
│       └── components/
│           ├── PMWorkbench.vue                 [REFACTOR] §7 — apply bento-cell / risk-card
│           ├── DevWorkbench.vue                [REWRITE] §8
│           ├── QAWorkbench.vue                 [REWRITE] §9
│           └── AIDraftOverlay.vue              [MODIFY] §10 — glass-panel mixin
└── components/dashboard/                       [NEW]
    ├── TelemetryStrip.vue                      [NEW] §6.2
    ├── CommandHubBar.vue                       [NEW] §6.1
    ├── HermesInsightCard.vue                   [NEW] §6.3
    ├── CommandDock.vue                         [NEW] §6.4
    ├── RoleSelector.vue                        [NEW] §6.5
    └── MetricCard.vue                          [NEW] §6.6
```

**Hard rules**
- 不引入新依赖（无 Tailwind / lucide / framer-motion / gsap）— ECharts、`@ant-design/icons-vue`、Ant Design Vue 已经够用
- 不动 store / API / router 逻辑 — store actions（`userStore.login/register/sendResetCode/resetPassword`、`agentStore.*`）保持现有签名
- 每个文件 ≤ 800 行（PreToolUse hook 强制；超出请拆 subcomponent）

---

## 1 · `variables.scss` — token append

Insert at end of `:root` block (after `--header-height`):

```scss
/* ==================== Bento Editorial Tokens (v3) ==================== */
:root {
  /* ----- Backgrounds ----- */
  --bg-base: var(--bg-primary);              /* alias for clarity */
  --bg-elevated: #0b1220;

  /* ----- Bento surface stack ----- */
  --surface-default: #0e1626;
  --surface-hover: #131e34;
  --surface-active: #172541;
  --surface-muted: #0a111e;

  /* ----- Slate-based borders (replaces white-alpha) ----- */
  --border-subtle: rgba(148, 163, 184, 0.08);
  --border-default: rgba(148, 163, 184, 0.16);
  --border-strong: rgba(148, 163, 184, 0.28);
  --border-accent: rgba(14, 165, 233, 0.4);

  /* ----- Inset highlight stack ----- */
  --inset-top: rgba(255, 255, 255, 0.04);
  --inset-bottom: rgba(0, 0, 0, 0.4);

  /* ----- Brand aliases (don't touch legacy --accent-primary) ----- */
  --brand-primary: var(--electric-blue);
  --accent-primary-bright: #38bdf8;
  --accent-info: #a78bfa;

  /* ----- Risk band aliases (semantic project status) ----- */
  --risk-critical: var(--accent-error);      /* #ec4899 */
  --risk-high: var(--accent-warning);        /* #f59e0b */
  --risk-resource: var(--tactical-cyan);     /* #22d3ee */
  --risk-healthy: var(--accent-success);     /* #22c55e */

  /* ----- Bento-specific radii ----- */
  --radius-sharp: 6px;
  --radius-cell: 12px;
  --radius-cell-lg: 20px;
  --radius-cell-xl: 28px;

  /* ----- Bento-specific spacing + motion ----- */
  --space-20: 96px;
  --duration-snap: 150ms;
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* ----- Bento shadows ----- */
  --shadow-cell: 0 1px 0 rgba(255, 255, 255, 0.04) inset,
                 0 8px 24px -12px rgba(0, 0, 0, 0.45);
  --shadow-cell-hover: 0 1px 0 rgba(255, 255, 255, 0.06) inset,
                       0 14px 36px -14px rgba(0, 0, 0, 0.55);
  --shadow-accent-glow-blue: 0 0 0 1px rgba(14, 165, 233, 0.4),
                              0 12px 32px -8px rgba(14, 165, 233, 0.35);
  --shadow-accent-glow-magenta: 0 0 0 1px rgba(236, 72, 153, 0.4),
                                 0 12px 32px -8px rgba(236, 72, 153, 0.35);
}

/* Light theme mirror */
[data-theme='light'] {
  --bg-base: #f6f7fb;
  --bg-elevated: #eceef5;
  --surface-default: #ffffff;
  --surface-hover: #f9fafe;
  --surface-active: #f1f5f9;
  --surface-muted: #eceef5;

  --border-subtle: rgba(15, 23, 42, 0.06);
  --border-default: rgba(15, 23, 42, 0.12);
  --border-strong: rgba(15, 23, 42, 0.18);
  --border-accent: rgba(2, 132, 199, 0.4);

  --inset-top: rgba(255, 255, 255, 0.6);
  --inset-bottom: rgba(15, 23, 42, 0.04);

  --brand-primary: #0284c7;
  --accent-primary-bright: #0ea5e9;
  --risk-critical: #db2777;
  --risk-high: #d97706;
  --risk-resource: #0e7490;
  --risk-healthy: #16a34a;
  --accent-info: #7c3aed;

  --shadow-cell: 0 1px 0 rgba(255, 255, 255, 0.6) inset,
                 0 8px 24px -12px rgba(15, 23, 42, 0.12);
  --shadow-cell-hover: 0 1px 0 rgba(255, 255, 255, 0.8) inset,
                       0 14px 36px -14px rgba(15, 23, 42, 0.18);
}
```

### 1.5 `global.scss` import

```scss
@use './variables.scss';
@use './components/index' as *;     // forward all mixins
```

---

## 2 · `_animations.scss`, `_typography.scss`, mixin files

### `_animations.scss`

Extract Login's `shake`, `float`, `fadeInDown` from `src/views/auth/Login.vue:466-497` into one shared file. Add `shimmer` and `stagger-fade-up`:

```scss
@keyframes shake {
  10%, 90% { transform: translate3d(-1px, 0, 0); }
  20%, 80% { transform: translate3d(2px, 0, 0); }
  30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
  40%, 60% { transform: translate3d(4px, 0, 0); }
}
@keyframes float {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-30px) scale(1.05); }
}
@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
@keyframes stagger-fade-up {
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
}

.error-shake { animation: shake 0.5s cubic-bezier(0.36, 0.07, 0.19, 0.97) both; }
.stagger-cell {
  animation: stagger-fade-up var(--duration-base) var(--ease-out) both;
  animation-delay: calc(var(--cell-index, 0) * 80ms);
}
```

### `_typography.scss`, `_input.scss`, `_button.scss`, `_glass-card.scss`, `_bento-cell.scss`

Copy the mixin contracts verbatim from `component-specs.md §2.1, §2.3, §2.4, §2.5, §2.6`. Each file `@use '../variables' as *;` at the top so tokens resolve. Then `_index.scss` does:

```scss
@forward 'animations';
@forward 'typography';
@forward 'input';
@forward 'button';
@forward 'glass-card';
@forward 'bento-cell';
```

---

## 3 · `Login.vue` — minor extraction

**File:** `src/views/auth/Login.vue`. The template stays as-is; the SCSS `<style>` block at lines 178–497 needs:

1. Remove the `:deep(.ant-input-affix-wrapper)` block at lines 364–395. Replace with one-liner:
   ```scss
   .login-form { @include tactical-input($variant: glass); }
   ```
2. Remove the `submit-btn` styling at lines 427–448. Replace with:
   ```scss
   .submit-item .submit-btn { @include tactical-button($variant: primary); }
   ```
3. Remove `@keyframes shake / float / fadeInDown` at lines 470–497 — they live in `_animations.scss` now.
4. Replace the inline brand text block to use the typography mixin:
   ```scss
   .brand-text { @include mono-label('accent'); font-size: 2rem; letter-spacing: 2px; }
   ```
5. Add a top `@use` line: `@use '@/assets/styles/components/index' as *;`

Everything else in Login (3D parallax dashboard silhouette, decoration circles, glass panel layout, brand identity, error-shake binding) is preserved — Login V2 is the brand moment, not a regression target.

**Net effect:** ~50 fewer SCSS lines, no template change, no behavior change.

---

## 4 · `Register.vue` — rewrite

**File:** `src/views/auth/Register.vue`. The current implementation (purple gradient bg, white flat card) is fully replaced. Use the Stitch prototype `02-register.dark.html` / `.light.html` as visual reference.

### 4.1 Template structure

Split-screen layout inspired by the prototype:
- **Left 5 cols** (≥1024px) — editorial side panel: tactical "JOINING WORKSPACE #" header, big "WHAT YOU GET" panel listing 3 benefits (mono-label + small Inter description), and bottom "OPERATOR STATS" mini-bento with 3 mono-data numbers (WORKSPACES / AGENTS_DEPLOYED / AVG_ONBOARD).
- **Right 7 cols** — glass-panel form card. Below 1024px collapse to single column, hide left panel.

```vue
<template>
  <div class="register-shell">
    <!-- Ambient bg same as Login (deep space + 2 blurred orbs) -->
    <div class="ambient-bg">
      <div class="decoration-circle circle-1" />
      <div class="decoration-circle circle-2" />
    </div>

    <div class="register-grid">
      <!-- Editorial side panel (hidden < 1024px) -->
      <aside class="editorial-panel">
        <header>
          <span class="mono-label--muted">PROMANAGE · COMMAND_DECK</span>
          <span class="mono-label--muted">JOINING WORKSPACE # WS-001-PMG</span>
        </header>
        <section class="what-you-get">
          <span class="mono-label--muted">WHAT YOU GET</span>
          <ul>
            <li>
              <span class="mono-data">01 / IDENTITY</span>
              <p>独立沙盒环境与跨项目权限管理</p>
            </li>
            <li>
              <span class="mono-data">02 / WORKSPACE</span>
              <p>专属 PM/DEV/QA 三角色工作台</p>
            </li>
            <li>
              <span class="mono-data">03 / HERMES</span>
              <p>AI 副驾全流程辅助决策与执行</p>
            </li>
          </ul>
        </section>
        <footer class="operator-stats">
          <span class="mono-label--muted">OPERATOR STATS</span>
          <div class="stats-grid">
            <div><span class="mono-label">WORKSPACES</span><span class="metric-numeral metric-numeral--sm">12</span></div>
            <div><span class="mono-label">AGENTS_DEPLOYED</span><span class="metric-numeral metric-numeral--sm">47</span></div>
            <div><span class="mono-label">AVG_ONBOARD</span><span class="metric-numeral metric-numeral--sm">2.4m</span></div>
          </div>
        </footer>
      </aside>

      <!-- Form card -->
      <main class="form-card glass-panel">
        <div class="form-header">
          <span class="mono-label--accent">02 / NEW OPERATOR REGISTRATION</span>
          <h1>开通你的工作台</h1>
          <p>三十秒内启用项目管理 + AI 副驾，加入团队 #WS-001-PMG。</p>
        </div>

        <a-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          layout="vertical"
          class="register-form"
          @finish="handleSubmit"
        >
          <a-form-item name="username" label="USERNAME">
            <a-input v-model:value="formData.username" size="large" placeholder="3-20 个字符">
              <template #prefix><user-outlined /></template>
            </a-input>
          </a-form-item>
          <a-form-item name="email" label="EMAIL">
            <a-input v-model:value="formData.email" size="large" placeholder="you@workspace.com">
              <template #prefix><mail-outlined /></template>
            </a-input>
          </a-form-item>
          <a-form-item name="password" label="PASSPHRASE">
            <a-input-password v-model:value="formData.password" size="large" placeholder="≥ 8 字符">
              <template #prefix><lock-outlined /></template>
            </a-input-password>
            <PasswordStrength :value="formData.password" />
          </a-form-item>
          <a-form-item name="confirmPassword" label="CONFIRM PASSPHRASE">
            <a-input-password v-model:value="formData.confirmPassword" size="large" placeholder="再次输入密码">
              <template #prefix><safety-certificate-outlined /></template>
            </a-input-password>
          </a-form-item>
          <a-form-item name="agreement">
            <a-checkbox v-model:checked="formData.agreement">
              我已阅读并同意 <a href="/terms">服务条款</a> 与 <a href="/privacy">隐私政策</a>
            </a-checkbox>
          </a-form-item>
          <a-form-item>
            <a-button type="primary" html-type="submit" size="large" block :loading="loading" class="submit-btn">
              开通工作台
            </a-button>
          </a-form-item>
        </a-form>

        <div class="form-footer">
          已有账号？<router-link to="/login">立即登录</router-link>
        </div>
      </main>
    </div>
  </div>
</template>
```

### 4.2 Script

Keep the existing reactive form state, `useUserStore().register()` call, and validation rules. **No store changes.** Add password-strength derived value (cheap heuristic: `length≥8 ? 'TACTICAL GRADE' : length≥6 ? 'MODERATE' : 'WEAK'`) — implement as a 30-line `<PasswordStrength>` sub-component in the same file or `src/components/auth/PasswordStrength.vue`.

### 4.3 Style

```scss
<style lang="scss" scoped>
@use '@/assets/styles/components/index' as *;

.register-shell {
  min-height: 100vh;
  background: var(--bg-base);
  position: relative;
  display: flex; align-items: center; justify-content: center;
  padding: var(--space-8);
  overflow: hidden;
}
.ambient-bg .decoration-circle {
  position: absolute; border-radius: 50%; filter: blur(120px); opacity: 0.25; z-index: 0;
  &.circle-1 { width: 600px; height: 600px; background: #1e3a8a; top: -200px; left: -100px; animation: float 20s ease-in-out infinite; }
  &.circle-2 { width: 500px; height: 500px; background: #312e81; bottom: -150px; right: -100px; animation: float 25s ease-in-out infinite reverse; }
}
.register-grid {
  position: relative; z-index: 1;
  display: grid; gap: var(--space-12);
  grid-template-columns: 5fr 7fr;
  width: 100%; max-width: 1120px;
  @media (max-width: 1024px) { grid-template-columns: 1fr; }
}
.editorial-panel {
  @media (max-width: 1024px) { display: none; }
  display: flex; flex-direction: column; gap: var(--space-10);
  color: var(--text-secondary);
  header { display: flex; flex-direction: column; gap: var(--space-2); }
  .mono-label--muted { @include mono-label(muted); }
  .what-you-get ul { list-style: none; padding: 0; display: flex; flex-direction: column; gap: var(--space-5); margin-top: var(--space-4); }
  .what-you-get li { padding: var(--space-4); border-radius: var(--radius-cell); background: var(--surface-muted); border: 1px solid var(--border-subtle); }
  .what-you-get .mono-data { font-family: var(--font-mono); font-size: 14px; color: var(--brand-primary); font-weight: 600; letter-spacing: 0.04em; }
  .what-you-get p { margin: 4px 0 0; font-size: 14px; color: var(--text-tertiary); }
  .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-3); margin-top: var(--space-3); }
  .stats-grid > div { display: flex; flex-direction: column; gap: 4px; padding: var(--space-3); background: var(--surface-muted); border-radius: var(--radius-cell); border: 1px solid var(--border-subtle); }
  .metric-numeral--sm { @include metric-numeral(lg); font-size: 24px; }
}
.form-card {
  @include glass-panel(var(--space-10) var(--space-10));
  width: 100%;
  .form-header { margin-bottom: var(--space-8); }
  .form-header .mono-label--accent { @include mono-label(accent); display: block; margin-bottom: var(--space-3); }
  .form-header h1 { color: var(--text-primary); font-family: var(--font-display); font-size: 28px; font-weight: 600; letter-spacing: -0.015em; margin: 0 0 var(--space-2); }
  .form-header p { color: var(--text-tertiary); font-size: 14px; margin: 0; }
  .register-form { @include tactical-input(matte); }
  :deep(.ant-form-item-label > label) { @include mono-label(muted); }
  .submit-btn { @include tactical-button(primary); }
  .form-footer { margin-top: var(--space-6); text-align: center; font-size: 13px; color: var(--text-tertiary); a { color: var(--brand-primary); font-weight: 600; } }
}
</style>
```

---

## 5 · `ForgotPassword.vue` — rewrite

**File:** `src/views/auth/ForgotPassword.vue`. Replace V1 purple-gradient design with the Bento Editorial 2-step flow per `03-forgot-password.dark.html`.

### 5.1 Step indicator

Replace the existing implicit step toggle with a visible 3-step tactical chip strip:

```vue
<ol class="step-strip">
  <li :class="{ active: step >= 1, done: step > 1 }">
    <span class="mono-label">01 / VERIFY IDENTITY</span>
  </li>
  <li :class="{ active: step >= 2 }">
    <span class="mono-label">02 / SET NEW CREDENTIALS</span>
  </li>
  <li :class="{ active: step >= 3 }">
    <span class="mono-label">03 / RECOVERY COMPLETE</span>
  </li>
</ol>
```

State driven by `const step = ref<1|2|3>(1)`.

### 5.2 Step 1 — email + countdown send-code button

```vue
<section v-if="step === 1" class="step-pane">
  <h1>找回访问凭证</h1>
  <p>输入你注册时使用的邮箱，我们会发送 6 位验证码。</p>
  <a-form layout="vertical" :model="step1" :rules="step1Rules" @finish="handleSendCode">
    <a-form-item name="email" label="EMAIL">
      <a-input v-model:value="step1.email" size="large" placeholder="you@workspace.com">
        <template #prefix><mail-outlined /></template>
      </a-input>
    </a-form-item>
    <a-button type="primary" html-type="submit" :loading="sending" :disabled="countdown > 0" size="large" block class="submit-btn">
      {{ countdown > 0 ? `${countdown}s 后可重发` : '发送验证码' }}
    </a-button>
  </a-form>
</section>
```

`countdown` ref + setInterval logic mirrors what the existing file already does — keep it.

### 5.3 Step 2 — code + new passphrase + confirm + strength meter

```vue
<section v-else-if="step === 2" class="step-pane">
  <h1>验证并重置</h1>
  <p>验证码 5 分钟内有效，请勿泄露给他人。</p>
  <a-form layout="vertical" :model="step2" :rules="step2Rules" @finish="handleReset">
    <a-form-item name="code" label="VERIFICATION CODE">
      <a-input v-model:value="step2.code" size="large" placeholder="6 位数字" maxlength="6">
        <template #prefix><number-outlined /></template>
      </a-input>
    </a-form-item>
    <a-form-item name="password" label="NEW PASSPHRASE">
      <a-input-password v-model:value="step2.password" size="large" placeholder="≥ 8 字符">
        <template #prefix><lock-outlined /></template>
      </a-input-password>
      <PasswordStrength :value="step2.password" />
    </a-form-item>
    <a-form-item name="confirmPassword" label="CONFIRM PASSPHRASE">
      <a-input-password v-model:value="step2.confirmPassword" size="large" placeholder="再次输入新密码">
        <template #prefix><safety-certificate-outlined /></template>
      </a-input-password>
    </a-form-item>
    <a-button type="primary" html-type="submit" :loading="resetting" size="large" block class="submit-btn">
      重置访问凭证
    </a-button>
  </a-form>
</section>
```

### 5.4 Step 3 — success

```vue
<section v-else class="step-pane step-pane--success">
  <check-circle-filled class="success-icon" />
  <h1>恢复成功</h1>
  <p>请使用新凭证登录系统。</p>
  <router-link to="/login" class="return-link mono-label">RETURN TO LOGIN →</router-link>
</section>
```

### 5.5 Right column — Recovery Telemetry mini-bento

Use a small inline side card (col-4) showing tactical metadata (CHANNEL email / IP_ORIGIN, AGENT, TTL 04:58, ATTEMPT_RATE 1/3) — purely decorative tactical microcopy, no real data. Reuses `bento-cell(translucent)`.

### 5.6 Style

Same shell as Register (split-grid, ambient bg, glass-panel form-card). Step strip styling:

```scss
.step-strip {
  display: flex; gap: var(--space-3); margin-bottom: var(--space-8); list-style: none; padding: 0;
  li {
    flex: 1; padding: var(--space-2) var(--space-3); border-radius: var(--radius-cell);
    border: 1px solid var(--border-subtle); background: var(--surface-muted);
    .mono-label { @include mono-label(muted); }
    &.active { border-color: var(--border-accent); background: rgba(14, 165, 233, 0.08); .mono-label { @include mono-label(accent); } }
    &.done { border-color: var(--risk-healthy); .mono-label { color: var(--risk-healthy); } }
  }
}
.step-pane h1 { font-family: var(--font-display); font-size: 28px; font-weight: 600; color: var(--text-primary); margin: 0 0 var(--space-2); }
.step-pane p { color: var(--text-tertiary); margin: 0 0 var(--space-6); }
```

---

## 6 · Dashboard sub-components (`src/components/dashboard/*`)

These are reusable Vue 3 SFCs. Each one accepts props, emits standard events, owns no store state directly. Keep them small (<150 lines each).

### 6.1 `CommandHubBar.vue`

```vue
<template>
  <header class="hub-bar">
    <div class="brand">
      <span class="logo">PROMANAGE</span>
      <span class="divider">|</span>
      <span class="module mono-label">COMMAND_DECK</span>
    </div>
    <button class="search-trigger" @click="$emit('openPalette')">
      <span class="prompt">&gt;</span>
      <span class="hint">Search projects, agents, commands…</span>
      <span class="kbd">⌘K</span>
    </button>
    <div class="right">
      <RoleSelector v-model="activeRole" />
      <span class="divider-v" />
      <a-badge :count="unread" class="notif">
        <bell-outlined />
      </a-badge>
      <a-avatar :src="userAvatar" />
    </div>
  </header>
</template>
```

SCSS: 64px height, sticky, blurred bg per spec §2.11.

### 6.2 `TelemetryStrip.vue`

Props: `items: { label: string; value: string; tone: 'healthy'|'warning'|'critical'|'info' }[]`. Renders as `<dl>` per spec §2.9.

### 6.3 `HermesInsightCard.vue`

Props: `role: 'pm'|'dev'|'qa'`, `suggestions`, `insight`, `agentStatus`. Reads `agentStore.mainStatus` for header dot color. Emits `submit` when user enters chat input. Bottom input is a `TacticalInput(matte)`.

### 6.4 `CommandDock.vue`

Sticky bottom dock. Props: `chips: string[]`. Click opens existing CommandPalette modal (already in `src/components/common/CommandPalette.vue`).

### 6.5 `RoleSelector.vue`

Wraps `<a-radio-group button-style="solid">` with the segmented pill SCSS from spec §2.10. v-model binds to `agentStore.activeRole`.

### 6.6 `MetricCard.vue`

Props: `label`, `value`, `unit?`, `trend?`, `chart?`. Two layout modes via prop `mode: 'inline' | 'bento'`. For `chart` rendering, use ECharts via existing `src/utils/echarts*` helpers (project already imports it).

---

## 7 · `PMWorkbench.vue` — refactor

**File:** `src/views/dashboard/components/PMWorkbench.vue`. The information architecture from commit `719395e` (project engine + action engine) stays — only SCSS extraction.

Replace the bespoke project card CSS with `bento-cell(accent={risk}, interactive=true)` mixin calls. Pull the project-card markup into a sibling `<RiskCard v-for="p in projects" :key="p.id" v-bind="p" />` so DevWorkbench / QAWorkbench can never accidentally diverge. Put `RiskCard.vue` in `src/components/dashboard/RiskCard.vue` per spec §2.7.

Action engine (right column): keep markup, swap alarm-banner SCSS to use `var(--accent-warning-dim)` background + `var(--risk-high)` border-left. Approval cards swap to `bento-cell(accent=blue)`.

---

## 8 · `DevWorkbench.vue` — rewrite

**File:** `src/views/dashboard/components/DevWorkbench.vue`. The current implementation is a 3-card metric grid + critical defect queue with AUTO_HEAL buttons. Restructure to match `05-workbench-dev.dark.html`:

### 8.1 Grid skeleton (12 cols)

```vue
<template>
  <div class="dev-workbench">
    <TelemetryStrip :items="telemetry" />
    <main class="bento-grid">
      <!-- Hero greeting + metrics, col-8 row-2 -->
      <section class="hero-greeting" style="--cell-index: 0">
        <span class="mono-label">DEV BRIEF · {{ now }} UTC</span>
        <h1>{{ greeting }}, {{ user }}</h1>
        <p>{{ heroSubline }}</p>
        <div class="hero-metrics">
          <MetricCard mode="inline" label="COMMITS THIS WEEK" :value="metrics.commits" :trend="metrics.commitsTrend" :chart="metrics.commitsChart" />
          <MetricCard mode="inline" label="BLOCKED_BUILDS" :value="metrics.blocked" tone="risk-critical" :chart="metrics.blockedChart" />
        </div>
      </section>

      <!-- Hermes copilot, col-4 row-2 -->
      <HermesInsightCard role="dev" :suggestions="devSuggestions" :insight="devInsight" :agent-status="agentStore.mainStatus" />

      <!-- Bug cards row, col-4 each -->
      <RiskCard v-for="(bug, i) in criticalBugs" :key="bug.id" v-bind="bug" :style="`--cell-index: ${i + 1}`" @click="openBug(bug.id)" />

      <!-- Bottom row: Healing Matrix col-5 + AutoHeal Queue col-4 + Cycle Time col-3 -->
      <SkillTreeCell :skills="agentStore.skills" style="--cell-index: 4" />
      <AutoHealQueueCell :items="autoHealQueue" style="--cell-index: 5" />
      <MetricCard mode="bento" label="CYCLE_TIME · 14-DAY TREND" :value="metrics.cycleTime" :chart="metrics.cycleChart" style="--cell-index: 6" />
    </main>
    <CommandDock :chips="['/heal', '/standup', '/branch']" />
  </div>
</template>
```

### 8.2 Sub-cells

- `SkillTreeCell.vue` — local sub-component in same file (extracts confidence bars + skill name + last-success). Reads `agentStore.skills`.
- `AutoHealQueueCell.vue` — local sub-component with priority-row highlighting.

### 8.3 Style

```scss
@use '@/assets/styles/components/index' as *;

.dev-workbench { display: flex; flex-direction: column; gap: var(--space-5); }
.bento-grid {
  display: grid; grid-template-columns: repeat(12, 1fr); gap: var(--space-5);
  > * { @include bento-cell; }
  > .hero-greeting { grid-column: span 8; grid-row: span 2; @include bento-cell($tone: graphite); }
  > .hermes-copilot { grid-column: span 4; grid-row: span 2; @include bento-cell($accent: cyan); }
  > .risk-card { grid-column: span 4; }
  > .skill-tree { grid-column: span 5; }
  > .autoheal-queue { grid-column: span 4; }
  > .metric-card--bento { grid-column: span 3; }
  > * { animation: stagger-fade-up var(--duration-base) var(--ease-out) both; animation-delay: calc(var(--cell-index, 0) * 80ms); }
}
.hero-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-8); margin-top: var(--space-10); padding-top: var(--space-6); border-top: 1px solid var(--border-subtle); }
```

### 8.4 Data sources

- `agentStore.skills` for SkillTree
- Static mock for `criticalBugs` + `autoHealQueue` initially (real wiring is Phase 5+ scope)
- Telemetry items: static mock with `tone` colors per spec §2.9

---

## 9 · `QAWorkbench.vue` — rewrite

**File:** `src/views/dashboard/components/QAWorkbench.vue`. Same grid skeleton as DevWorkbench, different cells:

- Hero metrics: `UnitCoverageDonut` (ECharts pie 87%) + `E2EGreenRate` (metric-numeral + bar mini-chart)
- Row 2: 3 × `FlakyTestCard` (similar to RiskCard but for tests — `border-t risk-*`, `mono-label FLAKY.checkout-spec`, `metric-numeral 38%`, ANALYZE_ROOT pill)
- Row 3:
  - `FailedPipelinesCell` (col-5) — list of 3 pipeline rows, one expanded with stack trace `<pre>` in mono-data
  - `DefectHeatmapCell` (col-4) — 4×3 grid of squares with hue scaled by defect count
  - `MetricCard mode="bento"` (col-3) — MTTR 1.8h sparkline

### 9.1 DefectHeatmap implementation note

```vue
<template>
  <div class="defect-heatmap">
    <span class="mono-label">DEFECT_DENSITY · BY MODULE</span>
    <div class="heatmap-grid">
      <div v-for="m in modules" :key="m.name" :style="{ background: heatColor(m.count) }">
        <span class="mono-label">{{ m.name }}</span>
        <span class="mono-data">{{ m.count }}</span>
      </div>
    </div>
    <div class="legend"><span>cold</span><span class="gradient" /><span>hot</span></div>
  </div>
</template>
```

`heatColor(n)` interpolates between `var(--surface-muted)` and `var(--risk-critical)`:

```ts
const heatColor = (count: number) => {
  const max = Math.max(...modules.value.map(m => m.count))
  const t = max ? count / max : 0
  return `color-mix(in oklch, var(--risk-critical) ${Math.round(t * 100)}%, var(--surface-muted))`
}
```

Uses modern CSS `color-mix` — supported in all evergreen browsers; Vite/PostCSS won't choke on it.

### 9.2 ECharts donut

```ts
import { use } from 'echarts/core'
import { PieChart } from 'echarts/charts'
import { CanvasRenderer } from 'echarts/renderers'
use([PieChart, CanvasRenderer])

const donutOption = computed(() => ({
  series: [{
    type: 'pie', radius: ['70%', '90%'], silent: true,
    label: { show: false },
    data: [
      { value: coverage.value, itemStyle: { color: 'var(--risk-healthy)' } },
      { value: 100 - coverage.value, itemStyle: { color: 'var(--surface-muted)' } },
    ],
  }],
}))
```

---

## 10 · `dashboard/index.vue` — modify

**File:** `src/views/dashboard/index.vue`. Replace the existing `<header class="warp-hub-bar">` with `<CommandHubBar @open-palette="openPalette" />`. Add `<TelemetryStrip :items="globalTelemetry" />` below. Keep the warp-tunnel background SVG — it's a brand atmosphere that doesn't fight the bento grid (low opacity 0.08).

Drop the legacy SCSS for `.warp-hub-bar` / `.brand` / `.role-selector-wrap` — those concerns now live in `CommandHubBar.vue`.

---

## 11 · `AIDraftOverlay.vue` — modify

**File:** `src/views/dashboard/components/AIDraftOverlay.vue`. Two tiny changes:
1. Replace the inner card SCSS with `@include glass-panel(var(--space-8) var(--space-8))`.
2. Keep the existing stagger animation and per-task edit state (these were `e27ab0b` work and are correct).

---

## 12 · Implementation order

| Step | Files | Why this order |
|---|---|---|
| 12.1 | `_animations.scss`, `_typography.scss`, `_input.scss`, `_button.scss`, `_glass-card.scss`, `_bento-cell.scss`, `_index.scss`, `variables.scss` (append), `global.scss` (import) | mixins must exist before anyone consumes them |
| 12.2 | `Register.vue`, `ForgotPassword.vue` | high-confidence test of `glass-panel` + `tactical-input` mixins on familiar forms |
| 12.3 | `Login.vue` | extract inline styles to mixins (small diff, can't ship before 12.1 lands) |
| 12.4 | New `src/components/dashboard/*` files: `CommandHubBar`, `TelemetryStrip`, `RoleSelector`, `HermesInsightCard`, `CommandDock`, `MetricCard`, `RiskCard` | dashboard sub-components, used by 12.5–12.7 |
| 12.5 | `dashboard/index.vue` | replace inline hub bar with new components |
| 12.6 | `PMWorkbench.vue` | refactor only, behavior preserved (lowest risk) |
| 12.7 | `DevWorkbench.vue`, `QAWorkbench.vue` | rewrite (highest content change) |
| 12.8 | `AIDraftOverlay.vue` | trivial diff |

After each step run `pnpm tsc --noEmit && pnpm eslint --fix <touched files>` to catch typos early.

---

## 13 · Verification matrix

| Check | Command | Pass criteria |
|---|---|---|
| Types | `pnpm tsc --noEmit` | 0 errors |
| Lint | `pnpm eslint --fix "src/{views,components,assets}/**/*.{vue,ts,scss}"` | 0 errors after autofix |
| SCSS lint | `pnpm stylelint --fix "src/assets/styles/**/*.scss"` | 0 errors |
| Unit tests | `pnpm test --run` | no regression vs current `main` |
| Prod build | `pnpm build` | succeeds; bundle JS ≤ 300kb gzipped (per global `performance.md`) |
| Visual: /login | manual | matches `01-login.dark.png`; error-shake fires on bad creds |
| Visual: /register | manual | matches `02-register.dark.png`; password strength meter live |
| Visual: /forgot-password | manual | matches `03-forgot-password.dark.png`; 3 steps switch smoothly; countdown ticks |
| Visual: /dashboard PM | manual | matches `04-workbench-pm.dark.png`; project ribbon scrolls; alarm banner visible |
| Visual: /dashboard DEV | manual | matches `05-workbench-dev.dark.png`; AUTO_HEAL pills clickable |
| Visual: /dashboard QA | manual | matches `06-workbench-qa.dark.png`; coverage donut renders; defect heatmap colored |
| Theme switch | manual | `[data-theme='light']` flips all 6 screens cleanly with no color leaks |
| Breakpoints | manual | 1440 / 1280 / 1024 each: bento grid stays aligned; editorial side panel hides ≤1024 on auth screens |
| A11y | DevTools Lighthouse | Accessibility ≥ 90 on all 6 screens |
| Reduced motion | manual + `prefers-reduced-motion` toggle | bento stagger collapses, sparkline animations disabled |

---

## 14 · Out of scope (for next iteration)

- 移动端 320 / 375 / 414 专属布局（本轮聚焦桌面 1024+）
- CommandPalette 内容刷新（仅触发器样式调整）
- DefaultLayout sidebar / header 视觉调整
- Notification 中心、Project 详情、Document 编辑等其他页面
- Skill Tree / Hermes 真实数据接线（暂用 store 现状 + 静态 mock 填空白）
- E2E (Playwright) 视觉回归更新（先靠人工对照 PNG）
