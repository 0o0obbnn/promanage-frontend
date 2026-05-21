<template>
  <div class="role-workbench qa-pod">
    <div class="workbench-header">
      <h3 class="pod-title">QA_POD_04: DIAGNOSTIC_TERMINAL</h3>
    </div>

    <!-- METRIC_GRID -->
    <div class="pod-grid">
      <div class="glass-card-cyber metric-node">
        <span class="node-label">UNIT_COVERAGE</span>
        <div class="node-val text-success">94.8%</div>
        <div class="node-desc">282/282_PASSED</div>
      </div>
      <div class="glass-card-cyber metric-node">
        <span class="node-label">OPEN_DEFECTS</span>
        <div class="node-val text-info">08_UNITS</div>
        <div class="node-desc">DELTA_PREV_DAY: -05</div>
      </div>
      <div class="glass-card-cyber metric-node">
        <span class="node-label">E2E_REGRESSION</span>
        <div class="node-val text-warning">01_FAILED</div>
        <div class="node-desc">BLOCKER_DETECTED</div>
      </div>
    </div>

    <!-- DIAGNOSTIC_MATRIX -->
    <div class="glass-card-cyber diagnostic-matrix">
      <div class="matrix-title">FAILED_PIPELINES_LOG [ROOT_CAUSE_ANALYSIS_READY]</div>
      <div v-for="pipe in pipelines" :key="pipe.id" class="pipe-row">
        <div class="pipe-info">
          <span class="badge-warning">TIMEOUT</span>
          <span class="id-tag">#{{ pipe.id }}</span>
          <span class="pipe-title">{{ pipe.title }}</span>
        </div>
        <button 
          class="btn-neon-info"
          :class="{ 'is-loading': agentStore.currentContext?.id === pipe.id && agentStore.copilotState === 'thinking' }"
          @click="handleDiagnose(pipe)"
        >
          <EyeOutlined v-if="!(agentStore.currentContext?.id === pipe.id && agentStore.copilotState === 'thinking')" />
          <span v-else class="material-symbols-outlined spin">autorenew</span>
          ANALYZE_ROOT
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { EyeOutlined } from '@ant-design/icons-vue'
import { useAgentStore } from '@/stores/modules/agent'

const agentStore = useAgentStore()

const pipelines = ref([
  { id: 'E2E-708', title: 'Playwright: Project board card drag regression' }
])

const handleDiagnose = (pipe: any) => {
  agentStore.triggerPipelineScan(pipe.id, pipe.title)
}
</script>

<style scoped lang="scss">
.qa-pod {
  display: flex; flex-direction: column; gap: var(--space-md);
}

.pod-title {
  font-family: var(--font-display);
  font-size: var(--font-size-base);
  color: var(--text-primary);
  border-left: 2px solid var(--accent-secondary);
  padding-left: var(--space-sm);
  letter-spacing: 0.1em;
}

.pod-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-md);
}

.metric-node {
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
</style>
