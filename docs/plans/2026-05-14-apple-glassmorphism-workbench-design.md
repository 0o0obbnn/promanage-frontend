# Apple Glassmorphism Workbench Redesign (Deep Graphite Glass)

> Design Specification for ProManage PM Workbench Visual Overhaul
> Date: 2026-05-14

## 1. Executive Summary

The existing ProManage PM Workbench (`PMWorkbench.vue`) and overall dashboard layout suffer from visual clutter ("kaleidoscope effect") caused by high-saturation multi-colored ambient glows (`.ambient-glows`), bright solid elevated card backgrounds, and stark accent blocks. 

This redesign transitions the entire workbench into an **Apple-grade Deep Graphite Glassmorphism** design system. The overarching theme emphasizes restraint, depth, physical glass properties ("translucent but opaque to details"), and premium industrial elegance.

## 2. Core Visual Principles

### 2.1 Complete Noise Removal
- Completely eradicate the dual-color ambient glow blurred spheres (`glow-primary` and `glow-accent`) from the background.
- Replace any high-saturation alert banners, neon borders, and bright decorative elements inside cards with subtle, low-saturation tone-on-tone indicators.

### 2.2 Deep Space Canvas
- Base Background Canvas: `#0C0D10` to `#14151B`.
- Provide a pure, ultra-dark graphite environment that serves as a quiet backdrop for AI insights.

### 2.3 Apple-Grade Optical Glass (`.cockpit-card`)
- **Background**: Translucent deep graphite matrix `rgba(20, 21, 27, 0.7)` to `rgba(26, 27, 35, 0.65)`.
- **Backdrop-Filter**: Heavy physical blur with color saturation boost `backdrop-filter: blur(28px) saturate(150%)`.
- **Borders & Reflections**: Ultra-fine translucent highlight borders `border: 1px solid rgba(255, 255, 255, 0.08)` paired with an inner white rim highlight (`box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 8px 32px rgba(0, 0, 0, 0.4)`).
- **Corner Radius**: Harmonized smooth border radius (`border-radius: 16px` to `20px`).

### 2.4 Typography & Accent Hierarchy
- **Primary Text**: Pure white `rgba(255, 255, 255, 0.95)` for maximum clarity.
- **Secondary/Meta Text**: Muted technology grey `rgba(255, 255, 255, 0.55)`.
- **Accent Glows**: Retain extreme restraint. Use a subtle cyan/blue-purple micro-glow (`var(--accent-primary)`) strictly for critical metrics or active AI states, avoiding large area fills.

## 3. Scope of Changes

### 3.1 `src/views/dashboard/index.vue`
- Clean up the global dashboard container backgrounds (`warp-tunnel-bg`, `glass-deck`, `dashboard-canvas`). Ensure it defaults to a clean, deep space dark canvas without distracting animated warp patterns or neon light bars.

### 3.2 `src/views/dashboard/components/PMWorkbench.vue`
- Strip out `.ambient-glows` DOM structure and styles.
- Overhaul `.cockpit-card` class definitions to apply the Deep Graphite Glassmorphism tokens.
- Refactor inner sections (Morning Briefing, AI Copilot, Load/Risk Matrix, Copilot Actions) to use muted dark glass sub-containers, replacing high-saturation backgrounds.
- Update cyberpunk tab headers and dual-tab switchers to match the graphite aesthetic.

## 4. Verification Plan

1. **Static Analysis**: Run `npm run type-check` and `npm run lint` to ensure zero regressions.
2. **Visual Audit**: Run local dev server via `browser_subagent` and inspect `http://localhost:3000/`. Verify that the background is deep, clean graphite and all cards display smooth blur effects with refined translucent borders.
