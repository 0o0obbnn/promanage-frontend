<template>
  <div class="role-workbench dev-pod">
    <div class="workbench-header">
      <h3 class="pod-title">DEV_POD_01: AGILE_HEALING_BAY</h3>
    </div>

    <!-- DYNAMIC_CARDS_GRID -->
    <div ref="cardsContainer" class="pod-grid-dynamic">
      <div
        v-for="card in cards"
        :key="card.id"
        :data-id="card.id"
        class="card-wrapper"
        :class="card.size === 'large' ? 'col-span-3' : 'col-span-1'"
      >
        <!-- Render dev-tasks -->
        <template v-if="card.id === 'dev-tasks'">
          <div class="glass-card-cyber metric-node draggable-item">
            <span class="node-label">PENDING_TASKS</span>
            <div class="node-val text-primary">{{ card.config?.value || '05_UNITS' }}</div>
            <div class="node-desc">{{ card.config?.desc || 'NEW_INCOMING: 02' }}</div>
          </div>
        </template>

        <!-- Render dev-bugs -->
        <template v-else-if="card.id === 'dev-bugs'">
          <div class="glass-card-cyber metric-node draggable-item">
            <span class="node-label">ACTIVE_BUGS</span>
            <div class="node-val text-danger">{{ card.config?.value || '02_CRITICAL' }}</div>
            <div class="node-desc">{{ card.config?.desc || 'HEALING_REQUIRED' }}</div>
          </div>
        </template>

        <!-- Render dev-prs -->
        <template v-else-if="card.id === 'dev-prs'">
          <div class="glass-card-cyber metric-node draggable-item">
            <span class="node-label">PULL_REQUESTS</span>
            <div class="node-val text-success">{{ card.config?.value || '01_ACTIVE' }}</div>
            <div class="node-desc">{{ card.config?.desc || 'WAITING_FOR_CI' }}</div>
          </div>
        </template>

        <!-- Render dev-defects -->
        <template v-else-if="card.id === 'dev-defects'">
          <div class="glass-card-cyber healing-matrix draggable-item">
            <div class="matrix-title">CRITICAL_DEFECT_QUEUE [AI_SANDBOX_READY]</div>
            <div v-for="bug in bugs" :key="bug.id" class="defect-row">
              <div class="defect-info">
                <span class="badge-danger">FATAL</span>
                <span class="id-tag">#{{ bug.id }}</span>
                <span class="defect-title">{{ bug.title }}</span>
              </div>
              <button
                class="btn-neon-danger"
                :class="{ 'is-loading': agentStore.currentContext?.id === bug.id && agentStore.copilotState === 'thinking' }"
                @click.stop="handleHeal(bug)"
              >
                <ThunderboltOutlined v-if="!(agentStore.currentContext?.id === bug.id && agentStore.copilotState === 'thinking')" />
                <span v-else class="material-symbols-outlined spin">autorenew</span>
                AUTO_HEAL
              </button>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, nextTick } from 'vue'
import { ThunderboltOutlined } from '@ant-design/icons-vue'
import { useAgentStore } from '@/stores/modules/agent'
import { useWorkspaceStore } from '@/stores/modules/workspace'
import Sortable from 'sortablejs'

const agentStore = useAgentStore()
const workspaceStore = useWorkspaceStore()

const cardsContainer = ref<HTMLElement | null>(null)
let sortableInstance: Sortable | null = null

const cards = computed(() => workspaceStore.cards)

const bugs = ref([
  { id: 'BUG-104', title: 'Layout overflow on mobile viewports' },
  { id: 'BUG-105', title: 'WebSocket exponential backoff failure' }
])

const handleHeal = (bug: any) => {
  agentStore.triggerSelfHeal(bug.id, bug.title)
}

const initSortable = () => {
  if (cardsContainer.value) {
    sortableInstance = new Sortable(cardsContainer.value, {
      animation: 150,
      draggable: '.card-wrapper',
      ghostClass: 'sortable-ghost',
      chosenClass: 'sortable-chosen',
      onEnd: async () => {
        const parentEl = cardsContainer.value
        if (!parentEl) return
        const children = Array.from(parentEl.children) as HTMLElement[]
        const newOrder = children.map(el => el.getAttribute('data-id')).filter(Boolean) as string[]
        await workspaceStore.saveCardOrder(newOrder)
      }
    })
  }
}

onMounted(async () => {
  await workspaceStore.fetchPersonalizedCards()
  nextTick(() => {
    initSortable()
  })
})

onBeforeUnmount(() => {
  if (sortableInstance) {
    sortableInstance.destroy()
    sortableInstance = null
  }
})
</script>

<style scoped lang="scss">
.dev-pod {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  grid-column: span 12;
}

.pod-title {
  font-family: var(--font-display);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  border-left: 2px solid var(--accent-error);
  padding-left: var(--space-sm);
  letter-spacing: 0.1em;
}

.pod-grid-dynamic {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-md);
}

.card-wrapper {
  &.col-span-1 {
    grid-column: span 1;
  }
  &.col-span-3 {
    grid-column: span 3;
  }
}

.metric-node {
  height: 100%;
  .node-label { font-family: var(--font-mono); font-size: 10px; color: var(--text-muted); }
  .node-val { font-size: var(--font-size-xl); font-weight: bold; margin: 8px 0; font-family: var(--font-display); }
  .node-desc { font-family: var(--font-mono); font-size: 10px; color: var(--text-muted); opacity: 0.8; }
  
  .text-primary { color: var(--accent-secondary); text-shadow: var(--shadow-glow-secondary); }
  .text-danger { color: var(--accent-error); text-shadow: var(--shadow-glow-error); }
  .text-success { color: var(--accent-primary); text-shadow: var(--shadow-glow-primary); }
}

.healing-matrix {
  background: rgba(236, 72, 153, 0.03) !important;
  
  .matrix-title { 
    font-family: var(--font-mono); 
    font-size: 12px; 
    color: var(--text-secondary); 
    margin-bottom: var(--space-md);
    letter-spacing: 0.05em;
  }
}

.defect-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--outline-variant);
  &:last-child { border-bottom: none; }
  
  .defect-info {
    display: flex;
    align-items: center;
    gap: var(--space-md);
    
    .badge-danger { 
      background: var(--accent-error); 
      color: var(--surface-container-lowest); 
      padding: 2px 6px; 
      font-size: 10px; 
      font-weight: bold;
      font-family: var(--font-mono);
    }
    .id-tag { color: var(--accent-error); font-family: var(--font-mono); font-size: 12px; }
    .defect-title { color: var(--text-secondary); font-size: 13px; }
  }
}

.btn-neon-danger {
  background: transparent;
  border: 1px solid var(--accent-error);
  color: var(--accent-error);
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 6px 12px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
  
  &:hover { 
    background: var(--accent-error); 
    color: var(--surface-container-lowest); 
    box-shadow: var(--shadow-glow-error);
  }
  
  &.is-loading { opacity: 0.7; pointer-events: none; }
}

.spin { animation: spin 2s linear infinite; font-size: 16px; }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

.glass-card-cyber {
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(8px);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-xs);
  padding: var(--space-md);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: -1px; left: -1px; width: 10px; height: 10px;
    border-top: 2px solid var(--accent-primary);
    border-left: 2px solid var(--accent-primary);
    opacity: 0.5;
  }
}

.draggable-item {
  cursor: grab;
  user-select: none;
  &:active {
    cursor: grabbing;
  }
}

.sortable-ghost {
  opacity: 0.4;
  background: rgba(14, 165, 233, 0.1) !important;
  border: 1px dashed var(--accent-primary) !important;
}

.sortable-chosen {
  transform: scale(1.02);
  box-shadow: var(--shadow-glow-primary);
}
</style>
