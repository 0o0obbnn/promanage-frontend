# Dashboard Page Design Overrides

> **LOGIC:** These rules **override** `design-system/promanage/MASTER.md` for the Dashboard page.

---

## Page Layout: Bento Hub

### Grid Strategy
- **Type:** Modular Bento Grid (12-column).
- **Gaps:** `var(--space-md)` (16px).
- **Responsive:** 
  - Desktop: 3 main columns (3:6:3 or similar).
  - Tablet: 2 columns.
  - Mobile: 1 column.

### Role-Specific Overrides
- **Project Manager (PM):** 
  - Maximize information density. 
  - Focus on "Cockpit" metrics (Briefing, Priorities, Mood, Insights).
  - Background accent: Subtle Neon Green (`--color-primary`) glow at the top.
- **Developer/QA:**
  - Focus on Task Flow and Hermes Copilot.
  - Split layout: 75% Workbench, 25% Copilot.

---

## Component Overrides

### Data Visualization (ECharts)
- **Primary Line:** `#22C55E` (Neon Green).
- **Secondary Line:** `#06B6D4` (Cyan).
- **Critical Thresholds:** `#EC4899` (Danger Pink).
- **Grid Lines:** `#1E293B` (Border color, subtle).

### Metrics Cards
- **Stat Value:** `Fira Code`, bold, size `24px`.
- **Label:** `Inter`, uppercase, letter-spacing `0.05em`, color `var(--color-text-muted)`.
- **Trend Indicator:** 
  - Positive: Neon Green arrow.
  - Negative: Danger Pink arrow.

---

## Page-Specific Effects
- **Warp Background:** Keep the existing SVG warp tunnel but update colors to match `--color-secondary` with low opacity (0.05).
- **Scanlines:** Apply more strongly to the background of the "Workbench" areas.
- **Role Toggle:** High-contrast switch with neon indicators for the active state.
