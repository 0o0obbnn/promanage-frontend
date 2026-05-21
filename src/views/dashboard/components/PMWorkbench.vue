<template>
  <div class="pm-workbench">
    <!-- Telemetry Strips (Full Width) -->
    <div class="telemetry-strip-row">
      <div class="bento-cell telemetry-chip">
        <span class="status-dot success"></span>
        <div class="telemetry-info">
          <span class="telemetry-label">API LATENCY</span>
          <span class="telemetry-value">24ms <span class="telemetry-delta success">(-2%)</span></span>
        </div>
      </div>
      <div class="bento-cell telemetry-chip">
        <span class="status-dot warning"></span>
        <div class="telemetry-info">
          <span class="telemetry-label">INFRA LOAD</span>
          <span class="telemetry-value">78.2% <span class="telemetry-delta warning">(+5%)</span></span>
        </div>
      </div>
      <div class="bento-cell telemetry-chip">
        <span class="status-dot primary"></span>
        <div class="telemetry-info">
          <span class="telemetry-label">ACTIVE NODES</span>
          <span class="telemetry-value">142/150</span>
        </div>
      </div>
      <div class="bento-cell telemetry-chip">
        <span class="status-dot success"></span>
        <div class="telemetry-info">
          <span class="telemetry-label">SECURITY</span>
          <span class="telemetry-value">ENCRYPTED</span>
        </div>
      </div>
    </div>

    <!-- System Velocity Graph (8 cols) -->
    <div class="bento-cell velocity-card">
      <div class="velocity-header">
        <div>
          <span class="cell-label">SYSTEM VELOCITY</span>
          <h3 class="velocity-title">42.8 Tasks / Day</h3>
        </div>
        <button class="icon-btn">
          <FullscreenOutlined />
        </button>
      </div>
      <div class="sparkline">
        <div
          v-for="(h, i) in sparklineHeights"
          :key="i"
          class="spark-bar"
          :class="{ success: i >= 7 }"
          :style="{ height: h }"
        />
      </div>
      <div class="velocity-footer">
        <span>OCT 01</span>
        <span>OCT 12</span>
        <span>OCT 24 (CURRENT)</span>
      </div>
    </div>

    <!-- AI Copilot Cell (4 cols) -->
    <div class="bento-cell copilot-card">
      <div class="copilot-stripe"></div>
      <div class="copilot-body">
        <div class="copilot-header">
          <RobotOutlined class="copilot-icon" />
          <span class="cell-label">AI COPILOT</span>
        </div>
        <p class="copilot-title">
          Project "Xenon" is at risk of 2-day slippage due to dependency bottlenecks.
        </p>
        <div class="copilot-suggestion">
          <div class="suggestion-box">
            Suggested Action: Reassign 2 engineers from Project "Argon" to resolve blockers in Xenon sprint 4.
          </div>
        </div>
        <button class="automate-btn" @click="handleAutomate">
          Automate Resolution
        </button>
      </div>
    </div>

    <!-- Project Risk Cards (4 cols each) -->
    <div class="bento-cell project-card">
      <div class="project-stripe critical"></div>
      <div class="project-body">
        <div class="project-header">
          <div>
            <span class="cell-label critical-text">CRITICAL RISK</span>
            <h4 class="project-name">Project Xenon</h4>
          </div>
          <div class="project-icon-box">
            <WarningOutlined class="critical-text" />
          </div>
        </div>
        <div class="project-progress">
          <div class="progress-row">
            <span class="progress-label">Completion</span>
            <span class="progress-value">64%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill critical" style="width: 64%"></div>
          </div>
          <div class="project-meta">
            <div class="avatar-stack">
              <div class="avatar">MA</div>
              <div class="avatar">SC</div>
              <div class="avatar overflow">+4</div>
            </div>
            <span class="update-time">UPDATED 4m AGO</span>
          </div>
        </div>
      </div>
    </div>

    <div class="bento-cell project-card">
      <div class="project-stripe warning"></div>
      <div class="project-body">
        <div class="project-header">
          <div>
            <span class="cell-label warning-text">MODERATE RISK</span>
            <h4 class="project-name">Quantum Leap</h4>
          </div>
          <div class="project-icon-box">
            <InfoCircleOutlined class="warning-text" />
          </div>
        </div>
        <div class="project-progress">
          <div class="progress-row">
            <span class="progress-label">Completion</span>
            <span class="progress-value">88%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill warning" style="width: 88%"></div>
          </div>
          <div class="project-meta">
            <div class="avatar-stack">
              <div class="avatar">JL</div>
              <div class="avatar">AK</div>
            </div>
            <span class="update-time">UPDATED 1h AGO</span>
          </div>
        </div>
      </div>
    </div>

    <div class="bento-cell project-card">
      <div class="project-stripe success"></div>
      <div class="project-body">
        <div class="project-header">
          <div>
            <span class="cell-label success-text">STABLE</span>
            <h4 class="project-name">Project Argon</h4>
          </div>
          <div class="project-icon-box">
            <CheckCircleOutlined class="success-text" />
          </div>
        </div>
        <div class="project-progress">
          <div class="progress-row">
            <span class="progress-label">Completion</span>
            <span class="progress-value">42%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill success" style="width: 42%"></div>
          </div>
          <div class="project-meta">
            <div class="avatar-stack">
              <div class="avatar">DR</div>
            </div>
            <span class="update-time">UPDATED 2h AGO</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Pending Approvals (6 cols) -->
    <div class="bento-cell approvals-card">
      <div class="approvals-header">
        <span class="cell-label">PENDING APPROVALS</span>
        <button class="text-btn" @click="handleReviewAll">
          Review All ({{ filteredApprovals.length }})
        </button>
      </div>
      <div class="approvals-list">
        <div
          v-for="app in filteredApprovals"
          :key="app.id"
          class="approval-row"
          :class="{ attention: app.type === 'Budget Revision' }"
        >
          <div class="approval-info">
            <span class="approval-dot" :class="app.type === 'Budget Revision' ? 'critical' : 'muted'"></span>
            <div>
              <h5 class="approval-title">{{ app.type }}: {{ app.desc }}</h5>
              <p class="approval-meta">Requested by {{ app.from }} &bull; {{ app.time }}</p>
            </div>
          </div>
          <div class="approval-actions">
            <template v-if="app.type === 'Budget Revision'">
              <button class="btn-deny" @click="doReject(app.id)">Deny</button>
              <button class="btn-approve" @click="doApprove(app.id)">Approve</button>
            </template>
            <button v-else class="btn-view">View</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Real-time Telemetry (6 cols) -->
    <div class="bento-cell telemetry-card">
      <div class="telemetry-header">
        <span class="cell-label">REAL-TIME TELEMETRY</span>
      </div>
      <div class="telemetry-body">
        <div class="telemetry-event">
          <div class="event-icon-box cyan">
            <CloudSyncOutlined class="event-icon" />
          </div>
          <div class="event-info">
            <h6 class="event-title">Mainframe Sync Completed</h6>
            <p class="event-desc">Global database clusters in AP-SOUTH-1 successfully synchronized with zero parity errors.</p>
            <span class="event-time">12:44:02 GMT+0</span>
          </div>
        </div>
        <div class="telemetry-event">
          <div class="event-icon-box">
            <KeyOutlined class="event-icon" />
          </div>
          <div class="event-info">
            <h6 class="event-title">Credential Rotation Initiated</h6>
            <p class="event-desc">Automated security protocols started for high-clearance access tokens across all VPCs.</p>
            <span class="event-time">11:15:20 GMT+0</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Command Dock -->
    <div class="command-dock">
      <div class="dock-left">
        <div class="sys-status">
          <span class="pulse-dot"></span>
          <span class="sys-label">SYS_ACTIVE</span>
        </div>
        <div class="dock-divider"></div>
        <div class="dock-actions">
          <button class="dock-btn">
            <CodeOutlined class="dock-btn-icon" />
            <span>Terminal</span>
          </button>
          <button class="dock-btn">
            <BarChartOutlined class="dock-btn-icon" />
            <span>Metrics</span>
          </button>
          <button class="dock-btn">
            <WarningOutlined class="dock-btn-icon" />
            <span>Incidents</span>
          </button>
        </div>
      </div>
      <div class="dock-center">
        <span class="cmd-prefix">/</span>
        <input
          v-model="agentInput"
          type="text"
          class="cmd-input"
          placeholder="Type a command (e.g. /deploy-xenon)"
          @keyup.enter="sendToAgent"
        />
        <span class="cmd-badge">⌘K</span>
      </div>
      <div class="dock-right">
        <button class="dock-btn">
          <SafetyOutlined class="dock-btn-icon" />
          <span>Admin</span>
        </button>
        <button class="dock-add" @click="handleAdd">
          <PlusOutlined />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAgentStore } from '@/stores/modules/agent'
import { message } from 'ant-design-vue'
import {
  FullscreenOutlined,
  RobotOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  CheckCircleOutlined,
  CloudSyncOutlined,
  KeyOutlined,
  CodeOutlined,
  BarChartOutlined,
  SafetyOutlined,
  PlusOutlined,
} from '@ant-design/icons-vue'

const agentStore = useAgentStore()
const agentInput = ref('')

const sparklineHeights = ['40%', '55%', '45%', '70%', '65%', '85%', '75%', '90%', '95%', '80%', '100%', '85%']

const approvals = ref([
  {
    id: 'A-001',
    type: 'Budget Revision',
    desc: 'Xenon Q4',
    from: 'Marcus Aurelius',
    time: '2h ago',
    projectId: 'P-102'
  },
  {
    id: 'A-002',
    type: 'Resource Allocation',
    desc: 'Cloud Ops',
    from: 'Sarah Chen',
    time: '5h ago',
    projectId: 'P-105'
  },
  {
    id: 'A-003',
    type: 'Architecture Sign-off',
    desc: 'Core v2',
    from: 'Tech Review Board',
    time: '8h ago',
    projectId: 'P-098'
  },
])

const filteredApprovals = computed(() => approvals.value)

const doApprove = (id: string) => {
  approvals.value = approvals.value.filter(a => a.id !== id)
  message.success('Approved')
}

const doReject = (id: string) => {
  approvals.value = approvals.value.filter(a => a.id !== id)
  message.warning('Denied')
}

const handleReviewAll = () => {
  message.info('Review all approvals')
}

const handleAutomate = () => {
  message.info('Automating resolution...')
}

const handleAdd = () => {
  message.info('Add new item')
}

const sendToAgent = () => {
  if (!agentInput.value.trim()) return
  agentStore.sendMessage(agentInput.value)
  agentInput.value = ''
}
</script>

<style scoped lang="scss">
.pm-workbench {
  grid-column: span 12;
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 24px;
}

.bento-cell {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  box-shadow: var(--shadow-xs);
  border-radius: var(--radius-lg);
}

.cell-label {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* ─── Telemetry Strip ─── */
.telemetry-strip-row {
  grid-column: span 12;
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 4px;
}

.telemetry-chip {
  flex: none;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  min-width: 200px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;

  &.success {
    background: var(--accent-success);
    box-shadow: 0 0 8px rgba(5, 150, 105, 0.4);
  }

  &.warning {
    background: var(--accent-warning);
    box-shadow: 0 0 8px rgba(217, 119, 6, 0.4);
  }

  &.primary {
    background: #0ea5e9;
    box-shadow: 0 0 8px rgba(14, 165, 233, 0.4);
  }
}

.telemetry-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.telemetry-label {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  color: var(--text-muted);
}

.telemetry-value {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-bold);
  color: var(--text-primary);
}

.telemetry-delta {
  font-weight: var(--font-weight-regular);
  margin-left: 4px;

  &.success {
    color: var(--accent-success);
  }

  &.warning {
    color: var(--accent-warning);
  }
}

/* ─── Velocity Card ─── */
.velocity-card {
  grid-column: span 8;
  padding: 24px;
  height: 340px;
  display: flex;
  flex-direction: column;
}

.velocity-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
}

.velocity-title {
  font-family: var(--font-display);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 4px 0 0;
}

.icon-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  border-radius: var(--radius-sm);
  transition: all var(--duration-fast);

  &:hover {
    color: #0ea5e9;
  }
}

.sparkline {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 4px;
}

.spark-bar {
  flex: 1;
  background: var(--surface-container);
  border-radius: 2px 2px 0 0;
  min-height: 20px;
  transition: height 0.6s var(--ease-out);

  &.success {
    background: var(--accent-success);
  }
}

.velocity-footer {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid var(--outline-variant);
  padding-top: 16px;
  margin-top: 16px;
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  color: var(--text-muted);
}

/* ─── Copilot Card ─── */
.copilot-card {
  grid-column: span 4;
  height: 340px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.copilot-stripe {
  height: 4px;
  background: var(--accent-secondary);
  width: 100%;
}

.copilot-body {
  padding: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.copilot-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.copilot-icon {
  font-size: 20px;
  color: var(--accent-secondary);
}

.copilot-title {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  line-height: var(--line-height-tight);
  margin: 0;
}

.copilot-suggestion {
  flex: 1;
  margin-top: 16px;
}

.suggestion-box {
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  padding: 12px;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  line-height: var(--line-height-base);
}

.automate-btn {
  margin-top: 16px;
  width: 100%;
  padding: 10px;
  background: var(--text-primary);
  color: var(--surface);
  border: none;
  border-radius: var(--radius-lg);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: opacity var(--duration-fast);

  &:hover {
    opacity: 0.9;
  }
}

/* ─── Project Cards ─── */
.project-card {
  grid-column: span 4;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.project-stripe {
  height: 4px;
  width: 100%;

  &.critical {
    background: var(--accent-error);
  }

  &.warning {
    background: var(--accent-warning);
  }

  &.success {
    background: var(--accent-success);
  }
}

.project-body {
  padding: 24px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.project-name {
  font-family: var(--font-display);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 4px 0 0;
}

.project-icon-box {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  background: var(--surface-container);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--outline-variant);
  font-size: 20px;
}

.critical-text {
  color: var(--accent-error);
}

.warning-text {
  color: var(--accent-warning);
}

.success-text {
  color: var(--accent-success);
}

.project-progress {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 8px;
}

.progress-row {
  display: flex;
  justify-content: space-between;
  font-size: var(--font-size-sm);
}

.progress-label {
  color: var(--text-secondary);
}

.progress-value {
  color: var(--text-primary);
  font-weight: var(--font-weight-bold);
}

.progress-track {
  width: 100%;
  height: 6px;
  background: var(--surface-container);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: var(--radius-full);
  transition: width 0.6s var(--ease-out);

  &.critical {
    background: var(--accent-error);
  }

  &.warning {
    background: var(--accent-warning);
  }

  &.success {
    background: var(--accent-success);
  }
}

.project-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 8px;
}

.avatar-stack {
  display: flex;
  margin-left: 4px;
}

.avatar {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--surface-container);
  border: 2px solid var(--surface);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 9px;
  font-weight: var(--font-weight-bold);
  color: var(--text-secondary);
  margin-left: -8px;

  &.overflow {
    background: var(--surface-container);
    font-size: 8px;
  }
}

.update-time {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-muted);
}

/* ─── Approvals Card ─── */
.approvals-card {
  grid-column: span 6;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.approvals-header {
  padding: 16px 24px;
  border-bottom: 1px solid var(--outline-variant);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.text-btn {
  background: none;
  border: none;
  color: #0ea5e9;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  padding: 0;

  &:hover {
    text-decoration: underline;
  }
}

.approvals-list {
  display: flex;
  flex-direction: column;
}

.approval-row {
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  transition: background var(--duration-fast);

  &:not(:last-child) {
    border-bottom: 1px solid var(--outline-variant);
  }

  &:hover {
    background: var(--surface-container);
  }

  &.attention {
    background: rgba(236, 72, 153, 0.06);
  }
}

.approval-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  min-width: 0;
}

.approval-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;

  &.critical {
    background: var(--accent-error);
  }

  &.muted {
    background: var(--outline-variant);
  }
}

.approval-title {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  margin: 0;
}

.approval-meta {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  margin: 2px 0 0;
}

.approval-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.btn-deny,
.btn-view {
  padding: 4px 12px;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  color: var(--text-primary);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--duration-fast);

  &:hover {
    background: var(--surface-container);
  }
}

.btn-approve {
  padding: 4px 12px;
  background: var(--accent-error);
  color: #fff;
  border: none;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: opacity var(--duration-fast);

  &:hover {
    opacity: 0.9;
  }
}

/* ─── Telemetry Card ─── */
.telemetry-card {
  grid-column: span 6;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.telemetry-header {
  padding: 16px 24px;
  border-bottom: 1px solid var(--outline-variant);
}

.telemetry-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.telemetry-event {
  display: flex;
  gap: 16px;
}

.event-icon-box {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &.cyan {
    background: rgba(14, 165, 233, 0.08);
    border-color: rgba(14, 165, 233, 0.2);
  }
}

.event-icon {
  font-size: 16px;
  color: var(--text-tertiary);
}

.event-info {
  flex: 1;
}

.event-title {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-bold);
  color: var(--text-primary);
  margin: 0;
}

.event-desc {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  margin: 4px 0 0;
  line-height: var(--line-height-base);
}

.event-time {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-muted);
  margin-top: 4px;
  display: inline-block;
}

/* ─── Command Dock ─── */
.command-dock {
  position: fixed;
  bottom: 0;
  left: 256px;
  right: 0;
  background: rgba(var(--surface-rgb, 255, 255, 255), 0.9);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--outline-variant);
  padding: 16px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  z-index: var(--z-sticky);
  gap: 16px;
}

.dock-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.sys-status {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent-success);
  animation: pulse 2s infinite;
}

.sys-label {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-secondary);
}

.dock-divider {
  width: 1px;
  height: 16px;
  background: var(--outline-variant);
}

.dock-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.dock-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  cursor: pointer;
  transition: color var(--duration-fast);
  padding: 4px;

  &:hover {
    color: #0ea5e9;
  }
}

.dock-btn-icon {
  font-size: 16px;
}

.dock-center {
  flex: 1;
  max-width: 600px;
  position: relative;
  display: flex;
  align-items: center;
}

.cmd-prefix {
  position: absolute;
  left: 12px;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
}

.cmd-input {
  width: 100%;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 8px 12px 8px 28px;
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  outline: none;
  transition: all var(--duration-fast);
  box-shadow: var(--shadow-xs);

  &::placeholder {
    color: var(--text-muted);
  }

  &:focus {
    border-color: #0ea5e9;
    box-shadow: 0 0 0 2px rgba(14, 165, 233, 0.1);
  }
}

.cmd-badge {
  position: absolute;
  right: 10px;
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--outline-variant);
  background: var(--surface-container);
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-muted);
}

.dock-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.dock-add {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--text-primary);
  color: var(--surface);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 16px;
  transition: opacity var(--duration-fast);

  &:hover {
    opacity: 0.9;
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.5;
    transform: scale(1.3);
  }
}

/* Responsive */
@media (max-width: 1200px) {
  .velocity-card,
  .copilot-card,
  .project-card,
  .approvals-card,
  .telemetry-card {
    grid-column: span 12;
  }

  .command-dock {
    left: 0;
    flex-wrap: wrap;
    gap: 8px;
    padding: 12px 16px;
  }

  .dock-center {
    order: -1;
    max-width: 100%;
    width: 100%;
  }
}
</style>
