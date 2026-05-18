# CommandPalette Bento + Token Step C Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship CommandPalette Bento 2-zone redesign and clear remaining `--bg-*` / `--border-*` legacy token refs from 13 production files.

**Architecture:** Two independent workstreams that can run in parallel. Workstream A rewrites `src/components/common/CommandPalette.vue` to a 2-zone Bento layout with tactical editorial visual voice (mono labels, corner-ticks, monodot kbd separators). Workstream B is a mechanical 7-pair grep-replace pass over 13 files, leaving `variables.scss` aliases intact.

**Tech Stack:** Vue 3 SFC (`<script setup lang="ts">`), SCSS modules, vitest, vue-tsc, ant-design-vue, pinia (agentStore).

**Reference spec:** `docs/superpowers/specs/2026-05-18-commandpalette-bento-design.md`

---

## File Structure

| Workstream | File | Responsibility |
| :--- | :--- | :--- |
| A | `src/components/common/CommandPalette.vue` | Bento 2-zone layout + tactical styling (single SFC, full rewrite of `<template>` + `<style>`, light `<script setup>` additions) |
| A | `src/components/common/__tests__/CommandPalette.test.ts` | New behavioral tests covering open/close, mode switch, navigation, enter execution |
| B | `src/assets/styles/global.scss` | 18 legacy refs → canonical surface/outline |
| B | `src/views/dashboard/components/PMWorkbench.vue` | 16 refs |
| B | `src/views/change/index.vue` | 12 refs |
| B | `src/components/common/CommandPalette.vue` (only if not overlapped with A — see "Dependency note" below) | 9 refs |
| B | `src/components/business/ProjectCard.vue` | 8 refs |
| B | 8 other files (DevWorkbench, QAWorkbench, dashboard/index, settings/index, project/Detail, test/QaHeader, user/Profile, GenerativeView, BaseCard) | remaining ~31 refs |

**Dependency note:** CommandPalette.vue is touched by both workstreams. Workstream A's full rewrite already eliminates all `--bg-*` / `--border-*` refs (per spec §3.5), so Workstream B SKIPS that file. Subagent B verifies via grep after A completes — or, if dispatched truly parallel, treats Workstream A as authoritative for that file.

---

## Workstream A — CommandPalette Bento

### Task A1: Write failing behavioral tests

**Files:**
- Create: `src/components/common/__tests__/CommandPalette.test.ts`

- [ ] **Step 1: Write the failing test file**

```typescript
import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createRouter, createMemoryHistory } from 'vue-router'
import CommandPalette from '../CommandPalette.vue'

const routes = [
  { path: '/', component: { template: '<div/>' } },
  { path: '/dashboard', component: { template: '<div/>' } },
  { path: '/tasks', component: { template: '<div/>' } },
]

function makeRouter() {
  return createRouter({ history: createMemoryHistory(), routes })
}

async function mountPalette() {
  setActivePinia(createPinia())
  const router = makeRouter()
  await router.push('/tasks')
  await router.isReady()
  const wrapper = mount(CommandPalette, {
    global: {
      plugins: [router],
      stubs: { Teleport: true, Transition: false },
    },
  })
  return { wrapper, router }
}

describe('CommandPalette', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('is hidden by default', async () => {
    const { wrapper } = await mountPalette()
    expect(wrapper.find('.command-palette').exists()).toBe(false)
  })

  it('opens via exposed open() and renders both Bento zones', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    expect(wrapper.find('.command-palette').exists()).toBe(true)
    expect(wrapper.find('.bento-main').exists()).toBe(true)
    expect(wrapper.find('.bento-side').exists()).toBe(true)
    expect(wrapper.find('.bento-footer').exists()).toBe(true)
  })

  it('toggles mode via Tab key', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    expect(wrapper.find('.command-palette').classes()).toContain('mode-command')
    const evt = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true })
    document.dispatchEvent(evt)
    await flushPromises()
    expect(wrapper.find('.command-palette').classes()).toContain('mode-agent')
  })

  it('shows ⌘K hint in header strip', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    expect(wrapper.text()).toMatch(/⌘K|Cmd \+ K|⌘ K/)
  })

  it('renders all six command rows with monodot shortcut format', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    const rows = wrapper.findAll('.command-row')
    expect(rows.length).toBe(6)
    expect(wrapper.text()).toContain('G·D')
  })

  it('closes on Escape', async () => {
    const { wrapper } = await mountPalette()
    ;(wrapper.vm as any).open()
    await flushPromises()
    const evt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    document.dispatchEvent(evt)
    await flushPromises()
    expect(wrapper.find('.command-palette').exists()).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to confirm failure**

Run: `npm run test:run -- src/components/common/__tests__/CommandPalette.test.ts`
Expected: all 6 tests FAIL (`.bento-main`, `.bento-side`, `.bento-footer`, `.command-row`, `G·D` do not exist yet). The "is hidden by default" test should PASS (existing behavior).

### Task A2: Rewrite CommandPalette `<template>` to Bento 2-zone

**Files:**
- Modify: `src/components/common/CommandPalette.vue` (whole `<template>` block, lines 148-221)

- [ ] **Step 1: Replace the `<template>` block**

Replace the entire `<template>...</template>` (lines 148-221 in current file) with:

```html
<template>
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="visible"
        class="command-palette-overlay"
        @click="close"
      >
        <div
          class="command-palette"
          :class="[`mode-${mode}`]"
          role="dialog"
          aria-label="Command palette"
          aria-modal="true"
          @click.stop
        >
          <!-- Corner ticks (decorative) -->
          <span class="corner corner--tl" aria-hidden="true"></span>
          <span class="corner corner--tr" aria-hidden="true"></span>
          <span class="corner corner--bl" aria-hidden="true"></span>
          <span class="corner corner--br" aria-hidden="true"></span>

          <!-- Header strip -->
          <div class="bento-header" :class="{ 'ai-active': mode === 'agent' }">
            <span class="header-caret" @click="toggleMode" aria-hidden="true">
              <ThunderboltOutlined v-if="mode === 'agent'" class="ai-sparkle" />
              <CodeOutlined v-else />
            </span>
            <input
              ref="inputRef"
              v-model="query"
              class="header-input"
              :placeholder="mode === 'command' ? '搜索命令或导航 · Tab 切换 AI' : '告诉 Agent 你的需求 · Tab 切换普通'"
              :aria-label="mode === 'command' ? '搜索命令' : '与 Agent 对话'"
              @keydown="onKeydown"
            >
            <div
              class="mode-tabs"
              role="tablist"
              aria-label="Palette mode"
            >
              <button
                type="button"
                class="mode-tab"
                :class="{ 'mode-tab--active': mode === 'command' }"
                role="tab"
                :aria-selected="mode === 'command'"
                @click="mode = 'command'"
              >Cmd</button>
              <button
                type="button"
                class="mode-tab"
                :class="{ 'mode-tab--active': mode === 'agent' }"
                role="tab"
                :aria-selected="mode === 'agent'"
                @click="mode = 'agent'"
              >Agent</button>
            </div>
            <kbd class="header-kbd">⌘K</kbd>
          </div>

          <!-- Bento body -->
          <div class="bento-body">
            <!-- Main column -->
            <div class="bento-main">
              <span class="section-label">· {{ mode === 'command' ? 'COMMANDS' : 'CHAT' }}</span>

              <div v-if="mode === 'command'" class="command-list" role="listbox" aria-label="Available commands">
                <div
                  v-for="(cmd, i) in filtered"
                  :key="cmd.id"
                  class="command-row"
                  :class="{ 'command-row--selected': i === selectedIndex }"
                  role="option"
                  :aria-selected="i === selectedIndex"
                  @click="execute(cmd)"
                  @mouseenter="selectedIndex = i"
                >
                  <span class="row-glyph" aria-hidden="true">◆</span>
                  <span class="row-name">{{ cmd.name }}</span>
                  <kbd v-if="cmd.shortcut" class="row-kbd">{{ formatShortcut(cmd.shortcut) }}</kbd>
                </div>
                <div v-if="filtered.length === 0" class="command-empty">
                  未找到匹配命令
                </div>
              </div>

              <div v-else ref="chatContainerRef" class="agent-stream">
                <div v-if="agentStore.chatHistory.length === 0" class="agent-empty">
                  <ThunderboltOutlined class="agent-empty__icon" />
                  <h3 class="agent-empty__title">我是 ProManage Agent</h3>
                  <p class="agent-empty__hint">试着问问下面这些</p>
                </div>
                <div v-else class="agent-messages">
                  <GenerativeView
                    v-for="msg in agentStore.chatHistory"
                    :key="msg.id"
                    :message="msg"
                  />
                  <div v-if="agentStore.isThinking" class="agent-thinking" aria-live="polite">
                    <span class="dot"></span>
                    <span class="dot"></span>
                    <span class="dot"></span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Side column -->
            <aside class="bento-side" aria-label="Context and tips">
              <div class="side-tile">
                <span class="section-label">· CONTEXT</span>
                <div class="side-tile__body">
                  <code class="side-route">{{ route.path }}</code>
                  <span class="side-meta">{{ contextSummary }}</span>
                </div>
              </div>
              <div class="side-tile">
                <span class="section-label">· {{ mode === 'agent' && agentStore.chatHistory.length > 0 ? 'RECENT' : 'AGENT TIP' }}</span>
                <div class="side-tile__body">
                  <button
                    v-for="(prompt, idx) in sidePrompts"
                    :key="idx"
                    type="button"
                    class="side-prompt"
                    @click="usePrompt(prompt)"
                  >{{ prompt }}</button>
                </div>
              </div>
            </aside>
          </div>

          <!-- Footer strip -->
          <div class="bento-footer">
            <span class="footer-hint"><kbd>↹</kbd> Tab · {{ mode === 'command' ? 'Agent' : 'Cmd' }}</span>
            <span v-if="mode === 'command'" class="footer-hint"><kbd>↑↓</kbd> Select</span>
            <span class="footer-hint"><kbd>⏎</kbd> {{ mode === 'command' ? 'Run' : 'Send' }}</span>
            <span class="footer-hint"><kbd>ESC</kbd> Close</span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
```

### Task A3: Extend `<script setup>` with helpers

**Files:**
- Modify: `src/components/common/CommandPalette.vue` (script block)

- [ ] **Step 1: Add `formatShortcut`, `contextSummary`, `sidePrompts`, `usePrompt` to `<script setup>`**

Locate the `<script setup>` block (lines 1-146) and add the following BEFORE `function open()`:

```typescript
function formatShortcut(s: string): string {
  return s.replace(/\s+/g, '·')
}

const contextSummary = computed(() => {
  const seg = route.path.split('/')[1] || 'root'
  const map: Record<string, string> = {
    dashboard: '指挥甲板 · OPS',
    projects: '项目矩阵 · PROJ',
    tasks: '任务流 · TASKS',
    test: '缺陷雷达 · QA',
    documents: '文档库 · DOC',
    changes: '资源沙盘 · CHG',
    root: '主页',
  }
  return map[seg] ?? seg.toUpperCase()
})

const staticTips = [
  '本周风险摘要',
  '今日待办指派',
  '当前阻塞列表',
]

const sidePrompts = computed<string[]>(() => {
  if (mode.value === 'agent' && agentStore.chatHistory.length > 0) {
    return agentStore.chatHistory
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => m.content.slice(0, 28))
      .reverse()
  }
  return staticTips
})

function usePrompt(prompt: string) {
  query.value = prompt
  if (mode.value === 'command') {
    selectedIndex.value = 0
  } else {
    nextTick(() => inputRef.value?.focus())
  }
}
```

Confirm `route` is already imported (line 22 in original: `const route = useRoute()`).

- [ ] **Step 2: Verify that `m.role` / `m.content` exist on agent chat history items**

Run: `grep -n "interface.*Message\|type.*Message\|role:\|content:" src/stores/modules/agent.ts | head`

If `m.role` or `m.content` field names differ, adapt the `.filter((m) => m.role === 'user')` predicate and `.map((m) => m.content...)` accordingly to match the actual chat-history item shape. Document any rename in the commit.

### Task A4: Rewrite the `<style scoped lang="scss">` block

**Files:**
- Modify: `src/components/common/CommandPalette.vue` (style block, lines 223-484 in current file)

- [ ] **Step 1: Replace the entire `<style>` block**

```scss
<style scoped lang="scss">
.command-palette-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.78);
  backdrop-filter: blur(4px);
  z-index: var(--z-modal);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 14vh;
}

.command-palette {
  position: relative;
  width: 720px;
  max-width: 92vw;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: 4px;
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.45),
    0 0 0 1px rgba(255, 255, 255, 0.02) inset;
  overflow: hidden;
  font-family: var(--font-body);
  transition: border-color var(--duration-base) var(--ease-out);

  &.mode-agent {
    border-color: var(--primary);
    box-shadow:
      0 0 0 1px var(--primary),
      0 24px 64px rgba(0, 0, 0, 0.5),
      0 0 24px rgba(14, 165, 233, 0.18);
  }
}

/* Corner ticks */
.corner {
  position: absolute;
  width: 10px;
  height: 10px;
  pointer-events: none;
  opacity: 0.55;

  &::before,
  &::after {
    content: '';
    position: absolute;
    background: var(--primary);
  }

  &::before { width: 100%; height: 1px; }
  &::after  { width: 1px;  height: 100%; }

  &--tl { top: 6px;    left: 6px;    &::before { top: 0;     left: 0; } &::after { top: 0;     left: 0; } }
  &--tr { top: 6px;    right: 6px;   &::before { top: 0;     right: 0;} &::after { top: 0;     right: 0;} }
  &--bl { bottom: 6px; left: 6px;    &::before { bottom: 0;  left: 0; } &::after { bottom: 0;  left: 0; } }
  &--br { bottom: 6px; right: 6px;   &::before { bottom: 0;  right: 0;} &::after { bottom: 0;  right: 0;} }
}

/* Header strip */
.bento-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--outline-variant);
  background: var(--surface-container-lowest);
  transition: background var(--duration-base);

  &.ai-active {
    background: linear-gradient(
      to right,
      rgba(99, 102, 241, 0.06),
      transparent 60%
    );
  }
}

.header-caret {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  font-size: 16px;
  color: var(--text-muted);
  cursor: pointer;
  transition: color var(--duration-fast);

  &:hover { color: var(--text-primary); }

  .ai-sparkle {
    color: var(--primary);
    animation: cp-pulse 2s infinite ease-in-out;
  }
}

@keyframes cp-pulse {
  0%, 100% { transform: scale(1);   opacity: 1; }
  50%      { transform: scale(1.12); opacity: 0.8; }
}

.header-input {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 15px;
  font-family: var(--font-body);
  outline: none;

  &::placeholder {
    color: var(--text-tertiary);
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
}

.mode-tabs {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: 4px;
}

.mode-tab {
  font-family: var(--font-mono-label);
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
  background: transparent;
  border: 1px solid transparent;
  padding: 3px 10px;
  border-radius: 2px;
  cursor: pointer;
  transition:
    color var(--duration-fast) var(--ease-out),
    background var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);

  &:hover { color: var(--text-primary); }

  &--active {
    color: var(--primary);
    background: rgba(14, 165, 233, 0.1);
    border-color: rgba(14, 165, 233, 0.25);
    box-shadow: 0 0 10px rgba(14, 165, 233, 0.35);
  }
}

.header-kbd {
  font-family: var(--font-mono-data);
  font-size: 10px;
  letter-spacing: 0.08em;
  padding: 3px 7px;
  border-radius: 3px;
  background: var(--surface-container);
  color: var(--text-tertiary);
  border: 1px solid var(--outline-variant);
}

/* Bento body */
.bento-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  min-height: 320px;
  max-height: 60vh;
}

.bento-main {
  display: flex;
  flex-direction: column;
  padding: 16px 18px;
  border-right: 1px solid var(--outline-variant);
  overflow: hidden;

  .section-label {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--text-muted);
    text-transform: uppercase;
    padding-bottom: 10px;
  }
}

.command-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.command-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 9px 12px;
  border-radius: 3px;
  cursor: pointer;
  transition: all var(--duration-instant) var(--ease-out);
  border-right: 2px solid transparent;

  .row-glyph {
    color: var(--text-muted);
    font-size: 9px;
    width: 12px;
    text-align: center;
  }

  .row-name {
    flex: 1;
    color: var(--text-secondary);
    font-size: 13px;
  }

  .row-kbd {
    font-family: var(--font-mono-data);
    font-size: 10px;
    letter-spacing: 0.08em;
    padding: 2px 7px;
    border-radius: 3px;
    background: var(--surface-container-lowest);
    color: var(--text-muted);
    border: 1px solid var(--outline-variant);
  }

  &:hover,
  &--selected {
    background: var(--surface-container);

    .row-glyph,
    .row-name { color: var(--text-primary); }
  }

  &--selected {
    background: rgba(14, 165, 233, 0.08);
    border-right-color: var(--primary);

    .row-glyph { color: var(--primary); }
  }
}

.command-empty {
  padding: 32px 12px;
  text-align: center;
  color: var(--text-muted);
  font-family: var(--font-mono-label);
  font-size: 11px;
  letter-spacing: 0.1em;
}

/* Agent column */
.agent-stream {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.agent-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px 12px;

  &__icon {
    font-size: 36px;
    color: var(--primary);
    opacity: 0.7;
    margin-bottom: 12px;
  }

  &__title {
    margin: 0 0 6px;
    font-size: 14px;
    color: var(--text-primary);
    font-family: var(--font-mono-label);
    letter-spacing: 0.06em;
  }

  &__hint {
    margin: 0;
    font-size: 12px;
    color: var(--text-muted);
  }
}

.agent-messages {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.agent-thinking {
  display: inline-flex;
  gap: 4px;
  padding: 8px 14px;
  margin-left: 32px;

  .dot {
    width: 6px;
    height: 6px;
    background: var(--primary);
    border-radius: 50%;
    animation: cp-typing 1.4s infinite ease-in-out both;
  }
  .dot:nth-child(1) { animation-delay: -0.32s; }
  .dot:nth-child(2) { animation-delay: -0.16s; }
}

@keyframes cp-typing {
  0%, 80%, 100% { transform: scale(0); }
  40%           { transform: scale(1); }
}

/* Side column */
.bento-side {
  display: flex;
  flex-direction: column;
  gap: 0;
  background: var(--surface-container-lowest);
}

.side-tile {
  padding: 16px 18px;
  border-bottom: 1px solid var(--outline-variant);
  display: flex;
  flex-direction: column;
  gap: 10px;

  &:last-child {
    border-bottom: none;
    flex: 1;
  }

  .section-label {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
}

.side-route {
  font-family: var(--font-mono-data);
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  padding: 4px 8px;
  border-radius: 3px;
  align-self: flex-start;
}

.side-meta {
  font-size: 11px;
  color: var(--text-muted);
  font-family: var(--font-mono-label);
  letter-spacing: 0.08em;
}

.side-prompt {
  text-align: left;
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  padding: 7px 10px;
  border-radius: 3px;
  cursor: pointer;
  transition:
    color var(--duration-fast),
    border-color var(--duration-fast),
    transform var(--duration-fast);

  &:hover {
    color: var(--primary);
    border-color: rgba(14, 165, 233, 0.4);
    transform: translateX(2px);
  }
}

/* Footer strip */
.bento-footer {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 8px 20px;
  border-top: 1px solid var(--outline-variant);
  background: var(--surface-container-lowest);
  font-family: var(--font-mono-label);
  font-size: 10px;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  text-transform: uppercase;
}

.footer-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;

  kbd {
    font-family: var(--font-mono-data);
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
    color: var(--text-tertiary);
    padding: 1px 5px;
    border-radius: 2px;
    font-size: 10px;
  }
}

/* Mode-swap fade on main column only */
.command-list,
.agent-stream {
  animation: cp-fade-in 200ms var(--ease-out);
}

@keyframes cp-fade-in {
  from { opacity: 0; transform: translateY(2px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Modal enter/leave */
.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--duration-fast) var(--ease-out);
}
.fade-enter-from,
.fade-leave-to { opacity: 0; }
</style>
```

### Task A5: Run tests, type-check, and lint

- [ ] **Step 1: Run the CommandPalette tests**

Run: `npm run test:run -- src/components/common/__tests__/CommandPalette.test.ts`
Expected: all 6 tests PASS.

- [ ] **Step 2: Run full test suite**

Run: `npm run test:run`
Expected: all 409+ tests still pass (the 6 new tests bring it to 415+).

- [ ] **Step 3: Run type-check**

Run: `npm run type-check`
Expected: zero errors.

- [ ] **Step 4: Run lint**

Run: `npm run lint`
Expected: zero errors.

- [ ] **Step 5: Manual smoke check (if reviewing locally)**

If the engineer is local, run `npm run dev` and verify:
- `Cmd+K` opens the palette
- 2-zone layout visible: list on left, two stacked tiles on right
- Corner ticks visible at all 4 corners
- `Tab` swaps left column to chat with side tiles unchanged
- `↑↓` highlights rows in command mode
- `Enter` navigates and closes
- `Escape` closes

### Task A6: Stage and commit Workstream A

- [ ] **Step 1: Stage and commit**

```bash
git add src/components/common/CommandPalette.vue \
        src/components/common/__tests__/CommandPalette.test.ts
git commit -m "feat(palette): rewrite CommandPalette to Bento 2-zone tactical layout"
```

---

## Workstream B — Token Step C Cleanup

### Task B1: Pre-flight grep snapshot

- [ ] **Step 1: Capture the starting count**

Run: `grep -rn "var(--bg-\|var(--border-" src/ | grep -v "variables.scss" | grep -v "\.bak" | wc -l`
Expected: a number around 158-176 (depends on whether Workstream A has landed first; if A landed, the CommandPalette refs are already gone).

### Task B2: Mechanical replacements per file

**Replacement table (apply with `Edit` `replace_all: true` for each pair, per file):**

| Old | New |
| :--- | :--- |
| `var(--bg-primary)` | `var(--surface-container-lowest)` |
| `var(--bg-secondary)` | `var(--surface)` |
| `var(--bg-tertiary)` | `var(--surface-container)` |
| `var(--bg-elevated)` | `var(--surface-container-high)` |
| `var(--border-subtle)` | `var(--outline-variant)` |
| `var(--border-default)` | `var(--outline-variant)` |
| `var(--border-strong)` | `var(--outline)` |

**Target files (skip if already absent — Workstream A may have cleared CommandPalette.vue):**

1. `src/assets/styles/global.scss`
2. `src/views/dashboard/components/PMWorkbench.vue`
3. `src/views/dashboard/components/DevWorkbench.vue`
4. `src/views/dashboard/components/QAWorkbench.vue`
5. `src/views/dashboard/index.vue`
6. `src/views/change/index.vue`
7. `src/views/settings/index.vue`
8. `src/views/project/Detail.vue`
9. `src/views/test/components/QaHeader.vue`
10. `src/views/user/Profile.vue`
11. `src/components/business/ProjectCard.vue`
12. `src/components/agent/GenerativeView.vue`
13. `src/components/ui/BaseCard.vue`

**Files to NOT touch:**
- `src/assets/styles/variables.scss` — these aliases are intentionally kept
- `*.bak` files — historical snapshots, ignore

- [ ] **Step 1: Apply all 7 replacements to each of the 13 files**

For each file, use the `Edit` tool with `replace_all: true` for each of the 7 mappings above. Process files one at a time. Sample first-pass:

```
file: src/components/ui/BaseCard.vue
- Edit replace_all: var(--bg-secondary) → var(--surface)
- Edit replace_all: var(--border-subtle) → var(--outline-variant)
- Edit replace_all: var(--border-default) → var(--outline-variant)
```

If a file does not contain a particular old string, the Edit call will fail — that is OK; skip and continue to the next mapping.

- [ ] **Step 2: After each file, run type-check**

Run: `npm run type-check`
Expected: zero errors.

- [ ] **Step 3: After all 13 files, run full grep guard**

Run: `grep -rn "var(--bg-\|var(--border-" src/ | grep -v "variables.scss" | grep -v "\.bak"`
Expected: empty output (no matches).

If output is non-empty, repeat Step 1 on the remaining files.

### Task B3: Run tests and lint

- [ ] **Step 1: Run full test suite**

Run: `npm run test:run`
Expected: 409 tests pass (or 415+ if Workstream A landed).

- [ ] **Step 2: Run lint**

Run: `npm run lint`
Expected: zero errors.

### Task B4: Commit Workstream B

- [ ] **Step 1: Stage and commit**

```bash
git add src/assets/styles/global.scss \
        src/views/dashboard/components/PMWorkbench.vue \
        src/views/dashboard/components/DevWorkbench.vue \
        src/views/dashboard/components/QAWorkbench.vue \
        src/views/dashboard/index.vue \
        src/views/change/index.vue \
        src/views/settings/index.vue \
        src/views/project/Detail.vue \
        src/views/test/components/QaHeader.vue \
        src/views/user/Profile.vue \
        src/components/business/ProjectCard.vue \
        src/components/agent/GenerativeView.vue \
        src/components/ui/BaseCard.vue
git commit -m "refactor(tokens): replace --bg-*/--border-* with canonical --surface-*/--outline*"
```

---

## Final Verification (main session, after both workstreams complete)

- [ ] **Step 1: Run grep guard for canonical-only refs**

Run: `grep -rn "var(--bg-\|var(--border-" src/ | grep -v "variables.scss" | grep -v "\.bak"`
Expected: empty.

- [ ] **Step 2: Run full pipeline**

Run: `npm run type-check && npm run lint && npm run test:run`
Expected: all green.

- [ ] **Step 3: Visual smoke (optional, if dev server available)**

Run: `npm run dev`
Open:
- `/dashboard` — confirm no color shift, sidebar numbering + sync indicator + Bento palette via `Cmd+K`
- `/projects` — palette still works
- `/changes` — surface tokens render

- [ ] **Step 4: Update token-system memory**

Update `/Users/liuyibin/.claude/projects/-Users-liuyibin-project-promanage-frontend/memory/promanage-token-system.md` to note Step C complete and CommandPalette converted.

---

## Risk Log

| Risk | Mitigation |
| :--- | :--- |
| `m.role` / `m.content` field names in agent chat history may differ — Task A3 Step 2 verifies | Subagent A reads `src/stores/modules/agent.ts` before relying on field names; adapt if shape differs. |
| Tests for `Tab` keydown propagation may be flaky because the listener is on `document` | Tests dispatch on `document` directly (already in plan). |
| Edit `replace_all` could match `var(--bg-primary)` inside a comment by accident | The replacement targets are SCSS tokens — false positives would still produce valid CSS via the canonical token, so cosmetic only. Subagent reviews diff before commit. |
| Style block exceeds 800 lines after rewrite | New style ~320 lines, well within limit. |
