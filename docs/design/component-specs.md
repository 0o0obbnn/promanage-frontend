# ProManage Component Specs — Bento Editorial Operations

> Source of truth for the 12 Stitch prototypes under `docs/design/prototypes/`. Every component below maps 1:1 to a structure that recurs across **Login / Register / ForgotPassword / Workbench × {PM, Dev, QA}** screens. Phase-4 Vue code must implement these contracts.

**Anti-pattern guardrail (from DESIGN.md):** *no heavy 40px+ blur, no rainbow neon, no parallax, no centered-single-column generic auth, no Lorem Ipsum, no decorative background gradients.* Login V2's 3D-parallax glass card is the **one** intentional exception (kept as immersive brand moment); every other surface is matte bento.

---

## 1 · Token Alignment

Two-axis reconciliation: **(A)** what `src/assets/styles/variables.scss` already exposes, **(B)** what `docs/design/prototypes/DESIGN.md` defines, **(C)** what must be added during Phase 4a.

### 1.1 Color tokens

| Role | DESIGN.md (Stitch) | variables.scss today | Action in Phase 4a |
|---|---|---|---|
| Page background | `bg-base #020617` | `--bg-primary #020617` | **alias** `--bg-base` → `var(--bg-primary)` |
| Elevated background | `bg-elevated #0b1220` | *(missing)* | **add** `--bg-elevated: #0b1220` |
| Overlay background | `bg-overlay #111a2c` | `--bg-overlay rgba(2,6,23,0.8)` | rename existing to `--bg-overlay-scrim`; add `--bg-overlay: #111a2c` |
| Bento surface | `surface #0e1626` | `--bg-secondary #0f172a` (close, not exact) | **add** `--surface-default: #0e1626`; keep `--bg-secondary` for legacy |
| Surface hover | `surface-hover #131e34` | *(missing)* | **add** `--surface-hover: #131e34` |
| Surface active | `surface-active #172541` | *(missing)* | **add** `--surface-active: #172541` |
| Surface muted | `surface-muted #0a111e` | *(missing)* | **add** `--surface-muted: #0a111e` |
| Border subtle | `rgba(148,163,184,0.08)` | `--border-subtle rgba(255,255,255,0.04)` | **upgrade** to slate-based `rgba(148,163,184,0.08)` |
| Border default | `rgba(148,163,184,0.16)` | `--border-default rgba(255,255,255,0.08)` | **upgrade** to slate-based |
| Border strong | `rgba(148,163,184,0.28)` | `--border-strong rgba(255,255,255,0.12)` | **upgrade** to slate-based |
| Border accent (focus) | `rgba(14,165,233,0.4)` | *(missing)* | **add** `--border-accent: rgba(14,165,233,0.4)` |
| Inset top highlight | `rgba(255,255,255,0.04)` | *(missing)* | **add** `--inset-top: rgba(255,255,255,0.04)` |
| Inset bottom shadow | `rgba(0,0,0,0.4)` | *(missing)* | **add** `--inset-bottom: rgba(0,0,0,0.4)` |
| Risk critical | `#ec4899` | `--accent-error #ec4899` | **alias** `--risk-critical` → `var(--accent-error)` |
| Risk high | `#f59e0b` | `--accent-warning #f59e0b` | **alias** `--risk-high` → `var(--accent-warning)` |
| Risk resource | `#22d3ee` | `--tactical-cyan #22d3ee` | **alias** `--risk-resource` → `var(--tactical-cyan)` |
| Risk healthy | `#22c55e` | `--accent-success #22c55e` | **alias** `--risk-healthy` → `var(--accent-success)` |
| Primary accent | `#0ea5e9` | `--electric-blue #0ea5e9` | **alias** `--accent-primary-electric` → `var(--electric-blue)` (don't break existing `--accent-primary #22c55e`) |
| Primary bright | `#38bdf8` | *(missing)* | **add** `--accent-primary-bright: #38bdf8` |
| Info purple | `#a78bfa` | *(missing)* | **add** `--accent-info: #a78bfa` |

**Conflict watch:** `variables.scss` defines `--accent-primary: #22c55e` (green) for legacy reasons. DESIGN.md treats `accent-primary` as electric blue. **Resolution:** keep `--accent-primary` as-is for backward compat; introduce `--brand-primary: var(--electric-blue)` and use `--brand-primary` in all new Bento screens. Document this in `variables.scss` head comment.

### 1.2 Light theme mirror

Add to `[data-theme='light']`:

| Token | Value |
|---|---|
| `--bg-base` | `#f6f7fb` |
| `--bg-elevated` | `#eceef5` |
| `--bg-overlay` | `#ffffff` |
| `--surface-default` | `#ffffff` |
| `--surface-hover` | `#f9fafe` |
| `--surface-active` | `#f1f5f9` |
| `--surface-muted` | `#eceef5` |
| `--border-subtle` | `rgba(15,23,42,0.06)` |
| `--border-default` | `rgba(15,23,42,0.12)` |
| `--border-strong` | `rgba(15,23,42,0.18)` |
| `--border-accent` | `rgba(2,132,199,0.4)` |
| `--inset-top` | `rgba(255,255,255,0.6)` |
| `--inset-bottom` | `rgba(15,23,42,0.04)` |
| `--brand-primary` | `#0284c7` |
| `--accent-primary-bright` | `#0ea5e9` |
| `--risk-critical` | `#db2777` |
| `--risk-high` | `#d97706` |
| `--risk-resource` | `#0e7490` |
| `--risk-healthy` | `#16a34a` |
| `--accent-info` | `#7c3aed` |

### 1.3 Typography tokens (already present, no change)

| Role | variable | Family | Size |
|---|---|---|---|
| Display | `--font-display` | Lexend Exa, Space Grotesk | clamp(2.5rem, 1rem + 4vw, 4.5rem) |
| H1 | `--font-display` | Lexend Exa | 32px / 1.15 / -0.015em |
| H2 | `--font-display` | Lexend Exa | 22px / 1.25 |
| H3 | `--font-body` | Inter | 16px / 1.35 / 600 |
| Body | `--font-body` | Inter | 14px / 1.5 |
| Body small | `--font-body` | Inter | 12px / 1.45 |
| Mono label | `--font-mono` | JetBrains Mono | 11px / 1 / 0.12em / 500 / UPPERCASE |
| Mono data | `--font-mono` | JetBrains Mono | 14px / 1 / 0.04em / 600 |
| Metric numeral | `--font-display` | Lexend Exa | 36px / 1 / -0.01em / 600 |

### 1.4 Radius, spacing, motion, shadow

| Role | DESIGN.md | variables.scss | Action |
|---|---|---|---|
| `--radius-sharp` | 6 | *(missing)* | **add** `--radius-sharp: 6px` |
| `--radius-default` | 12 | `--radius-md: 6px` | **add** `--radius-cell: 12px` (don't change legacy) |
| `--radius-lg` | 20 | `--radius-lg: 8px` | **add** `--radius-cell-lg: 20px` |
| `--radius-xl` | 28 | *(missing)* | **add** `--radius-cell-xl: 28px` |
| `--radius-pill` | 9999 | `--radius-full: 9999px` | reuse `--radius-full` |
| Spacing | px-1..px-9 (4..96) | `--space-1..16` (4..64) | **add** `--space-20: 96px`; rest aligned |
| Duration fast | 150ms | `--duration-instant: 100ms`, `--duration-fast: 200ms` | **add** `--duration-snap: 150ms` |
| Duration normal | 240ms | `--duration-base: 300ms` | reuse `--duration-base` (close enough) |
| Duration slow | 420ms | `--duration-slow: 500ms` | reuse |
| Easing | `cubic-bezier(0.16, 1, 0.3, 1)` | `--ease-out` same | reuse |
| Spring easing | `cubic-bezier(0.34, 1.56, 0.64, 1)` | *(missing)* | **add** `--ease-spring` |
| Shadow cell | `0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.45)` | *(missing)* | **add** `--shadow-cell` |
| Shadow cell hover | `0 1px 0 rgba(255,255,255,0.06) inset, 0 14px 36px -14px rgba(0,0,0,0.55)` | *(missing)* | **add** `--shadow-cell-hover` |
| Glow blue | `0 0 0 1px rgba(14,165,233,0.4), 0 12px 32px -8px rgba(14,165,233,0.35)` | `--shadow-glow-secondary` similar | **add** dedicated `--shadow-accent-glow-blue` |
| Glow magenta | `0 0 0 1px rgba(236,72,153,0.4), 0 12px 32px -8px rgba(236,72,153,0.35)` | *(missing)* | **add** `--shadow-accent-glow-magenta` |

---

## 2 · Component Catalog

Atomic order: **atoms → molecules → organisms**. Each section: anatomy, props/variants, state matrix, accessibility, SCSS mixin contract.

### 2.1 `mono-label` (atom)

HUD microcopy. Used everywhere the screens say `BUG.HRM-4821`, `COMMAND_DECK`, `ACTIVE_PROJECTS · 12`.

**Anatomy**
- `<span class="mono-label">…</span>`
- Optional separator: ` · ` (middot, U+00B7) between two mono-labels = standard dense-status pattern

**Props**
- `tone: muted | primary | accent | risk-{critical|high|healthy|resource}` — colors only, no layout change

**State matrix**
| State | Color | Notes |
|---|---|---|
| default | `var(--text-mono-label)` (= `--text-tertiary` `#94a3b8`) | |
| accent | `var(--brand-primary)` | for active links/chips |
| risk-* | `var(--risk-*)` | with optional glow on critical (`text-shadow: 0 0 8px currentColor`) |
| disabled | `var(--text-muted)` opacity 0.5 | |

**SCSS mixin** — `src/assets/styles/components/_typography.scss`
```scss
@mixin mono-label($tone: muted) {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1;
  color: var(--text-tertiary);
  @if $tone == 'accent' { color: var(--brand-primary); }
  @if $tone == 'risk-critical' { color: var(--risk-critical); text-shadow: 0 0 8px currentColor; }
}
```

---

### 2.2 `metric-numeral` (atom)

Big numbers in hero greeting, MetricCards, sparkline headers.

**Anatomy**
- `<span class="metric-numeral">142 pts</span>`
- Optional trend indicator next to it: `▲ +18%` colored by direction

**Props**
- `size: lg | xl` (36px / 64px)
- `tone: default | risk-critical` (for blocked-builds-style negative metrics)

**SCSS**
```scss
@mixin metric-numeral($size: lg) {
  font-family: var(--font-display);
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1;
  font-size: if($size == 'xl', 64px, 36px);
}
```

---

### 2.3 `TacticalInput` (atom)

Used in Login, Register, ForgotPassword, every command palette input, AI Copilot chat input. Replaces Login's current `:deep(.ant-input-affix-wrapper)` inline overrides.

**Anatomy** (wraps `<a-input>` or `<a-input-password>` from Ant Design Vue)
- 44px min-height (touch target)
- Optional prefix slot (icon)
- Optional suffix slot (validation badge / show-password toggle)
- Optional inline label above field (never placeholder-as-label per a11y rule)

**Variants**
- `variant: glass` — Login V2 only — keeps the 3D-parallax / `rgba(30,41,59,0.4)` translucent background with `blur(40px)` backdrop on parent card
- `variant: matte` — **default** — `var(--surface-muted)` solid background, no blur. Used in Register, ForgotPassword, command palette, Copilot chat

**State matrix**

| State | Border | Background | Box-shadow |
|---|---|---|---|
| default | `1px solid var(--border-default)` | `var(--surface-muted)` (matte) / `rgba(30,41,59,0.4)` (glass) | none |
| hover | `1px solid var(--border-strong)` | `var(--surface-hover)` | none |
| focus | `1px solid var(--border-accent)` | `var(--surface-active)` | `0 0 0 4px rgba(14,165,233,0.12)` |
| disabled | `1px solid var(--border-subtle)` | `var(--surface-muted)` | none, opacity 0.5, cursor not-allowed |
| error | `1px solid var(--risk-critical)` | `var(--surface-muted)` | `0 0 0 4px rgba(236,72,153,0.12)` |
| loading | inherit focus | inherit | spinner in suffix slot |

**SCSS** — `src/assets/styles/components/_input.scss`
```scss
@mixin tactical-input($variant: matte) {
  :deep(.ant-input-affix-wrapper),
  :deep(.ant-input) {
    min-height: 44px;
    padding: 12px 16px;
    border-radius: var(--radius-cell);
    border: 1px solid var(--border-default);
    background: if($variant == 'glass', rgba(30, 41, 59, 0.4), var(--surface-muted));
    color: var(--text-primary);
    font-family: var(--font-body);
    font-size: 14px;
    transition: border-color var(--duration-snap) var(--ease-out),
                background var(--duration-snap) var(--ease-out),
                box-shadow var(--duration-snap) var(--ease-out);

    .anticon { color: var(--text-tertiary); font-size: 16px; }
    input { background: transparent !important; color: var(--text-primary) !important; }
    input::placeholder { color: var(--text-muted); }

    &:hover {
      border-color: var(--border-strong);
      background: var(--surface-hover);
    }
    &:focus, &:focus-within, &.ant-input-affix-wrapper-focused {
      border-color: var(--border-accent);
      background: var(--surface-active);
      box-shadow: 0 0 0 4px rgba(14, 165, 233, 0.12);
    }
    &.ant-input-status-error {
      border-color: var(--risk-critical);
      box-shadow: 0 0 0 4px rgba(236, 72, 153, 0.12);
    }
  }
}
```

**Accessibility**
- Always pair with a visible `<label>` above the field via `<a-form-item label="…">`
- Errors use `<a-form-item>` validation slot — text + icon + color (never color alone)
- Tab order matches visual order; no `tabindex` overrides

---

### 2.4 `TacticalButton` (atom)

Replaces Login's `submit-btn` and other CTAs.

**Variants**
- `primary` — gradient `linear-gradient(135deg, #0ea5e9, #0284c7)` + glow. Used for "立即登录"、"创建账户"、"发送验证码"、"AUTO_HEAL"、"ANALYZE_ROOT"
- `ghost` — transparent + 1px border-default + hover fills `--surface-hover`. Used for "使用 SSO 登录"、role chips、secondary actions
- `danger` — `var(--risk-critical)` solid + magenta glow. Used for "Reject"、"Delete"、destructive approvals

**Size**
- `default` — 44px height
- `sm` — 32px height (for chips and inline pills like AUTO_HEAL)

**State matrix (primary)**

| State | Background | Shadow | Transform |
|---|---|---|---|
| default | `linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)` | `0 10px 25px -5px rgba(2,132,199,0.4)` | none |
| hover | brightness(1.05) | `0 15px 30px -5px rgba(2,132,199,0.5)` + glow | `translateY(-2px)` |
| active | brightness(0.95) | smaller shadow | `scale(0.98)` |
| disabled | grayscale + opacity 0.5 | none | none |
| loading | inherit default | inherit | inline spinner |

**SCSS** — `src/assets/styles/components/_button.scss`
```scss
@mixin tactical-button($variant: primary, $size: default) {
  height: if($size == 'sm', 32px, 44px);
  padding: 0 if($size == 'sm', 12px, 24px);
  border-radius: var(--radius-cell);
  font-family: var(--font-body);
  font-weight: 600;
  letter-spacing: 0.04em;
  font-size: if($size == 'sm', 12px, 14px);
  transition: transform var(--duration-snap) var(--ease-out),
              box-shadow var(--duration-snap) var(--ease-out),
              filter var(--duration-snap) var(--ease-out);
  cursor: pointer;
  display: inline-flex; align-items: center; justify-content: center;
  gap: 8px;

  @if $variant == 'primary' {
    background: linear-gradient(135deg, var(--brand-primary) 0%, #0284c7 100%);
    border: none;
    color: #fff;
    box-shadow: 0 10px 25px -5px rgba(2, 132, 199, 0.4);
    &:hover:not(:disabled) {
      transform: translateY(-2px);
      filter: brightness(1.05);
      box-shadow: 0 15px 30px -5px rgba(2, 132, 199, 0.5);
    }
    &:active:not(:disabled) { transform: scale(0.98); filter: brightness(0.95); }
  }
  @if $variant == 'ghost' {
    background: transparent;
    border: 1px solid var(--border-default);
    color: var(--text-secondary);
    &:hover:not(:disabled) {
      background: var(--surface-hover);
      border-color: var(--border-strong);
      color: var(--text-primary);
    }
  }
  @if $variant == 'danger' {
    background: var(--risk-critical);
    border: none;
    color: #fff;
    box-shadow: 0 10px 25px -5px rgba(236, 72, 153, 0.4);
    &:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 15px 30px -5px rgba(236, 72, 153, 0.5);
    }
  }
  &:disabled { opacity: 0.5; cursor: not-allowed; filter: grayscale(0.5); }
}
```

---

### 2.5 `glass-panel` (mixin)

The Login V2 immersive card. Single source of truth for `.glass-panel` SCSS pattern. **Used by Login + Register + ForgotPassword auth shell ONLY** — not by any workbench cell.

**SCSS** — `src/assets/styles/components/_glass-card.scss`
```scss
@mixin glass-panel($padding: var(--space-12) var(--space-10)) {
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(40px);
  -webkit-backdrop-filter: blur(40px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-cell-xl); // 28px
  box-shadow:
    0 40px 100px -20px rgba(0, 0, 0, 0.7),
    inset 0 1px 1px rgba(255, 255, 255, 0.05);
  padding: $padding;

  [data-theme='light'] & {
    background: rgba(255, 255, 255, 0.7);
    border: 1px solid rgba(15, 23, 42, 0.08);
    box-shadow:
      0 40px 100px -20px rgba(15, 23, 42, 0.15),
      inset 0 1px 1px rgba(255, 255, 255, 0.8);
  }

  @media (max-width: 480px) {
    padding: var(--space-10) var(--space-6);
    border-radius: var(--radius-cell-lg); // 20px
  }
}
```

---

### 2.6 `bento-cell` (mixin)

Matte graphite surface used for all workbench cards.

**Props**
- `accent: none | blue | cyan | magenta | green | amber` — controls a 2px top border-stripe
- `tone: graphite | translucent` — graphite = solid surface; translucent = subtle 10% alpha bg
- `interactive: bool` — adds hover state and cursor

**SCSS** — `src/assets/styles/components/_bento-cell.scss`
```scss
@mixin bento-cell($accent: none, $tone: graphite, $interactive: false) {
  position: relative;
  background: if($tone == 'translucent', rgba(14, 22, 38, 0.5), var(--surface-default));
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-cell); // 12px
  box-shadow: var(--shadow-cell);
  overflow: hidden;
  padding: var(--space-6); // 24px

  @if $accent != 'none' {
    border-top-width: 2px;
    $color: (
      blue: var(--brand-primary),
      cyan: var(--risk-resource),
      magenta: var(--risk-critical),
      green: var(--risk-healthy),
      amber: var(--risk-high),
    );
    border-top-color: map-get($color, $accent);
  }

  @if $interactive {
    transition: background var(--duration-snap) var(--ease-out),
                border-color var(--duration-snap) var(--ease-out),
                box-shadow var(--duration-snap) var(--ease-out),
                transform var(--duration-snap) var(--ease-out);
    cursor: pointer;
    &:hover {
      background: var(--surface-hover);
      border-color: var(--border-default);
      box-shadow: var(--shadow-cell-hover);
      transform: translateY(-2px);
    }
    &:focus-visible {
      outline: none;
      border-color: var(--border-accent);
      box-shadow: var(--shadow-cell), 0 0 0 4px rgba(14, 165, 233, 0.12);
    }
  }
}
```

---

### 2.7 `RiskCard` (molecule) — project card in PMWorkbench

Composition: `bento-cell(accent={risk-band}, interactive=true)` + standard internal anatomy.

**Anatomy** (matches `04-workbench-pm.dark.html`)
```
┌───────────────────────────────────────┐ ← 2px accent top border
│ PROJECT.HERMES-PMG          [⋯ menu] │ ← mono-label + P0 chip
│ [P0]                                  │
│                                       │
│ Hermes Copilot v2                    │ ← H3 16px Inter
│ Realtime risk routing across PM/...   │ ← body 14px
│                                       │
│ 72%               18d to GA           │ ← mono-label progress + ETA
│ ███████████░░░░                       │ ← 4px progress bar, risk-* fill
│ ─────────────────────────────────     │
│ [KC][ML]          LAST_PUSH · 12m AGO │ ← avatar stack + last_push
└───────────────────────────────────────┘
```

**Props**
- `id: string` — e.g. "HERMES-PMG"
- `name: string`
- `summary: string` (2-line clamp)
- `priority: 'P0' | 'P1' | 'P2' | 'P3'`
- `risk: 'critical' | 'high' | 'resource' | 'healthy'`
- `progress: 0..100`
- `eta: string`
- `members: Member[]`
- `lastPushedAt: string` (formatted)

**State matrix** (inherits bento-cell): default → hover → focus → pressed. Card is keyboard-focusable (`tabindex=0`), Enter opens project detail.

---

### 2.8 `MetricCard` (molecule)

Top-row metric tiles in PM hero greeting, Dev/QA workbench. Two layouts:
- **Inline** — used inside hero greeting: mono-label / metric-numeral / trend / mini-chart in a column
- **Bento** — used in row-2: full bento-cell with title + numeral + trend + chart taking the whole cell

**Anatomy (inline)**
```
VELOCITY THIS SPRINT
142 pts          ▲ 18%   ← metric-numeral + risk-healthy trend
█ ▆ █ ▇ █ ▇             ← bar sparkline (6 bars, risk-healthy fill)
```

**Props**
- `label: string`
- `value: string | number`
- `unit?: string`
- `trend: { direction: 'up'|'down'|'flat', delta: number, polarity: 'positive'|'negative' }` — polarity determines whether up is good
- `chart?: { type: 'bars' | 'line' | 'donut', data: number[], color?: string }` — sparkline via ECharts (project dep)

**State matrix**: default only. No hover. Cards are pure data display.

---

### 2.9 `TelemetryStrip` (organism)

The horizontal status bar under the top app bar. Same shape across all 3 workbenches.

**Anatomy**
```
ACTIVE_PROJECTS · 12 ● │ AGENTS_ONLINE · 47/48 ● │ CRITICAL_RISKS · 02 ● │ APPROVALS_QUEUED · 07 ● │ PIPELINES_GREEN · 96% ●
```

**Props**
- `items: { label: string; value: string; tone: 'healthy' | 'warning' | 'critical' | 'info' }[]`

**SCSS** — height 40px, `border-bottom: 1px solid var(--border-subtle)`, `background: var(--bg-elevated)`, items separated by `1px var(--border-subtle)` vertical hairlines (`gap: 24px` + pseudo-element divider). Each item: mono-label `LABEL`, dot `·`, mono-data `VALUE`, dot `●` with `box-shadow: 0 0 8px currentColor`.

**A11y**
- Wrap as `<dl>` with `<dt>` label and `<dd>` value pairs (better than `<div>` for screen readers reading status)
- Live region (`aria-live="polite"`) so updates announce without interrupting

---

### 2.10 `RoleSelector` (organism)

The PM | DEV | QA segmented pill in the top app bar. Replaces the current `<a-radio-group button-style="solid">` styling with a custom mixin so it doesn't fight Ant Design Vue defaults.

**Anatomy**
```
┌───────────────────┐
│ [PM] [DEV] [QA]   │  PM filled with brand-primary tinted bg + 1px border-accent
└───────────────────┘
```

**Container** — `bg-surface-muted`, `1px solid border-subtle`, `border-radius: var(--radius-full)`, `padding: 4px`.

**Item** — mono-label, 32px height, `border-radius: calc(var(--radius-full) - 4px)`, padding 0 12px.

**State matrix**

| State | Background | Border | Text |
|---|---|---|---|
| inactive | transparent | none | `var(--text-tertiary)` |
| inactive:hover | `var(--surface-hover)` | none | `var(--text-primary)` |
| active | `rgba(14,165,233,0.1)` (`--brand-primary` at 10%) | `1px solid var(--border-accent)` | `var(--brand-primary)` |
| disabled | transparent | none | `var(--text-muted)` opacity 0.5 |

**A11y**
- Implemented over Ant Design Vue `<a-radio-group>` so keyboard arrow-key navigation works
- Each option has visible focus ring `--border-accent`

---

### 2.11 `CommandHubBar` (organism)

The dashboard top bar. Replaces the current `.warp-hub-bar` in `dashboard/index.vue`.

**Anatomy** (matches all workbench prototypes)
```
[PROMANAGE] | [COMMAND_DECK]    [⊳ Search projects, agents, commands… ⌘K]    [PM|DEV|QA] | [🔔] [👤]
```

**Slots**
- left brand + module chip
- center search trigger (button styled as input — opens CommandPalette modal on click or `⌘K`)
- right role selector + notifications icon + avatar dropdown

**Sticky** — `position: sticky; top: 0; z-index: var(--z-sticky)`, `backdrop-filter: blur(12px)`, `background: rgba(11, 18, 32, 0.85)` on dark / `rgba(255, 255, 255, 0.85)` on light, `border-bottom: 1px solid var(--border-subtle)`, height 64px.

---

### 2.12 `HermesInsightCard` (organism)

The AI Copilot panel pinned at top-right of every workbench.

**Anatomy**
```
┌─ HERMES · AGENT COPILOT  ● ───────────┐ ← mono-label header + healthy pulse dot
│                                        │
│ ⚡ Auto-triage 02 critical defects     │ ← suggestion chip 1
│ 📅 Reschedule sprint cutoff +1 day    │ ← suggestion chip 2
│ ✉️ Draft stakeholder update            │ ← suggestion chip 3
│                                        │
│ ─ Hermes › Sprint 24 velocity ...  ─  │ ← italic insight bubble, border-left brand-primary
│                                        │
│ ┌────────────────────────────────────┐ │
│ │ > /command or ask…                  │ │ ← chat input
│ └────────────────────────────────────┘ │
└────────────────────────────────────────┘
```

**Props**
- `role: 'pm' | 'dev' | 'qa'` — drives suggestion-chip content
- `suggestions: { icon: string; text: string }[]`
- `insight: string` (italic Hermes-prefixed)
- `agentStatus: 'idle' | 'thinking' | 'executing' | 'waiting_approval' | 'recovering'` — drives the header pulse dot color

**Status colors** (map to `agentStore.mainStatus`)
| status | dot color | pulse |
|---|---|---|
| idle | `var(--risk-healthy)` | slow pulse |
| thinking | `var(--risk-resource)` (cyan) | fast pulse |
| executing | `var(--brand-primary)` | fast pulse |
| waiting_approval | `var(--risk-high)` (amber) | slow pulse |
| recovering | `var(--risk-critical)` (magenta) | fast pulse |

---

### 2.13 `CommandDock` (organism)

Sticky bottom command bar across all workbenches.

**Anatomy** (`04-workbench-pm.dark.html` lines ~280)
```
   ┌─ [⌘] [> Ask Hermes or type / for commands]  [/standup] [/risk-scan] [/handoff] ─┐
   └──────────────────────────────────────────────────────────────────────────────────┘
```

- `position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%)`
- `width: 100%; max-width: 640px; padding: 0 16px`
- inner: `background: rgba(var(--surface-default-rgb), 0.9); backdrop-filter: blur(12px); border: 1px solid var(--border-default); box-shadow: var(--shadow-cell-hover); border-radius: var(--radius-cell-lg); height: 56px`
- Trigger opens existing `<CommandPalette>` component in `src/components/common/CommandPalette.vue`

**Props**
- `chips: string[]` — slash-command quick chips, role-specific

---

### 2.14 `AIDraftOverlay` (organism)

Existing component at `src/views/dashboard/components/AIDraftOverlay.vue`. Phase-4 changes: keep modal structure, restyle inner card to use `glass-panel` mixin so it visually coheres with auth screens (it's a focus-blocking modal, the one place glassmorphism is welcome on the dashboard).

**State matrix**
- closed (default) — `v-show=false`
- open — `agentStore.draftTasks.length > 0` + slide-in from right
- per-task: editable / pending / approved / rejected

---

## 3 · Cross-component rules

### 3.1 Interaction motion

All transitions use `var(--duration-snap)` (150ms) for state changes, `var(--duration-base)` (300ms) for layout reflow, `var(--ease-out)` (`cubic-bezier(0.16, 1, 0.3, 1)`) for both. **Bento cells fade up 16px with 80ms stagger on mount** — implement with `transition-group` and `style="transition-delay: calc(var(--i) * 80ms)"` indexed by `v-for`.

### 3.2 Keyboard map

| Key | Behavior |
|---|---|
| `Tab` | Visual order, no `tabindex` overrides |
| `Enter` | Activate primary CTA / open focused card |
| `Esc` | Close AIDraftOverlay, close CommandPalette |
| `⌘K` / `Ctrl+K` | Open CommandPalette (already wired in `DefaultLayout.vue`) |
| `←` / `→` | Move between RoleSelector chips |
| `↑` / `↓` | Move through HermesInsightCard suggestion chips |

### 3.3 Focus ring

Always 4px ring at `rgba(14,165,233,0.12)` (dark) / `rgba(2,132,199,0.18)` (light) plus 1px border in `--border-accent`. Visible on `:focus-visible` (not on `:focus` from mouse).

### 3.4 Error feedback

Three signals required (never color alone):
1. Color: `var(--risk-critical)` on border + text
2. Icon: `<exclamation-circle-outlined />` from `@ant-design/icons-vue`
3. Text: human-readable error from form validation or API response

Form-wide submission failure additionally triggers a `error-shake` keyframe (already defined in `Login.vue`, move to global `_animations.scss`).

### 3.5 Loading

- Buttons: inherit Ant Design Vue `loading` prop (replaces icon with spinner, disables click)
- Bento cells: skeleton overlay with `background: linear-gradient(90deg, transparent, var(--inset-top), transparent); animation: shimmer 1.5s infinite`
- Workbench role-switch: 300ms fade-out + 300ms fade-in via existing `<transition name="deck-fade">`

### 3.6 Empty states

Every list (project list, bug queue, pipeline log, etc.) needs an empty state:
- Mono-label "NO_ACTIVE_*" (e.g., `NO_ACTIVE_DEFECTS`)
- Icon (relevant Ant Design Vue outline)
- One-line tactical microcopy in Chinese (e.g., "暂无任务，请稍后再来")
- Optional "/create" link to remediate

---

## 4 · Implementation order for Phase 4

1. **4a — tokens + SCSS mixin files** (this doc → variables.scss diff + 6 new mixin files):
   - `src/assets/styles/variables.scss` — append §1.1, §1.2, §1.4 tokens
   - `src/assets/styles/components/_typography.scss` — `mono-label`, `metric-numeral`
   - `src/assets/styles/components/_input.scss` — `tactical-input`
   - `src/assets/styles/components/_button.scss` — `tactical-button`
   - `src/assets/styles/components/_glass-card.scss` — `glass-panel`
   - `src/assets/styles/components/_bento-cell.scss` — `bento-cell`
   - `src/assets/styles/components/_animations.scss` — extract Login's `shake`, `float`, `fadeInDown` keyframes + add `shimmer`, `stagger-fade-up`
   - `src/assets/styles/components/_index.scss` — single forward target imported in `main.ts`

2. **4b — auth screens** (Register, ForgotPassword)
3. **4c — workbench screens** (DevWorkbench, QAWorkbench)
4. **4d — refactor pass** (Login, PMWorkbench, dashboard index, AIDraftOverlay)

---

## 5 · Validation Matrix

| Component | Tested where | Visual reference |
|---|---|---|
| TacticalInput | Login + Register + ForgotPassword forms | `01-login.{dark,light}.html`, `02-register.{dark,light}.html`, `03-forgot-password.{dark,light}.html` |
| TacticalButton primary | All auth CTAs + workbench AUTO_HEAL / ANALYZE_ROOT | every prototype |
| TacticalButton ghost | "使用 SSO 登录", role chips, secondary CTAs | login + workbench top bar |
| TacticalButton danger | (Phase-5 not in scope here) approval rejection | reserved |
| glass-panel | Login + Register + ForgotPassword cards | `01-03 prototypes` |
| bento-cell | All workbench grid cells | `04-06 prototypes` |
| RiskCard | PMWorkbench project ribbon | `04-workbench-pm.{dark,light}.html` |
| MetricCard inline | PM hero greeting | `04` prototypes |
| MetricCard bento | Dev/QA workbench top metric row | `05`, `06` prototypes |
| TelemetryStrip | All 3 workbenches | `04`, `05`, `06` prototypes |
| RoleSelector | All 3 workbenches top bar | `04`, `05`, `06` prototypes |
| CommandHubBar | dashboard/index.vue | `04`, `05`, `06` prototypes |
| HermesInsightCard | All 3 workbenches | `04`, `05`, `06` prototypes |
| CommandDock | All 3 workbenches sticky bottom | `04`, `05`, `06` prototypes |
| AIDraftOverlay | `agentStore.draftTasks` modal | (existing) |

Cross-theme: every component must visually match between `.dark.html` and `.light.html` prototypes when `[data-theme='light']` is applied at the root.
