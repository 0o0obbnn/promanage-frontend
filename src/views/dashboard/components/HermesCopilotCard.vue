<template>
  <div class="hermes-copilot-card glass-panel">
    <!-- Main Scrollable Core Content -->
    <div class="copilot-scroll-container">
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
        <a-button type="link" size="small" class="reset-btn" @click="agentStore.resetCopilot" v-if="agentStore.copilotState !== 'idle'">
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

    <!-- Sticky HIL Dialogue Instruction Dock (智能人机校准指令坞) -->
    <div class="prompt-dock-section">
      <div class="dock-header">
        <span class="pulse-icon-glow"></span>
        <span class="dock-title">HIL 人机纠正指令坞</span>
      </div>
      
      <!-- Quick Tags Pill Grid -->
      <div class="quick-pill-row">
        <span class="pill" @click="handleQuickSend('增加1位后端核心研发，重新对冲排期风险')">👥 协调后端对冲</span>
        <span class="pill" @click="handleQuickSend('请帮我把本周周报切换成高管汇报视角')">📊 切换高管周报</span>
        <span class="pill" @click="handleQuickSend('自动追加安全审计与防护子任务并分配给测试')">🛡️ 安全用例补强</span>
      </div>

      <!-- Input Text dock -->
      <div class="dock-input-wrap">
        <textarea 
          v-model="correctionPrompt"
          class="dock-textarea" 
          placeholder="给 Hermes 下达微调或再训练排期纠偏指令..."
          :disabled="agentStore.copilotState === 'thinking'"
          @keydown.enter.prevent="submitCorrection"
        ></textarea>
        <button 
          class="dock-send-btn"
          :disabled="!correctionPrompt.trim() || agentStore.copilotState === 'thinking'"
          @click="submitCorrection"
        >
          <SendOutlined />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SendOutlined } from '@ant-design/icons-vue'
import { useAgentStore } from '@/stores/modules/agent'

const agentStore = useAgentStore()
const correctionPrompt = ref('')

const handleApprove = (status: 'approved' | 'rejected') => {
  agentStore.resolveApproval(status)
}

const submitCorrection = async () => {
  const prompt = correctionPrompt.value.trim()
  if (!prompt || agentStore.copilotState === 'thinking') return
  
  correctionPrompt.value = ''
  await agentStore.triggerPromptCorrection(prompt)
}

const handleQuickSend = (text: string) => {
  correctionPrompt.value = text
  submitCorrection()
}
</script>

<style scoped lang="scss">
.hermes-copilot-card {
  background: rgba(10, 15, 30, 0.55);
  border: 1px solid rgba(24, 144, 255, 0.15);
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  border-radius: 12px;
  padding: 16px;
  backdrop-filter: blur(14px);
  height: calc(100vh - 120px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  overflow: hidden;
}

.copilot-scroll-container {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-right: 4px;
  
  /* Scrollbar */
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-track { background: transparent; }
  &::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); border-radius: 4px; }
}

.copilot-header {
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: 12px;
  
  .glowing-orb {
    width: 10px;
    height: 10px;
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
    .main-title { font-size: 14px; font-weight: 600; color: #fff; }
    .sub-status { font-size: 11px; color: #8c8c8c; &.waiting { color: #595959; } }
  }
  .reset-btn {
    font-size: 11px;
    color: #40a9ff;
    padding: 0;
  }
}

@keyframes pulse {
  from { opacity: 0.5; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1.1); }
}

.radar-container {
  height: 130px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  position: relative;
  background: rgba(24, 144, 255, 0.02);
  border-radius: 8px;
  border: 1px dashed rgba(24, 144, 255, 0.1);
  .radar-scanner {
    width: 60px;
    height: 60px;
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
  .radar-text { font-size: 10px; color: #1890ff; font-family: monospace; }
}

@keyframes rotateRadar {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.cot-timeline {
  display: flex;
  flex-direction: column;
  gap: 12px;
  
  .cot-node {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    animation: bounceIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
    .node-icon {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-top: 5px;
      background: #8c8c8c;
      flex-shrink: 0;
      &.success { background: #52c41a; box-shadow: 0 0 6px #52c41a; }
      &.pending { background: #faad14; box-shadow: 0 0 6px #faad14; }
      &.retrieval { background: #1890ff; box-shadow: 0 0 6px #1890ff; }
      &.tool_call { background: #722ed1; box-shadow: 0 0 6px #722ed1; }
      &.approval { background: #ff4d4f; box-shadow: 0 0 6px #ff4d4f; }
    }
    .node-content {
      .node-label { font-size: 12px; color: #e8e8e8; line-height: 1.4; }
      .node-meta { font-size: 10px; color: #595959; &.pending { color: #faad14; } }
    }
  }
}

@keyframes bounceIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.approval-card-slide {
  background: rgba(255, 77, 79, 0.08);
  border: 1px solid rgba(255, 77, 79, 0.3);
  box-shadow: 0 0 10px rgba(255, 77, 79, 0.15);
  border-radius: 8px;
  padding: 12px;
  position: relative;
  overflow: hidden;
  animation: slideInUp 0.4s cubic-bezier(0.1, 0.9, 0.2, 1) both;
  
  .hud-laser-line {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 2px;
    background: linear-gradient(90deg, transparent, #ff4d4f, transparent);
    animation: laserScan 2s infinite linear;
  }
  .approval-title { font-size: 12px; font-weight: bold; color: #ff4d4f; margin-bottom: 8px; }
  .approval-action { font-size: 11px; color: #e8e8e8; margin-bottom: 8px; font-family: monospace; }
  .diff-container-box {
    background: rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 4px;
    padding: 6px;
    margin-bottom: 8px;
    .diff-header { font-size: 9px; color: #8c8c8c; margin-bottom: 3px; }
    .diff-code { margin: 0; font-size: 10.5px; font-family: monospace; color: #ff7875; line-height: 1.3; white-space: pre-wrap; word-break: break-all; }
  }
  .approval-outcome { font-size: 10.5px; color: #8c8c8c; margin-bottom: 10px; }
  .button-group {
    display: flex;
    gap: 8px;
    .btn-approve { background: #ff4d4f; border: none; color: #fff; font-weight: bold; font-size: 11px; }
    .btn-reject { background: transparent; border: 1px solid rgba(255, 255, 255, 0.15); color: #8c8c8c; font-size: 11px; }
  }
}

@keyframes laserScan {
  0% { top: 0%; }
  50% { top: 100%; }
  100% { top: 0%; }
}

@keyframes slideInUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.sub-agents-section {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  padding-top: 12px;
  .sec-title { font-size: 11px; color: #8c8c8c; margin-bottom: 8px; }
  .agent-avatar-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    .agent-avatar {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.04);
      border-radius: 6px;
      padding: 6px;
      text-align: center;
      font-size: 10px;
      color: #595959;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      &.active {
        color: #fff;
        border-color: rgba(24, 144, 255, 0.2);
        background: rgba(24, 144, 255, 0.05);
      }
      .dot {
        width: 5px; height: 5px; border-radius: 50%;
        &.green { background: #52c41a; }
        &.orange { background: #faad14; }
        &.purple { background: #722ed1; }
      }
    }
  }
}

/* Sticky HIL Prompt Instruction Dock */
.prompt-dock-section {
  border-top: 1px solid rgba(24, 144, 255, 0.15);
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: rgba(10, 15, 30, 0.3);
  
  .dock-header {
    display: flex;
    align-items: center;
    gap: 6px;
    
    .pulse-icon-glow {
      width: 5px;
      height: 5px;
      background: #1890ff;
      border-radius: 50%;
      box-shadow: 0 0 6px #1890ff;
      animation: pulseGlow 1.5s infinite;
    }
    .dock-title {
      font-size: 11px;
      font-weight: bold;
      color: #1890ff;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
  }
  
  .quick-pill-row {
    display: flex;
    gap: 6px;
    overflow-x: auto;
    padding-bottom: 2px;
    
    /* Hide scrollbar */
    &::-webkit-scrollbar { display: none; }
    -ms-overflow-style: none;
    scrollbar-width: none;
    
    .pill {
      font-size: 9px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      color: #a6a6a6;
      padding: 3px 8px;
      border-radius: 12px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
      
      &:hover {
        background: rgba(24, 144, 255, 0.1);
        border-color: rgba(24, 144, 255, 0.3);
        color: #fff;
        transform: scale(1.02);
      }
    }
  }
  
  .dock-input-wrap {
    display: flex;
    background: rgba(0, 0, 0, 0.35);
    border: 1px solid rgba(255, 255, 255, 0.08);
    border-radius: 8px;
    padding: 6px 10px;
    align-items: center;
    gap: 8px;
    transition: border-color 0.3s, box-shadow 0.3s;
    
    &:focus-within {
      border-color: rgba(24, 144, 255, 0.4);
      box-shadow: 0 0 8px rgba(24, 144, 255, 0.15);
    }
    
    .dock-textarea {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      resize: none;
      height: 32px;
      font-size: 11.5px;
      color: #fff;
      line-height: 1.4;
      padding: 4px 0;
      font-family: inherit;
      
      &::placeholder {
        color: #595959;
      }
      
      &:disabled {
        opacity: 0.5;
      }
    }
    
    .dock-send-btn {
      background: #1890ff;
      border: none;
      outline: none;
      color: #fff;
      width: 24px;
      height: 24px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 0.2s, transform 0.2s;
      flex-shrink: 0;
      
      &:hover:not(:disabled) {
        background: #40a9ff;
        transform: scale(1.05);
      }
      &:disabled {
        background: rgba(255, 255, 255, 0.04);
        color: #595959;
        cursor: not-allowed;
      }
    }
  }
}

@keyframes pulseGlow {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.6; }
}
</style>
