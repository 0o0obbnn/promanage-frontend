<template>
  <div class="dashboard-container">
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-left">
        <h2 class="hero-title">Good afternoon, {{ userName }}</h2>
        <p class="hero-subtitle">Here is your operational snapshot for {{ todayDate }}.</p>
      </div>
      <div class="hero-right">
        <span class="context-label">CONTEXT:</span>
        <div class="role-chips">
          <button
            class="role-chip"
            :class="{ active: agentStore.activeRole === 'ROLE_PROJECT_MANAGER' }"
            @click="setRole('ROLE_PROJECT_MANAGER')"
          >
            Global Admin
          </button>
          <button
            class="role-chip"
            :class="{ active: agentStore.activeRole === 'ROLE_DEVELOPER' }"
            @click="setRole('ROLE_DEVELOPER')"
          >
            Team Lead
          </button>
          <button
            class="role-chip"
            :class="{ active: agentStore.activeRole === 'ROLE_QA' }"
            @click="setRole('ROLE_QA')"
          >
            Individual
          </button>
        </div>
      </div>
    </section>

    <!-- Bento Grid Layout -->
    <div class="bento-grid">
      <transition name="deck-fade" mode="out-in">
        <PMWorkbench v-if="agentStore.activeRole === 'ROLE_PROJECT_MANAGER'" />
        <DevWorkbench v-else-if="agentStore.activeRole === 'ROLE_DEVELOPER'" />
        <QAWorkbench v-else-if="agentStore.activeRole === 'ROLE_QA'" />
      </transition>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/stores/modules/user'
import { useAgentStore } from '@/stores/modules/agent'
import PMWorkbench from './components/PMWorkbench.vue'
import DevWorkbench from './components/DevWorkbench.vue'
import QAWorkbench from './components/QAWorkbench.vue'

const userStore = useUserStore()
const agentStore = useAgentStore()

const userName = computed(() => userStore.userInfo?.realName || userStore.userInfo?.username || 'Operator')

const todayDate = computed(() => {
  const now = new Date()
  return now.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
})

const setRole = (role: 'ROLE_PROJECT_MANAGER' | 'ROLE_DEVELOPER' | 'ROLE_QA') => {
  agentStore.activeRole = role
  agentStore.resetCopilot()
}
</script>

<style scoped lang="scss">
.dashboard-container {
  position: relative;
  min-height: calc(100vh - 64px - 64px);
}

/* ─── Hero Section ─── */
.hero-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 32px;
}

.hero-left {
  .hero-title {
    font-family: var(--font-display);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    letter-spacing: -0.02em;
    margin: 0;
  }

  .hero-subtitle {
    color: var(--text-secondary);
    margin: 4px 0 0;
    font-size: var(--font-size-sm);
  }
}

.hero-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.context-label {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  color: var(--text-muted);
}

.role-chips {
  display: flex;
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 4px;
  gap: 4px;
}

.role-chip {
  padding: 6px 16px;
  border-radius: var(--radius-lg);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all var(--duration-fast);

  &:hover {
    color: var(--text-primary);
  }

  &.active {
    color: #0ea5e9;
    background: var(--surface);
    border: 1px solid rgba(14, 165, 233, 0.2);
    box-shadow: var(--shadow-xs);
  }
}

/* ─── Bento Grid ─── */
.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 24px;
}

/* Animations */
.deck-fade-enter-active,
.deck-fade-leave-active {
  transition: all var(--duration-base) var(--ease-out);
}

.deck-fade-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.99);
}

.deck-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(1.01);
}
</style>
