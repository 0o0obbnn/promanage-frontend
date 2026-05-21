---
name: ProManage Bento Editorial Operations Design System
description: Bento dashboard meets dark editorial. Modular grid cells, sharp accents, dense but breathable. Raycast × Arc × NASA mission control. Both dark and light themes. No heavy glassmorphism — matte graphite surfaces with vivid semantic accents.
colorMode: DARK
colors:
  # Background depth stack (dark)
  bg-base: '#020617'
  bg-elevated: '#0b1220'
  bg-overlay: '#111a2c'
  # Cell surfaces (dark)
  surface: '#0e1626'
  surface-hover: '#131e34'
  surface-active: '#172541'
  surface-muted: '#0a111e'
  # Borders & dividers (dark)
  border-subtle: 'rgba(148, 163, 184, 0.08)'
  border-default: 'rgba(148, 163, 184, 0.16)'
  border-strong: 'rgba(148, 163, 184, 0.28)'
  border-accent: 'rgba(14, 165, 233, 0.4)'
  # Inset highlights for matte glass effect
  inset-top: 'rgba(255, 255, 255, 0.04)'
  inset-bottom: 'rgba(0, 0, 0, 0.4)'
  # Text (dark)
  text-primary: '#f8fafc'
  text-secondary: '#cbd5e1'
  text-tertiary: '#94a3b8'
  text-muted: '#64748b'
  text-mono-label: '#94a3b8'
  # Semantic accents (shared dark + light)
  accent-primary: '#0ea5e9'        # electric blue
  accent-primary-bright: '#38bdf8'
  accent-secondary: '#22d3ee'      # tactical cyan
  accent-success: '#22c55e'        # signal green
  accent-warning: '#f59e0b'        # warning amber
  accent-danger: '#ec4899'         # alert magenta
  accent-info: '#a78bfa'           # purple info
  # Risk band colors for project cards
  risk-critical: '#ec4899'
  risk-high: '#f59e0b'
  risk-resource: '#22d3ee'
  risk-healthy: '#22c55e'
  # Light mode overrides
  light-bg-base: '#f6f7fb'
  light-bg-elevated: '#eceef5'
  light-bg-overlay: '#ffffff'
  light-surface: '#ffffff'
  light-surface-hover: '#f9fafe'
  light-border-subtle: 'rgba(15, 23, 42, 0.06)'
  light-border-default: 'rgba(15, 23, 42, 0.12)'
  light-text-primary: '#0f172a'
  light-text-secondary: '#475569'
  light-text-tertiary: '#64748b'
  light-text-muted: '#94a3b8'

typography:
  display:
    fontFamily: "'Lexend Exa', 'Space Grotesk', system-ui, sans-serif"
    fontWeight: 600
    letterSpacing: '-0.02em'
    fontSize: 'clamp(2.5rem, 1rem + 4vw, 4.5rem)'
    lineHeight: 1.05
  h1:
    fontFamily: "'Lexend Exa', system-ui, sans-serif"
    fontWeight: 600
    fontSize: '32px'
    lineHeight: 1.15
    letterSpacing: '-0.015em'
  h2:
    fontFamily: "'Lexend Exa', system-ui, sans-serif"
    fontWeight: 500
    fontSize: '22px'
    lineHeight: 1.25
  h3:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontWeight: 600
    fontSize: '16px'
    lineHeight: 1.35
  body:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontWeight: 400
    fontSize: '14px'
    lineHeight: 1.5
  body-small:
    fontFamily: 'Inter, system-ui, sans-serif'
    fontWeight: 400
    fontSize: '12px'
    lineHeight: 1.45
  mono-label:
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace"
    fontWeight: 500
    fontSize: '11px'
    letterSpacing: '0.12em'
    textTransform: 'uppercase'
    color: 'text-mono-label'
  mono-data:
    fontFamily: "'JetBrains Mono', monospace"
    fontWeight: 600
    fontSize: '14px'
    letterSpacing: '0.04em'
  metric-numeral:
    fontFamily: "'Lexend Exa', monospace"
    fontWeight: 600
    fontSize: '36px'
    letterSpacing: '-0.01em'
    lineHeight: 1

spacing:
  px-1: 4
  px-2: 8
  px-3: 12
  px-4: 16
  px-5: 24
  px-6: 32
  px-7: 48
  px-8: 64
  px-9: 96

radius:
  sharp: 6
  default: 12
  lg: 20
  xl: 28
  pill: 9999

shadows:
  cell: '0 1px 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.45)'
  cell-hover: '0 1px 0 rgba(255,255,255,0.06) inset, 0 14px 36px -14px rgba(0,0,0,0.55)'
  accent-glow-blue: '0 0 0 1px rgba(14,165,233,0.4), 0 12px 32px -8px rgba(14,165,233,0.35)'
  accent-glow-magenta: '0 0 0 1px rgba(236,72,153,0.4), 0 12px 32px -8px rgba(236,72,153,0.35)'

motion:
  duration-fast: 150ms
  duration-normal: 240ms
  duration-slow: 420ms
  ease-out-expo: 'cubic-bezier(0.16, 1, 0.3, 1)'
  ease-spring: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
  stagger-cells: 80ms
  patterns:
    - 'Bento cells fade-up 16px with 80ms stagger on mount'
    - 'Inputs grow focus-ring with 1px to 2px transition + cyan glow'
    - 'Primary CTAs lift 2px on hover and add accent-glow-blue shadow'
    - 'Numeric metrics tween from 0 to target on first paint (CountUp pattern)'
    - 'No parallax, no decorative motion — motion clarifies state or reveals content only'

components:
  BentoCell:
    description: 'Foundational layout primitive. A rounded matte-graphite surface with 1px subtle border and inset top highlight. NEVER uses heavy blur. Supports variants: default, elevated, accent-bordered.'
    props:
      - 'span: 1-12 columns'
      - 'rows: 1-N row spans'
      - 'variant: default | elevated | accent (blue|cyan|magenta|green|amber)'
      - 'tone: graphite | translucent (subtle 10% alpha bg) | solid'
    states:
      - 'default → hover (surface-hover, lift -2px)'
      - 'focus-within → border-accent'
      - 'pressed → surface-active'

  MonoLabel:
    description: 'HUD-grade microcopy. Uppercase, monospace, tracked +0.12em. Used for section headers, telemetry labels, status badges. Always paired with a separator dot or chevron when listing meta.'
    examples:
      - 'COMMAND_DECK'
      - '01 / IDENTITY VERIFY'
      - 'AGENT.UPTIME · 99.94%'

  MetricNode:
    description: 'Big numeric display with mono-label header and optional trend indicator (chevron + delta). Used in hero greeting cell, role workbench metric pods. Metric uses metric-numeral typography. Trend uses semantic colors.'

  TelemetryStrip:
    description: 'Horizontal strip with key-value pairs separated by hairline vertical dividers. Used for live system status (active projects, agent uptime, latest deploy). Mono labels left, mono-data values right with semantic color dot prefix.'

  AccentStripe:
    description: '2px-thick top-edge stripe inside a BentoCell, used as risk/status indicator. Color comes from semantic palette. Animated gradient sweep on hover for active items.'

  FormField:
    description: 'Ant Design Vue input wrapped with custom styling. 44px min-height for touch. Border-subtle default, border-accent on focus with 4px ring at 30% accent-primary opacity. Prefix icon slot, suffix slot for validation state.'

  PrimaryButton:
    description: 'CTA button. Gradient from accent-primary to accent-primary-bright on dark; solid accent-primary on light. 44px min-height, font-weight 600, letter-spacing +0.04em. Hover lifts 2px and adds accent-glow-blue.'

  GhostButton:
    description: 'Secondary button. Transparent background, 1px border-default, hover fills surface-hover. Used for "Use SSO", role switcher chips.'

  RoleChip:
    description: 'Pill button with mono-label text. Active state has accent border + tinted background. Used to switch PM/DEV/QA in dashboard header.'

  ProgressMeter:
    description: 'Thin 4px bar with rounded ends. Track is surface-muted, fill is gradient accent. Optional percent label in mono-data on the right.'

  AICopilotChat:
    description: 'Card showing Hermes Copilot suggestion chips and short message log. Chat input at bottom with > prefix prompt and slash command suggestions.'

antiPatterns:
  - 'NO heavy 40px+ glassmorphism blur. Use matte graphite + subtle 1px borders instead.'
  - 'NO uniform card grids — vary cell sizes intentionally (bento composition).'
  - 'NO rainbow neon — each screen uses 1-2 semantic accents max + neutrals.'
  - 'NO parallax or 3D background effects — motion must serve clarity.'
  - 'NO Lorem Ipsum — use real tactical microcopy (COMMAND_DECK, OPERATIONS LOGIN, etc).'
  - 'NO centered single-column generic auth forms — always pair with editorial side content or accent bento cells.'
  - 'NO decorative gradients on backgrounds — keep bg flat matte; gradients reserved for CTAs and accent stripes only.'

referenceProducts:
  - 'Raycast (command palette, mono labels, dark editorial density)'
  - 'Arc Browser (bento spaces, soft cells, vivid accents)'
  - 'Linear (typographic discipline, restrained color, sharp hierarchy)'
  - 'Vercel dashboards (matte surfaces, mono telemetry)'
  - 'Bloomberg Terminal (information density done well)'

accessibility:
  - 'All text meets WCAG AA contrast on both themes (verify text-primary 4.5:1 minimum on bg-base)'
  - 'Focus rings always visible (4px ring at 30% accent-primary alpha) on keyboard navigation'
  - 'Touch targets minimum 44×44px (form inputs, buttons, chips)'
  - 'Mono labels use letter-spacing for legibility at small size'
  - 'Form inputs have visible labels above field, never placeholder-as-label'
  - 'Error states use both color (magenta) AND icon AND text — never color alone'
