<template>
  <div class="role-workbench qa-pod">
    <div class="workbench-header">
      <h3 class="pod-title">QA_POD_04: DIAGNOSTIC_TERMINAL</h3>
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
        <!-- Render qa-cases -->
        <template v-if="card.id === 'qa-cases'">
          <div class="glass-card-cyber metric-node draggable-item">
            <span class="node-label">UNIT_COVERAGE</span>
            <div class="node-val text-success">{{ card.config?.value || '94.8%' }}</div>
            <div class="node-desc">{{ card.config?.desc || '282/282_PASSED' }}</div>
          </div>
        </template>

        <!-- Render qa-executions -->
        <template v-else-if="card.id === 'qa-executions'">
          <div class="glass-card-cyber metric-node draggable-item">
            <span class="node-label">TEST_EXECUTIONS</span>
            <div class="node-val text-info">{{ card.config?.value || '102_PASSED' }}</div>
            <div class="node-desc">{{ card.config?.desc || 'FAILED: 14' }}</div>
          </div>
        </template>

        <!-- Render qa-pipelines -->
        <template v-else-if="card.id === 'qa-pipelines'">
          <div class="glass-card-cyber metric-node draggable-item">
            <span class="node-label">PIPELINE_STATUS</span>
            <div class="node-val text-warning">{{ card.config?.value || 'CI_STABLE' }}</div>
            <div class="node-desc">{{ card.config?.desc || 'LAST_RUN: 20m_ago' }}</div>
          </div>
        </template>

        <!-- Render qa-queue -->
        <template v-else-if="card.id === 'qa-queue'">
          <div class="glass-card-cyber diagnostic-matrix draggable-item">
            <div class="matrix-title">FAILED_PIPELINES_LOG [ROOT_CAUSE_ANALYSIS_READY]</div>
            <div v-for="pipe in (card.config?.runs || pipelines)" :key="pipe.id" class="pipe-row">
              <div class="pipe-info">
                <span class="badge-warning">TIMEOUT</span>
                <span class="id-tag">#{{ pipe.id }}</span>
                <span class="pipe-title">{{ pipe.pipeline || pipe.title }}</span>
              </div>
              <button
                class="btn-neon-info"
                :class="{ 'is-loading': agentStore.currentContext?.id === pipe.id && agentStore.copilotState === 'thinking' }"
                @click.stop="handleDiagnose(pipe)"
              >
                <EyeOutlined v-if="!(agentStore.currentContext?.id === pipe.id && agentStore.copilotState === 'thinking')" />
                <span v-else class="material-symbols-outlined spin">autorenew</span>
                ANALYZE_ROOT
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
import { EyeOutlined } from '@ant-design/icons-vue'
import { useAgentStore } from '@/stores/modules/agent'
import { useWorkspaceStore } from '@/stores/modules/workspace'
import Sortable from 'sortablejs'

const agentStore = useAgentStore()
const workspaceStore = useWorkspaceStore()

const cardsContainer = ref<HTMLElement | null>(null)
let sortableInstance: Sortable | null = null

const cards = computed(() => workspaceStore.cards)

const pipelines = ref([
  { id: 'E2E-708', title: 'Playwright: Project board card drag regression' }
])

const handleDiagnose = (pipe: any) => {
  agentStore.triggerPipelineScan(pipe.id, pipe.title)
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
.qa-pod {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  grid-column: span 12;
}

.pod-title {
  font-family: var(--font-display);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  border-left: 2px solid var(--accent-secondary);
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
  
  .text-success { color: var(--accent-primary); text-shadow: var(--shadow-glow-primary); }
  .text-info { color: var(--accent-secondary); text-shadow: var(--shadow-glow-secondary); }
  .text-warning { color: var(--accent-warning); text-shadow: 0 0 10px rgba(245, 158, 11, 0.2); }
}

.diagnostic-matrix {
  background: rgba(6, 182, 212, 0.03) !important;
  .matrix-title { 
    font-family: var(--font-mono); font-size: 12px; color: var(--text-secondary); 
    margin-bottom: var(--space-md); letter-spacing: 0.05em;
  }
}

.pipe-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 0; border-bottom: 1px solid var(--outline-variant);
  &:last-child { border-bottom: none; }
  
  .pipe-info {
    display: flex; align-items: center; gap: var(--space-md);
    .badge-warning { 
      background: var(--accent-warning); color: var(--surface-container-lowest); 
      padding: 2px 6px; font-size: 10px; font-weight: bold; font-family: var(--font-mono);
    }
    .id-tag { color: var(--accent-secondary); font-family: var(--font-mono); font-size: 12px; }
    .pipe-title { color: var(--text-secondary); font-size: 13px; }
  }
}

.btn-neon-info {
  background: transparent; border: 1px solid var(--accent-secondary);
  color: var(--accent-secondary); font-family: var(--font-mono); font-size: 11px;
  padding: 6px 12px; cursor: pointer; transition: all 0.2s;
  display: flex; align-items: center; gap: 8px;
  
  &:hover { 
    background: var(--accent-secondary); color: var(--surface-container-lowest); 
    box-shadow: var(--shadow-glow-secondary);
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
