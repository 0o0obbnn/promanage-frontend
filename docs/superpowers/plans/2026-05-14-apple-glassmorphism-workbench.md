# Apple Glassmorphism Workbench Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Overhaul the ProManage PM Workbench and overall dashboard to implement an Apple-grade Deep Graphite Glassmorphism visual aesthetic, completely removing previous neon "kaleidoscope" noise.

**Architecture:** Strip ambient glow background DOM elements and styles. Refactor global container styles and `.cockpit-card` components to apply precise graphite translucent color matrix `rgba(20, 21, 27, 0.7)` and heavy optical blur `backdrop-filter: blur(28px) saturate(150%)` with subtle translucent borders `border: 1px solid rgba(255, 255, 255, 0.08)`.

**Tech Stack:** Vue 3.5, TypeScript 5.8, Vanilla CSS/SCSS

---

### Task 1: Dashboard Index De-noising

**Files:**
- Modify: `src/views/dashboard/index.vue:70-130`

- [ ] **Step 1: Clean up warp tunnel background opacity and glass-deck styling**

Modify `src/views/dashboard/index.vue` to significantly reduce the warp tunnel background opacity from `0.08` to `0.015` (or remove entirely) and upgrade `.glass-deck` to deep graphite glass.

```scss
.dashboard-fusion-container {
  position: relative;
  min-height: calc(100vh - var(--header-height));
  padding: var(--space-lg);
  overflow: hidden;
  background: #0C0D10; /* Pure deep graphite space canvas */
  display: flex;
  flex-direction: column;
}

.warp-tunnel-bg {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  pointer-events: none;
  z-index: 1;
  opacity: 0.015; /* Extreme restraint / de-noising */
  
  .warp-svg {
    width: 100%; height: 100%;
    .ring {
      fill: none;
      stroke: var(--accent-secondary);
      stroke-width: 1;
      stroke-dasharray: 4, 12;
      transform-origin: 500px 500px;
      &.ring-1 { animation: rotateRing 30s linear infinite; }
      &.ring-2 { animation: rotateRing 45s linear infinite reverse; }
      &.ring-3 { animation: rotateRing 65s linear infinite; }
      &.ring-4 { animation: rotateRing 90s linear infinite reverse; }
    }
    .shuttle {
      stroke: var(--accent-primary);
      stroke-width: 0.5;
      stroke-dasharray: 20, 400;
      animation: warpShuttle 4s infinite linear;
      &.shuttle-2 { animation-delay: 2s; }
    }
  }
}

@keyframes rotateRing {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes warpShuttle {
  0% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: 420; }
}

.glass-deck {
  background: rgba(20, 21, 27, 0.7);
  backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.4);
}
```

- [ ] **Step 2: Verify static compilation**

Run: `npm run type-check`
Expected: PASS

---

### Task 2: PMWorkbench Apple Glassmorphism Overhaul

**Files:**
- Modify: `src/views/dashboard/components/PMWorkbench.vue:1-887`

- [ ] **Step 1: Remove ambient-glows DOM structure from template**

In `src/views/dashboard/components/PMWorkbench.vue`, delete the `.ambient-glows` div block.

```html
<template>
  <div class="pm-cockpit-container">
    <div class="cockpit-grid">
      <!-- 左栏：项目引擎 (Project Engine) -->
      <section class="engine-section">
```

- [ ] **Step 2: Update styling rules for .ambient-glows, .cockpit-card, .alarm-banner, and .ai-dock-wrapper**

Replace styling in `src/views/dashboard/components/PMWorkbench.vue` with Deep Graphite Glassmorphism parameters.

```scss
/* ─── PM Cockpit Theme System ─── */
.pm-cockpit-container {
  position: relative;
  height: calc(100vh - var(--header-height) - 40px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  color: var(--text-primary);
  font-family: var(--font-body);
}

/* ─── Cockpit Layout Grid ─── */
.cockpit-grid {
  display: flex;
  gap: var(--space-6);
  flex: 1;
  overflow: hidden;
  position: relative;
  z-index: 1;
  padding-bottom: 70px; /* 为 AI Dock 预留空间 */
}

/* ─── 左侧项目引擎 ─── */
.engine-section {
  width: 60%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-3);
  flex-shrink: 0;
}

.header-title-wrapper {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  .title-accent-bar {
    width: 4px;
    height: 24px;
    background: var(--accent-primary);
    border-radius: var(--radius-full);
    box-shadow: var(--shadow-glow-primary);
  }
}

.section-title {
  font-family: var(--font-display);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: var(--text-primary);
  margin: 0;
  .version-badge {
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-regular);
    color: var(--text-muted);
    margin-left: var(--space-2);
    font-family: var(--font-mono);
  }
}

.action-btn-primary {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: rgba(20, 21, 27, 0.6);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: var(--accent-primary);
  padding: 6px var(--space-3);
  border-radius: var(--radius-lg);
  cursor: pointer;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  transition: all var(--duration-fast);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
  &:hover {
    background: var(--accent-primary);
    color: var(--text-inverse);
    border-color: var(--accent-primary);
    box-shadow: var(--shadow-glow-primary);
  }
}

/* ─── 项目滚动列表 ─── */
.project-cards-container {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding-right: var(--space-2);
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: var(--radius-full); }
}

/* ─── 统一的 Cockpit Card 质感 (Apple Deep Graphite Glass) ─── */
.cockpit-card {
  background: rgba(20, 21, 27, 0.7);
  backdrop-filter: blur(28px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.4);
  transition: all var(--duration-base);
  position: relative;
  overflow: hidden;
}

/* ─── 项目卡片 ─── */
.project-card {
  padding: var(--space-5);
  padding-left: var(--space-6);
  cursor: pointer;

  &:hover {
    background: rgba(26, 27, 35, 0.75);
    border-color: rgba(255, 255, 255, 0.15);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 12px 48px rgba(0, 0, 0, 0.5);
  }

  &.card-selected {
    border-color: var(--accent-primary);
    background: rgba(26, 27, 35, 0.85);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), var(--shadow-glow-primary);
  }

  &.card-critical, &.card-resource {
    border-color: rgba(236, 72, 153, 0.4);
    &:hover { border-color: var(--accent-error); }
  }
}

.card-indicator-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  transition: all var(--duration-fast);
  &.critical, &.resource { background: var(--accent-error); box-shadow: var(--shadow-glow-error); }
  &.normal { background: var(--accent-primary); }
  &.pending { background: var(--accent-warning); }
}

.card-content { display: flex; flex-direction: column; gap: var(--space-3); }

.card-meta-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.title-group {
  .project-code {
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
    display: block;
    margin-bottom: var(--space-1);
    &.critical, &.resource { color: var(--accent-error); }
    &.normal { color: var(--accent-primary); }
    &.pending { color: var(--accent-warning); }
  }
  .project-name {
    font-family: var(--font-display);
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    color: white;
    margin: 0;
  }
}

.risk-badge {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: 4px var(--space-2);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);

  &.critical, &.resource {
    background: rgba(236, 72, 153, 0.15);
    border: 1px solid rgba(236, 72, 153, 0.3);
    color: var(--accent-error);
  }
  &.normal {
    background: rgba(34, 197, 94, 0.15);
    border: 1px solid rgba(34, 197, 94, 0.3);
    color: var(--accent-primary);
  }
  &.pending {
    background: rgba(245, 158, 11, 0.15);
    border: 1px solid rgba(245, 158, 11, 0.3);
    color: var(--accent-warning);
  }
}

/* ─── 进度条 ─── */
.progress-container { display: flex; flex-direction: column; gap: var(--space-2); }
.progress-track {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.03);
  border-radius: var(--radius-full);
  overflow: hidden;
}
.progress-bar {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.6s var(--ease-out);
  &.critical, &.resource { background: var(--accent-error); box-shadow: var(--shadow-glow-error); }
  &.normal { background: var(--accent-primary); box-shadow: var(--shadow-glow-primary); }
  &.pending { background: var(--text-muted); }
}
.progress-info {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  color: var(--text-tertiary);
}

/* ─── Hermes Insight ─── */
.hermes-insight-box {
  padding: var(--space-3);
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: var(--radius-md);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  line-height: var(--line-height-base);
  .insight-brand { color: var(--accent-primary); font-weight: var(--font-weight-semibold); margin-right: var(--space-1); }
}

/* ─── 右侧行动引擎 ─── */
.action-section {
  width: 40%;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  overflow: hidden;
}

/* ─── 系统紧急警报 Banner (De-noised Apple Glass) ─── */
.alarm-banner {
  background: rgba(236, 72, 153, 0.12);
  backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid rgba(236, 72, 153, 0.3);
  border-radius: 20px;
  padding: var(--space-4);
  display: flex;
  align-items: center;
  gap: var(--space-4);
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.3);
}

.alarm-bg-watermark {
  position: absolute;
  right: -20px;
  top: -20px;
  opacity: 0.08;
  font-size: 100px;
  color: var(--accent-error);
}

.alarm-icon-box {
  width: 44px;
  height: 44px;
  background: var(--accent-error);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  animation: pulse 2s infinite;
  flex-shrink: 0;
}

.alarm-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.alarm-title {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--accent-error);
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.alarm-count-badge {
  font-size: var(--font-size-xs);
  background: var(--accent-error);
  color: white;
  padding: 2px var(--space-2);
  border-radius: var(--radius-full);
  font-family: var(--font-body);
}

.alarm-text {
  font-size: var(--font-size-xs);
  color: rgba(255, 255, 255, 0.9);
  margin: 0;
}

/* ─── 辅助滚动区域 ─── */
.action-scroll-container {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding-right: var(--space-2);
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: var(--radius-full); }
}

.action-block { display: flex; flex-direction: column; gap: var(--space-2); }

.block-header {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: 14px;
}

/* ─── 待审批事项卡片 ─── */
.approval-card {
  padding: var(--space-4);
  &:hover { background: rgba(26, 27, 35, 0.75); }
}

.approval-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-2);
}

.approval-type { font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); color: var(--accent-primary); }
.approval-author { font-size: var(--font-size-xs); color: var(--text-tertiary); }
.approval-desc { font-size: var(--font-size-sm); color: rgba(255, 255, 255, 0.9); margin: 0 0 var(--space-4); line-height: var(--line-height-base); }

.approval-btn-group { display: flex; gap: var(--space-2); }
.btn-approve {
  flex: 1;
  padding: 8px;
  background: var(--accent-primary);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
  transition: all var(--duration-fast);
  &:hover { filter: brightness(1.1); box-shadow: var(--shadow-glow-primary); }
  &:active { transform: scale(0.95); }
}

.btn-reject {
  flex: 1;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-md);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  cursor: pointer;
  transition: all var(--duration-fast);
  &:hover { background: rgba(255, 255, 255, 0.1); color: white; }
  &:active { transform: scale(0.95); }
}

/* ─── 日程时间线 ─── */
.timeline-container {
  position: relative;
  padding-left: var(--space-6);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);

  &::before {
    content: '';
    position: absolute;
    left: 8px;
    top: 8px;
    bottom: 8px;
    width: 2px;
    background: rgba(255, 255, 255, 0.1);
  }
}

.timeline-node { position: relative; }

.timeline-dot {
  position: absolute;
  left: -20px;
  top: 8px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--text-muted);
  z-index: 2;

  .active & {
    background: var(--accent-primary);
    box-shadow: var(--shadow-glow-primary);
  }
}

.timeline-card {
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background: rgba(20, 21, 27, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.08);

  &.active {
    background: rgba(34, 197, 94, 0.15);
    border-color: rgba(34, 197, 94, 0.3);
  }
  &.upcoming { opacity: 0.6; }
}

.timeline-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-1);
}

.time-slot { font-family: var(--font-mono); font-size: var(--font-size-xs); color: var(--accent-primary); .upcoming & { color: var(--text-tertiary); } }
.status-pulse { display: flex; align-items: center; gap: var(--space-1); font-size: var(--font-size-xs); color: var(--accent-primary); font-family: var(--font-mono); }
.pulse-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent-success); animation: pulse 2s infinite; }

.timeline-title { font-size: var(--font-size-sm); font-weight: var(--font-weight-bold); color: white; margin: 0 0 var(--space-1); }
.timeline-location { font-size: var(--font-size-xs); color: var(--text-tertiary); margin: 0 0 var(--space-2); }

.btn-join {
  width: 100%;
  padding: 6px;
  background: var(--accent-primary);
  color: var(--text-inverse);
  border: none;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  &:hover { filter: brightness(1.1); box-shadow: var(--shadow-glow-primary); }
}

/* ─── 核心任务流 Checklist ─── */
.checklist-card {
  padding: var(--space-4);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.checklist-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  cursor: pointer;
  &:hover .checklist-text { color: var(--accent-primary); }
  &.completed .checklist-text { color: var(--text-muted); text-decoration: line-through; }
}

.checklist-checkbox {
  width: 18px;
  height: 18px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: transparent;
  appearance: none;
  cursor: pointer;
  position: relative;
  flex-shrink: 0;
  transition: all var(--duration-fast);

  &:checked {
    background: var(--accent-primary);
    border-color: var(--accent-primary);
    &::after {
      content: '✓';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: var(--text-inverse);
      font-size: 12px;
      font-weight: bold;
    }
  }
}

.checklist-text { font-size: var(--font-size-sm); color: rgba(255, 255, 255, 0.9); transition: color var(--duration-fast); }

/* ─── 底部 AI 助手 Dock (De-noised Apple Glass) ─── */
.ai-dock-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: var(--space-4);
  display: flex;
  justify-content: center;
  z-index: 20;
}

.ai-dock-wrapper {
  width: 100%;
  max-width: 760px;
  background: rgba(20, 21, 27, 0.75);
  backdrop-filter: blur(28px) saturate(150%);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-full);
  padding: 6px var(--space-4);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 12px 40px rgba(0, 0, 0, 0.5);
  transition: all var(--duration-base);

  &:focus-within {
    border-color: var(--accent-primary);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), var(--shadow-glow-primary);
  }
}

.ai-robot-icon { font-size: 24px; color: var(--accent-primary); }

.ai-input-field {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  font-size: var(--font-size-sm);
  color: white;
  padding: var(--space-2) 0;
  font-family: var(--font-body);
  &::placeholder { color: var(--text-tertiary); }
}

.btn-mic {
  background: none;
  border: none;
  cursor: pointer;
  padding: var(--space-1);
  font-size: 20px;
  color: var(--text-muted);
  transition: color var(--duration-fast);
  &:hover { color: var(--accent-primary); }
}

.btn-send {
  background: var(--accent-primary);
  color: var(--text-inverse);
  border: none;
  padding: 8px var(--space-3);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all var(--duration-fast);
  font-size: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  &:hover { filter: brightness(1.1); box-shadow: var(--shadow-glow-primary); }
  &:active { transform: scale(0.95); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.2); }
}

@media (max-width: 1100px) {
  .cockpit-grid { flex-direction: column; overflow-y: auto; }
  .engine-section, .action-section { width: 100%; }
}
```

- [ ] **Step 3: Build verification**

Run: `npm run type-check && npm run lint`
Expected: PASS

---

### Task 3: Final Visual Audit

- [ ] **Step 1: Run local dev server and audit UI**

Run `npm run dev` and launch `browser_subagent` to verify `http://localhost:3000/`. Confirm that the kaleidoscope background is completely eliminated and replaced by an elegant, dark graphite glassmorphism interface.

- [ ] **Step 2: Commit changes**

```bash
git add src/views/dashboard/index.vue src/views/dashboard/components/PMWorkbench.vue
git commit -m "style: overhaul workbench to apple deep graphite glassmorphism"
```
