# Login Page V2 Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the login page into a high-fidelity "Digital Outpost" with a 3D-effect Kanban background, glassmorphism UI, and immersive micro-interactions.

**Architecture:** Refactor `Login.vue` structure into a split narrative layout. Use CSS-only 3D transforms for the background and SCSS for complex glassmorphism effects. Maintain branding consistency through designated CSS variables.

**Tech Stack:** Vue 3, Ant Design Vue, SCSS, Backdrop-filter, CSS 3D Transforms.

---

### Task 1: Environment & Style Foundation

**Files:**
- Modify: `src/assets/styles/variables.scss` (or equivalent theme file)
- Modify: `src/views/auth/Login.vue`

- [ ] **Step 1: Add new visual tokens to SCSS variables**

If `variables.scss` exists, add the new tactical palette.

```scss
// In src/assets/styles/variables.scss (create if not exist)
$deep-space: #020617;
$electric-blue: #0ea5e9;
$tactical-cyan: #22d3ee;
$glass-surface: rgba(15, 23, 42, 0.6);
$glass-border: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(56, 189, 248, 0.3));
```

- [ ] **Step 2: Import Inter, Lexend Exa and JetBrains Mono fonts**

Ensure fonts are available in `index.html` or main CSS.

- [ ] **Step 3: Commit**

```bash
git add src/assets/styles/variables.scss
git commit -m "style: add tactical design tokens for login v2"
```

---

### Task 2: Structural Refactoring of Login.vue

**Files:**
- Modify: `src/views/auth/Login.vue`

- [ ] **Step 1: Update Template Structure**

Replace the current template with the new "Visual Outpost" vs "Command Center" structure.

```vue
<template>
  <div class="login-wrapper v2-outpost">
    <!-- Visual Outpost (Left) -->
    <div class="login-visual">
      <div class="visual-bg-container">
        <!-- 3D Kanban Slice Placeholder -->
        <div class="kanban-slice-3d">
          <div v-for="i in 5" :key="i" class="kanban-column-ghost">
            <div v-for="j in 3" :key="j" class="kanban-card-ghost"></div>
          </div>
        </div>
      </div>
      
      <div class="visual-content">
        <div class="logo-area">
          <img src="/logo.svg" alt="Logo" class="pulse-logo" />
          <span class="brand-text">ProManage</span>
        </div>
        <h1 class="display-title">INITIATE<br/>PROTOCOL</h1>
        <div class="system-status-panel">
          <div class="status-item" :class="{ 'active': statusIndex >= 0 }">
            <span class="status-code">CLUSTER_MOUNTED</span>
            <check-outlined v-if="statusIndex >= 0" />
          </div>
          <div class="status-item" :class="{ 'active': statusIndex >= 1 }">
            <span class="status-code">HERMES_CORE_ONLINE</span>
            <check-outlined v-if="statusIndex >= 1" />
          </div>
          <div class="status-item" :class="{ 'active': statusIndex >= 2 }">
            <span class="status-code">AUDIT_LINK_ENCRYPTED</span>
            <check-outlined v-if="statusIndex >= 2" />
          </div>
        </div>
      </div>
    </div>

    <!-- Command Center (Right) -->
    <div class="login-form-container">
      <div class="login-card glass-panel">
        <!-- Existing form structure adapted to new style -->
      </div>
    </div>
  </div>
</template>
```

- [ ] **Step 2: Commit**

```bash
git commit -am "refactor: restructure Login.vue for V2 layout"
```

---

### Task 3: 3D Kanban Visual Background Implementation

**Files:**
- Modify: `src/views/auth/Login.vue` (Styles)

- [ ] **Step 1: Implement CSS 3D Kanban Slice**

Use `perspective` and `rotateY` to create the 3D depth.

```scss
.visual-bg-container {
  perspective: 1000px;
  overflow: hidden;
  
  .kanban-slice-3d {
    transform: rotateY(-20deg) rotateX(5deg) translateZ(-100px);
    display: flex;
    gap: 20px;
    opacity: 0.3;
    
    .kanban-column-ghost {
      width: 200px;
      background: rgba(255, 255, 255, 0.05);
      padding: 10px;
      border-radius: 8px;
    }
  }
}
```

- [ ] **Step 2: Add Mouse Parallax Logic**

```typescript
const parallaxStyle = ref({ transform: 'rotateY(-20deg) rotateX(5deg)' })
const handleMouseMove = (e: MouseEvent) => {
  const x = (e.clientX / window.innerWidth - 0.5) * 10
  const y = (e.clientY / window.innerHeight - 0.5) * 10
  parallaxStyle.value.transform = `rotateY(${-20 + x}deg) rotateX(${5 + y}deg)`
}
```

- [ ] **Step 3: Commit**

```bash
git commit -am "feat: implement 3D kanban background with parallax"
```

---

### Task 4: System Ready Scan Animation

**Files:**
- Modify: `src/views/auth/Login.vue` (Script & Styles)

- [ ] **Step 1: Implement statusIndex increment logic**

```typescript
const statusIndex = ref(-1)
onMounted(() => {
  const timer = setInterval(() => {
    if (statusIndex.value < 2) {
      statusIndex.value++
    } else {
      clearInterval(timer)
    }
  }, 600)
})
```

- [ ] **Step 2: Commit**

```bash
git commit -am "feat: add system ready scan animation"
```

---

### Task 5: Glassmorphism & Tactical Styling

**Files:**
- Modify: `src/views/auth/Login.vue` (Styles)

- [ ] **Step 1: Implement Glass Panel styling**

```scss
.glass-panel {
  background: rgba(15, 23, 42, 0.6);
  backdrop-filter: blur(40px);
  border: 1px solid transparent;
  border-image: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(56, 189, 248, 0.3)) 1;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}
```

- [ ] **Step 2: Update Input & Button styles**

Apply "Scanner Focus" and "Pressure Sensitivity".

- [ ] **Step 3: Commit**

```bash
git commit -am "style: apply high-fidelity glassmorphism and tactical themes"
```

---

### Task 6: Final Polish & Verification

**Files:**
- Modify: `src/views/auth/Login.vue`

- [ ] **Step 1: Responsive adjustments for Mobile**

- [ ] **Step 2: Verify Login functionality**

Ensure the form still works, validation is active, and error messages show correctly in the new layout.

- [ ] **Step 3: Final Commit**

```bash
git commit -am "chore: finalize login v2 optimization with responsive fixes"
```
