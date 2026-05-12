<template>
  <div class="hermes-copilot-card glass-panel">
    <!-- 头部上下文栏 -->
    <div class="copilot-header">
      <div class="glowing-orb" :class="agentStore.copilotState"></div>
      <div class="title-area">
        <div class="main-title">Hermes 智脑副驾驶</div>
        <div class="sub-status" v-if="agentStore.currentContext">
          {{ agentStore.currentContext.title }}
        </div>
        <div class="sub-status waiting" v-else>正在主工作台待命...</div>
      </div>
      <a-button type="link" size="small" @click="agentStore.resetCopilot" v-if="agentStore.copilotState !== 'idle'">
        重置
      </a-button>
    </div>

    <!-- 3D 扫动雷达，思考时激活 -->
    <div class="radar-container" v-if="agentStore.copilotState === 'thinking'">
      <div class="radar-scanner"></div>
      <div class="radar-text">智能体正在思考并检索资源...</div>
    </div>

    <!-- CoT 思考轨迹瀑布流 -->
    <div class="cot-timeline stagger-children" v-if="agentStore.cotSteps.length > 0">
      <div 
        class="cot-node" 
        v-for="step in agentStore.cotSteps" 
        :key="step.id"
        :style="{ animationDelay: `${step.stepNumber * 0.08}s` }"
      >
        <div class="node-icon" :class="[step.nodeType, step.status]"></div>
        <div class="node-content">
          <div class="node-label">{{ step.label }}</div>
          <div class="node-meta" v-if="step.status === 'success'">✔️ Success</div>
          <div class="node-meta pending" v-else-if="step.status === 'pending'">⚡ Running...</div>
        </div>
      </div>
    </div>

    <!-- 协同红线审批卡 (Approval Box with Code Diff inside) -->
    <div class="approval-card-slide" v-if="agentStore.copilotState === 'waiting_approval' && agentStore.pendingApproval">
      <div class="hud-laser-line"></div>
      <div class="approval-title">🔐 人机协同安全红线拦截</div>
      <div class="approval-action">操作: {{ agentStore.pendingApproval.action }}</div>
      
      <!-- Code Diff Box inside -->
      <div class="diff-container-box" v-if="agentStore.pendingApproval.codeDiffBefore">
        <div class="diff-header">代码沙箱修复建议 (Code Diff)</div>
        <pre class="diff-code"><code>{{ agentStore.pendingApproval.codeDiffBefore }}</code></pre>
      </div>

      <div class="approval-outcome">预期效果: {{ agentStore.pendingApproval.expectedOutcome }}</div>
      <div class="button-group">
        <a-button type="primary" size="small" class="btn-approve" @click="handleApprove('approved')">
          授权立即执行 (Approve)
        </a-button>
        <a-button size="small" class="btn-reject" @click="handleApprove('rejected')">
          拒绝 (Reject)
        </a-button>
      </div>
    </div>

    <!-- 子智能体分派监控 (Only visible when active in thought) -->
    <div class="sub-agents-section" v-if="agentStore.copilotState !== 'idle'">
      <div class="sec-title">子智能体协同器</div>
      <div class="agent-avatar-grid">
        <div class="agent-avatar active">
          <div class="dot green"></div>PM Agent
        </div>
        <div class="agent-avatar" :class="{ active: agentStore.currentContext?.type === 'DEV' }">
          <div class="dot orange"></div>Dev Agent
        </div>
        <div class="agent-avatar" :class="{ active: agentStore.currentContext?.type === 'QA' }">
          <div class="dot purple"></div>QA Agent
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAgentStore } from '@/stores/modules/agent'

const agentStore = useAgentStore()

const handleApprove = (status: 'approved' | 'rejected') => {
  agentStore.resolveApproval(status)
}
</script>

<style scoped lang="scss">
.hermes-copilot-card {
  background: rgba(10, 15, 30, 0.45);
  border: 1px solid rgba(24, 144, 255, 0.15);
  box-shadow: 0 0 15px rgba(24, 144, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  backdrop-filter: blur(10px);
  height: calc(100vh - 120px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.copilot-header {
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: 15px;
  .glowing-orb {
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #52c41a;
    box-shadow: 0 0 8px #52c41a;
    &.thinking {
      background: #faad14;
      box-shadow: 0 0 8px #faad14;
      animation: pulse 1s infinite alternate;
    }
    &.waiting_approval {
      background: #ff4d4f;
      box-shadow: 0 0 8px #ff4d4f;
      animation: pulse 0.5s infinite alternate;
    }
  }
  .title-area {
    flex-grow: 1;
    .main-title { font-size: 15px; font-weight: 600; color: #fff; }
    .sub-status { font-size: 11px; color: #8c8c8c; &.waiting { color: #595959; } }
  }
}
@keyframes pulse {
  from { opacity: 0.5; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1.1); }
}
.radar-container {
  height: 160px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  position: relative;
  background: rgba(24, 144, 255, 0.02);
  border-radius: 8px;
  border: 1px dashed rgba(24, 144, 255, 0.1);
  .radar-scanner {
    width: 80px;
    height: 80px;
    border: 2px solid rgba(24, 144, 255, 0.2);
    border-radius: 50%;
    position: relative;
    &::after {
      content: '';
      position: absolute;
      top: 0; left: 0; width: 100%; height: 100%;
      border-radius: 50%;
      background: conic-gradient(from 0deg, rgba(24, 144, 255, 0.4), transparent 60%);
      animation: rotateRadar 2s linear infinite;
    }
  }
  .radar-text { font-size: 11px; color: #1890ff; font-family: monospace; }
}
@keyframes rotateRadar {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.cot-timeline {
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex-grow: 1;
  .cot-node {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    animation: bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
    .node-icon {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-top: 5px;
      background: #8c8c8c;
      &.success { background: #52c41a; box-shadow: 0 0 6px #52c41a; }
      &.pending { background: #faad14; box-shadow: 0 0 6px #faad14; }
      &.retrieval { background: #1890ff; box-shadow: 0 0 6px #1890ff; }
      &.tool_call { background: #722ed1; box-shadow: 0 0 6px #722ed1; }
      &.approval { background: #ff4d4f; box-shadow: 0 0 6px #ff4d4f; }
    }
    .node-content {
      .node-label { font-size: 13px; color: #e8e8e8; }
      .node-meta { font-size: 10px; color: #8c8c8c; &.pending { color: #faad14; } }
    }
  }
}
@keyframes bounceIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
.approval-card-slide {
  background: rgba(255, 77, 79, 0.08);
  border: 1px solid rgba(255, 77, 79, 0.3);
  box-shadow: 0 0 10px rgba(255, 77, 79, 0.15);
  border-radius: 8px;
  padding: 16px;
  position: relative;
  overflow: hidden;
  animation: slideInUp 0.4s cubic-bezier(0.1, 0.9, 0.2, 1) both;
  .hud-laser-line {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 2px;
    background: linear-gradient(90deg, transparent, #ff4d4f, transparent);
    animation: laserScan 2s infinite linear;
  }
  .approval-title { font-size: 13px; font-weight: bold; color: #ff4d4f; margin-bottom: 12px; }
  .approval-action { font-size: 11px; color: #e8e8e8; margin-bottom: 10px; font-family: monospace; }
  .diff-container-box {
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 4px;
    padding: 8px;
    margin-bottom: 10px;
    .diff-header { font-size: 10px; color: #8c8c8c; margin-bottom: 4px; }
    .diff-code { margin: 0; font-size: 11px; font-family: monospace; color: #ff7875; line-height: 1.4; white-space: pre-wrap; word-break: break-all; }
  }
  .approval-outcome { font-size: 11px; color: #a6a6a6; margin-bottom: 12px; }
  .button-group {
    display: flex;
    gap: 10px;
    .btn-approve { background: #ff4d4f; border: none; color: #fff; font-weight: bold; }
    .btn-reject { background: transparent; border: 1px solid rgba(255, 255, 255, 0.15); color: #8c8c8c; }
  }
}
@keyframes laserScan {
  0% { top: 0%; }
  50% { top: 100%; }
  100% { top: 0%; }
}
@keyframes slideInUp {
  from { transform: translateY(30px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}
.sub-agents-section {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding-top: 15px;
  .sec-title { font-size: 12px; color: #8c8c8c; margin-bottom: 10px; }
  .agent-avatar-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    .agent-avatar {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 6px;
      padding: 8px;
      text-align: center;
      font-size: 11px;
      color: #595959;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      &.active {
        color: #fff;
        border-color: rgba(24, 144, 255, 0.2);
        background: rgba(24, 144, 255, 0.05);
      }
      .dot {
        width: 6px; height: 6px; border-radius: 50%;
        &.green { background: #52c41a; }
        &.orange { background: #faad14; }
        &.purple { background: #722ed1; }
      }
    }
  }
}
</style>
