# CommandPalette Bento + Token Step C Design Spec

> Date: 2026-05-18
> Author: pair (yount + Opus)
> Status: Draft — pending implementation
> Related memory: `[[promanage-token-system]]`

## 1. Context

Two parallel finishing items remain after the token unification (Step A/B done) and the Login V2 push:

- **CommandPalette Bento redesign** — the global `Cmd+K` modal (`src/components/common/CommandPalette.vue`) is still a generic centered rounded card with a single column flow. It does not yet carry the editorial / tactical voice established by `DefaultLayout` (sidebar `nav-code`, header `OPS_COMMAND` + `sync-indicator`).
- **Token Step C cleanup** — 176 `var(--bg-*)` / `var(--border-*)` legacy references in 13 production files. They render correctly through aliases in `variables.scss` but bloat semantic noise.

Phase 5 micro-tweaks for **sidebar 数字编号** and **header sync 灯** are already shipped (`DefaultLayout.vue:18` and `:48-52`). No work needed there.

Both items below are independent and ship in parallel via two subagents.

## 2. Goals & Non-Goals

### Goals

1. CommandPalette becomes a Bento 2-zone layout (main results + side panel) for both Command and Agent modes — the only generic-looking surface that breaks the rest of the editorial UI.
2. Tactical editorial visual voice: mono labels, 1px borders, corner-ticks decoration — matches sidebar (`PROJECT_MATRIX`, `BUG_RADAR`) and header (`OPS_COMMAND`, `SYNC`).
3. All existing keyboard behavior preserved: `Cmd+K` open, `Tab` toggle mode, `↑↓` navigate, `Enter` execute, `Esc` close.
4. Token Step C: zero `var(--bg-*)` / `var(--border-*)` legacy refs in the 13 production files. Aliases in `variables.scss` retained.

### Non-Goals

- No new Agent capabilities (only adapt existing Agent mode to the 2-zone shell).
- No re-skinning of sidebar/header (already done).
- No design change to `variables.scss` token definitions — they stay as alias bridge.
- No backwards-compatibility shim for `--bg-*` removal in app code — aliases live in `variables.scss` only.

## 3. CommandPalette Bento Design

### 3.1 Layout (both modes)

```
┌──────────────────────────────────────────────────────────────┐
│  ◤                                                        ◥  │
│   ▸ Search or ask Agent…                                     │
│     [Cmd] [Agent]                                  ⌘K        │
│  ◣                                                        ◢  │
├──────────────────────────────────┬───────────────────────────┤
│ · COMMANDS                       │ · CONTEXT                 │
│                                  │                           │
│   ◆ Dashboard            G·D     │   /tasks                  │
│   ◆ Projects             G·P     │   7 due · 2 risk          │
│   ◆ Tasks                G·T     │                           │
│   ◆ Documents            G·D     ├───────────────────────────┤
│   ◆ Test                 G·E     │ · AGENT TIP               │
│   ◆ Changes              G·C     │   try: "本周风险摘要"      │
│                                  │   try: "今日待办指派"      │
│                                  │                           │
├──────────────────────────────────┴───────────────────────────┤
│  ↹  TAB  Agent     ↑↓  Select     ⏎  Run     ESC  Close      │
└──────────────────────────────────────────────────────────────┘
```

Width: **720px** (up from 640px) to give the side panel room without cramping the command rows.
Outer container: `0` border-radius corners with **corner-tick** decorations (4 `::before/::after` glyphs in absolute corners). 1px `--outline-variant` border. `--surface` background with a single soft inset highlight.

### 3.2 Three regions

| Region | Purpose | Behavior |
| :--- | :--- | :--- |
| Header strip (full width, ~64px) | Input + mode pill + ⌘K hint | Mono uppercase placeholder. Mode pill is two `mode-badge` tabs; matches existing `role-tab` style from `DefaultLayout`. |
| Left main column (~62%, ~440px) | `· COMMANDS` list (Command mode) **or** `· CHAT` stream (Agent mode) | Vertical stack, `nav-item`-style hover/selection. Mono section label with leading `·`. |
| Right side panel (~38%, ~280px) | Two stacked tiles: `· CONTEXT` (current route + counts) and `· AGENT TIP` (suggested prompts) | Static info in Command mode; in Agent mode the tip tile becomes recent history shortcuts. Both tiles always visible. |
| Footer strip (full width, ~36px) | Keyboard hints | Mono uppercase, dimmed `--text-muted`. |

### 3.3 Tactical editorial details

- **Section labels**: `· COMMANDS`, `· CONTEXT`, `· AGENT TIP` — leading middle-dot + uppercase mono (`font-family: var(--font-mono-label)`), letter-spacing `0.12em`, color `--text-muted`, size 10px.
- **Corner ticks**: 4 corner glyphs (`◤◥◣◢` or 1×8px L-strokes) at modal corners — already used in tactical UIs.
- **Item rows**: replaces emoji icons with mono diamond `◆` (Command mode) consistent with `role-tab` and `bottom-link` glyphs. Selected row uses `nav-item.active` recipe — rgba primary tint + 2px right border accent.
- **Shortcuts**: `kbd` rendered with `font-mono-data`, mid-dot separator `G·D` instead of space.
- **Mode pill**: reuse existing `role-tab--active` styling — rgba primary background, primary border, primary glow shadow. Looks consistent with the sidebar role tabs.
- **Footer**: 4 keybind chips with mono labels (`↹ TAB Agent`, `↑↓ Select`, `⏎ Run`, `ESC Close`). Already present functionality, just surfaced visually.

### 3.4 Agent mode adaptation

- Left main column swaps from list to chat stream (`GenerativeView` components scroll vertically).
- Empty state: keeps the existing huge `ThunderboltOutlined` + heading + `prompt-chip` rows.
- Right side panel does NOT change layout, but `· AGENT TIP` content becomes recent prompts (last 3) instead of static suggestions when chat history exists.
- The 2-zone shell, header strip, and footer strip are identical between modes — only the left column content swaps. Switching `Tab` triggers a 200ms fade on the left column only.

### 3.5 Token usage (canonical only)

| Surface | Token |
| :--- | :--- |
| Modal background | `--surface` |
| Inner tiles (CONTEXT, AGENT TIP) | `--surface-container-lowest` with 1px `--outline-variant` |
| Hover row | `--surface-container` |
| Selected row | `rgba(var(--primary-rgb), 0.08)` + 2px right `--primary` border |
| Footer strip | `--surface-container-lowest` with top `--outline-variant` |
| Text primary | `--on-surface` (alias of `--text-primary`) |
| Text muted (labels, hints) | `--text-muted` |

Zero `var(--bg-*)` / `var(--border-*)` in the rewritten CommandPalette.

### 3.6 Accessibility

- Keep `role="dialog"` on the modal (currently missing — fix it).
- `aria-label="Command palette"` on root.
- Mode pill becomes `role="tablist"` with `role="tab"` children + `aria-selected`.
- Result list becomes `role="listbox"` with `role="option"` children + `aria-selected` driven by `selectedIndex`.
- Focus trap remains via input auto-focus; existing `Esc` close stays.

## 4. Token Step C Cleanup

Mechanical refactor — no design questions. Subagent owns the diff.

### 4.1 Scope

13 production files:
- `src/assets/styles/global.scss`
- `src/views/dashboard/components/PMWorkbench.vue`
- `src/views/dashboard/components/DevWorkbench.vue`
- `src/views/dashboard/components/QAWorkbench.vue`
- `src/views/dashboard/index.vue`
- `src/views/change/index.vue`
- `src/views/settings/index.vue`
- `src/views/project/Detail.vue`
- `src/views/test/components/QaHeader.vue`
- `src/views/user/Profile.vue`
- `src/components/business/ProjectCard.vue`
- `src/components/agent/GenerativeView.vue`
- `src/components/ui/BaseCard.vue`

Files **excluded**: `variables.scss` (alias definitions live here), `*.bak` files.

### 4.2 Replacement table

| Legacy | Canonical |
| :--- | :--- |
| `var(--bg-primary)` | `var(--surface-container-lowest)` |
| `var(--bg-secondary)` | `var(--surface)` |
| `var(--bg-tertiary)` | `var(--surface-container)` |
| `var(--bg-elevated)` | `var(--surface-container-high)` |
| `var(--border-subtle)` | `var(--outline-variant)` |
| `var(--border-default)` | `var(--outline-variant)` |
| `var(--border-strong)` | `var(--outline)` |

Map taken from `[[promanage-token-system]]` memory.

### 4.3 Procedure

1. For each file, run targeted `sed` / Edit pass per the replacement table.
2. After each file: `pnpm vue-tsc --noEmit` to confirm no breakage.
3. After full batch: full `pnpm test` to ensure no behavioral regression.
4. Visual sanity check — open `/dashboard` + `/projects` + `/changes` in dev server and confirm no color shift (token values are identical so no shift expected).

## 5. Verification Plan

For both workstreams:

1. **Type check**: `pnpm vue-tsc --noEmit` — must be clean.
2. **Unit tests**: `pnpm test` — all 409 existing tests pass.
3. **Lint**: `pnpm lint` — clean.
4. **Visual smoke**: open dev server, open command palette via `Cmd+K`, navigate `↑↓`, run a command, `Tab` to Agent mode, send a test prompt, `Esc` to close. Open `/dashboard` and confirm no token regression after Step C.
5. **Grep guard**: after Step C, `grep -r "var(--bg-\|var(--border-" src/` outside `variables.scss` returns zero.

## 6. Rollout

Two parallel subagents in a single dispatch:

1. **frontend-developer** — implements CommandPalette Bento per §3. Files: `src/components/common/CommandPalette.vue` only (no other files). Output: updated component + brief change report.
2. **refactor-cleaner** — Step C per §4. Files: the 13 listed. Output: clean diff + grep confirmation.

After both return: main session runs §5 verification and reports the final state.

## 7. Risks

| Risk | Mitigation |
| :--- | :--- |
| CommandPalette tests rely on current DOM structure | Check `src/components/common/__tests__` (if exists) — none currently. Component-level snapshot tests may need updating; subagent must touch test files where needed. |
| Step C sed catches false positives (e.g. `--bg-` inside a comment) | Subagent uses Edit, not blanket sed; reviews each match before replace. |
| Tactical corner-ticks look noisy at 720px width | Subagent verifies visually; corner-ticks can be made very subtle (6×6px, 30% opacity) per `--outline-variant` color. |
| Mode switch fade clashes with existing transitions | Subagent uses CSS-only fade on left column container; no JS timer required. |
