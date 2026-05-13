<script setup lang="ts">
import { ref } from 'vue'
import { useAgentStore } from '@/stores/modules/agent'
import {
  ThunderboltOutlined,
  PlayCircleOutlined,
  PlusOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SafetyCertificateOutlined,
  LoadingOutlined,
  SyncOutlined
} from '@ant-design/icons-vue'

const agentStore = useAgentStore()
const newSkillName = ref('')
const newSkillDesc = ref('')
const showCreateModal = ref(false)

const handleAddSkill = () => {
  if (!newSkillName.value || !newSkillDesc.value) return
  agentStore.createCustomSkill(newSkillName.value, newSkillDesc.value)
  newSkillName.value = ''
  newSkillDesc.value = ''
  showCreateModal.value = false
}

const triggerTestRun = () => {
  agentStore.runE2EPipelineSimulation()
}
</script>

<template>
  <div class="hermes-workspace page-slide">
    
    <!-- 顶部状态栏 -->
    <div class="hermes-header">
      <div class="header-left">
        <div class="logo-glow">
          <ThunderboltOutlined class="logo-icon" />
        </div>
        <div class="header-text">
          <h1>Hermes Agent 控制中心</h1>
          <p class="subtitle">自主自愈型 DevOps 智能协同中枢 - 基于 Nous Research 2026 最新进化架构</p>
        </div>
      </div>
      
      <div class="header-right">
        <!-- 核心状态机 -->
        <div class="engine-status" :class="[`status-${agentStore.mainStatus}`]">
          <span class="status-dot"></span>
          <span class="status-text">
            {{ 
              agentStore.mainStatus === 'idle' ? '系统就绪 (IDLE)' :
              agentStore.mainStatus === 'executing' ? '正在执行任务 (EXECUTING)' :
              agentStore.mainStatus === 'waiting_approval' ? '安全红线挂起 (AWAITING APPROVAL)' :
              agentStore.mainStatus === 'recovering' ? '代码试错自愈中 (SELF-HEALING)' : '处理中...'
            }}
          </span>
        </div>
        <button class="btn-reset" @click="agentStore.cotTree = []">
          <SyncOutlined /> 重置面板
        </button>
      </div>
    </div>

    <!-- 主工作舱 -->
    <div class="hermes-grid">
      
      <!-- 左侧：实时思维链 CoT & 阻断安全舱 -->
      <div class="cot-panel glass-card">
        <div class="panel-header">
          <h2>🧠 实时思考与执行树 (Thought & Tools Sandbox)</h2>
          <span class="badge" v-if="agentStore.cotTree.length > 0">Live Node: {{ agentStore.cotTree.length }}</span>
        </div>

        <div class="panel-body">
          <!-- 空空如也状态 -->
          <div v-if="agentStore.cotTree.length === 0" class="cot-empty-state">
            <div class="radar-scan">
              <ThunderboltOutlined class="scan-icon" />
            </div>
            <h3>等待事件触发...</h3>
            <p>点击右侧的【E2E 崩溃自愈排查】或输入自然语言指令，触发智能体感知回路</p>
            <button class="btn-trigger" @click="triggerTestRun">
              <PlayCircleOutlined /> 立即模拟 Pipeline 崩溃触发
            </button>
          </div>

          <!-- 思维链 Timeline -->
          <div v-else class="cot-timeline">
            <div 
              v-for="node in agentStore.cotTree" 
              :key="node.id" 
              class="cot-node"
              :class="[`node-type-${node.type}`, `node-status-${node.status}`]"
            >
              <div class="node-left">
                <div class="node-icon-wrapper">
                  <ClockCircleOutlined v-if="node.status === 'pending'" />
                  <LoadingOutlined v-else-if="node.status === 'running'" />
                  <CheckCircleOutlined v-else-if="node.type === 'success' || node.status === 'success'" />
                  <ExclamationCircleOutlined v-else-if="node.type === 'error'" />
                </div>
                <div class="line-connector"></div>
              </div>

              <div class="node-right">
                <div class="node-title">
                  <span class="step-num">Step {{ node.stepNumber }}</span>
                  <h4>{{ node.label }}</h4>
                </div>
                <div v-if="node.details" class="node-details">
                  <pre>{{ node.details }}</pre>
                </div>
              </div>
            </div>
          </div>

          <!-- 人机协同安全红线拦截 (Human-in-the-Loop Gate) -->
          <Transition name="slide-up">
            <div v-if="agentStore.pendingApproval" class="approval-gate-overlay">
              <div class="approval-gate-card">
                <div class="card-header">
                  <SafetyCertificateOutlined class="shield-icon" />
                  <div>
                    <h3>🛡️ 敏感操作安全红线拦截</h3>
                    <p>Agent 请求进行代码库变更与持续部署，需要您审查授权</p>
                  </div>
                </div>
                <div class="card-body">
                  <div class="info-row">
                    <span class="info-label">核心操作：</span>
                    <code>{{ agentStore.pendingApproval.action }}</code>
                  </div>
                  <div class="info-row">
                    <span class="info-label">预期影响：</span>
                    <p>{{ agentStore.pendingApproval.expectedOutcome }}</p>
                  </div>
                </div>
                <div class="card-footer">
                  <button class="btn-approve" @click="agentStore.approveAction()">
                    <CheckCircleOutlined /> 授权立即执行 (Approve)
                  </button>
                  <button class="btn-reject" @click="agentStore.rejectAction()">
                    <ExclamationCircleOutlined /> 拒绝并中止 (Terminate)
                  </button>
                </div>
              </div>
            </div>
          </Transition>

        </div>
      </div>

      <!-- 右侧：子智能体监控 & 技能仓库 -->
      <div class="sidebar-panel">
        
        <!-- 子智能体负载监控 -->
        <div class="sub-agents-panel glass-card">
          <div class="panel-header">
            <h2>👥 并行子智能体监控 (Sub-Agents Load)</h2>
          </div>
          <div class="panel-body sub-agents-grid">
            <div 
              v-for="agent in agentStore.activeSubAgents" 
              :key="agent.id"
              class="sub-agent-card"
              :class="{ active: agent.status === 'working' }"
            >
              <div class="agent-avatar">
                <span v-if="agent.role === 'QA'">🧪</span>
                <span v-else-if="agent.role === 'Ops'">⚙️</span>
                <span v-else>💻</span>
              </div>
              <div class="agent-info">
                <div class="agent-name-row">
                  <h4>{{ agent.name }}</h4>
                  <span class="agent-status-badge">{{ agent.status === 'working' ? '执行中' : '就绪' }}</span>
                </div>
                <p class="agent-action">{{ agent.currentAction }}</p>
                <div class="progress-bar-container" v-if="agent.status === 'working'">
                  <div class="progress-bar" :style="{ width: `${agent.progress}%` }"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 自愈技能仓库 -->
        <div class="skills-panel glass-card">
          <div class="panel-header">
            <h2>🛠️ 技能树与自愈工作坊 (Skills Registry)</h2>
            <button class="btn-add-skill" @click="showCreateModal = true">
              <PlusOutlined /> 新增技能
            </button>
          </div>

          <div class="panel-body skill-list">
            <div 
              v-for="skill in agentStore.skills" 
              :key="skill.id" 
              class="skill-card"
              :class="{ running: skill.id === 'e2e-crash-recovery' && agentStore.mainStatus !== 'idle' }"
            >
              <div class="skill-header">
                <h3>{{ skill.name }}</h3>
                <span class="trigger-type">{{ skill.triggerType }}</span>
              </div>
              <p class="skill-desc">{{ skill.description }}</p>
              <div class="skill-footer">
                <span class="last-run">上次运行: {{ skill.lastRun }}</span>
                <button 
                  class="btn-run-skill" 
                  :disabled="agentStore.mainStatus !== 'idle'"
                  @click="skill.id === 'e2e-crash-recovery' ? triggerTestRun() : null"
                >
                  <PlayCircleOutlined v-if="!(skill.id === 'e2e-crash-recovery' && agentStore.mainStatus !== 'idle')" />
                  <LoadingOutlined v-else />
                  {{ skill.id === 'e2e-crash-recovery' && agentStore.mainStatus !== 'idle' ? '运行中...' : '手动触发' }}
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>

    <!-- 创建技能 Modal -->
    <div class="modal-overlay" v-if="showCreateModal" @click="showCreateModal = false">
      <div class="modal-content" @click.stop>
        <h3>💡 新增自主进化技能</h3>
        <p class="modal-subtitle">告诉 Agent 你的需求，它将把这段指令编译并自动注册进技能树中</p>
        <div class="form-item">
          <label>技能名称</label>
          <input v-model="newSkillName" placeholder="如：前端代码打包与部署审计" />
        </div>
        <div class="form-item">
          <label>触发模式与期望逻辑</label>
          <textarea v-model="newSkillDesc" rows="4" placeholder="如：当发现主分支代码有更新时，自动在本地沙箱进行静态扫描，遇到异常白屏引用时，分析堆栈并给出建议。"></textarea>
        </div>
        <div class="modal-actions">
          <button class="btn-cancel" @click="showCreateModal = false">取消</button>
          <button class="btn-submit" @click="handleAddSkill">编译并注册技能</button>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped lang="scss">
.hermes-workspace {
  background: radial-gradient(circle at top left, rgba(15, 23, 42, 0.98) 0%, rgba(3, 7, 18, 1) 100%);
  color: #f1f5f9;
  min-height: calc(100vh - 120px);
  padding: var(--space-6);
  font-family: var(--font-body);
}

.hermes-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-6);
  padding-bottom: var(--space-4);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);

  .header-left {
    display: flex;
    align-items: center;
    gap: var(--space-4);

    .logo-glow {
      background: radial-gradient(circle, rgba(99, 102, 241, 0.3) 0%, transparent 70%);
      width: 48px;
      height: 48px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      border: 1px solid rgba(99, 102, 241, 0.3);

      .logo-icon {
        font-size: 24px;
        color: #818cf8;
        animation: rotateGlow 6s infinite linear;
      }
    }

    h1 {
      font-size: 22px;
      font-weight: 600;
      background: linear-gradient(to right, #ffffff, #a5b4fc);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin: 0 0 4px 0;
    }

    .subtitle {
      font-size: 13px;
      color: #94a3b8;
      margin: 0;
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
}

@keyframes rotateGlow {
  0% { transform: rotate(0deg) scale(1); }
  50% { transform: rotate(180deg) scale(1.1); }
  100% { transform: rotate(360deg) scale(1); }
}

.engine-status {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: var(--space-2) var(--space-4);
  border-radius: 20px;
  font-size: 13px;
  font-weight: 500;

  .status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 8px #10b981;
  }

  &.status-executing {
    border-color: rgba(99, 102, 241, 0.4);
    .status-dot {
      background: #6366f1;
      box-shadow: 0 0 8px #6366f1;
      animation: heartbeat 1.5s infinite;
    }
  }

  &.status-waiting_approval {
    border-color: rgba(245, 158, 11, 0.4);
    .status-dot {
      background: #f59e0b;
      box-shadow: 0 0 8px #f59e0b;
      animation: heartbeat 1s infinite;
    }
  }

  &.status-recovering {
    border-color: rgba(236, 72, 153, 0.4);
    .status-dot {
      background: #ec4899;
      box-shadow: 0 0 8px #ec4899;
      animation: heartbeat 0.8s infinite;
    }
  }
}

@keyframes heartbeat {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.3); opacity: 0.6; }
  100% { transform: scale(1); opacity: 1; }
}

.btn-reset {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #94a3b8;
  padding: 8px 16px;
  border-radius: var(--radius-base);
  font-size: 13px;
  cursor: pointer;
  transition: all var(--duration-fast);

  &:hover {
    border-color: var(--primary-color);
    color: white;
  }
}

/* 玻璃卡片 */
.glass-card {
  background: rgba(15, 23, 42, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: var(--radius-lg);
  backdrop-filter: blur(12px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  overflow: hidden;

  .panel-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--space-4) var(--space-5);
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    background: rgba(255, 255, 255, 0.01);

    h2 {
      font-size: 15px;
      font-weight: 500;
      color: #e2e8f0;
      margin: 0;
    }

    .badge {
      font-size: 11px;
      background: rgba(99, 102, 241, 0.2);
      color: #818cf8;
      border: 1px solid rgba(99, 102, 241, 0.3);
      padding: 2px 8px;
      border-radius: 10px;
    }
  }
}

.hermes-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: var(--space-5);
  align-items: start;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
}

/* 左侧 CoT 树 */
.cot-panel {
  height: 620px;
  display: flex;
  flex-direction: column;

  .panel-body {
    flex: 1;
    overflow-y: auto;
    position: relative;
    padding: var(--space-5);
  }
}

.cot-empty-state {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--space-6);

  .radar-scan {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    border: 1px solid rgba(99, 102, 241, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: var(--space-4);
    background: radial-gradient(circle, rgba(99, 102, 241, 0.05) 0%, transparent 70%);
    position: relative;

    &::after {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 1px solid rgba(99, 102, 241, 0.05);
      animation: ripple 2s infinite ease-out;
    }

    .scan-icon {
      font-size: 32px;
      color: #818cf8;
    }
  }

  h3 {
    font-size: 16px;
    color: #e2e8f0;
    margin-bottom: 8px;
  }

  p {
    font-size: 13px;
    color: #64748b;
    max-width: 320px;
    margin-bottom: var(--space-5);
    line-height: 1.6;
  }
}

@keyframes ripple {
  0% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1.4); opacity: 0; }
}

.btn-trigger, .btn-submit {
  background: linear-gradient(135deg, #4f46e5 0%, #6366f1 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: var(--radius-base);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25);
  transition: all var(--duration-fast);

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 16px rgba(99, 102, 241, 0.35);
  }
}

/* 思维树节点 */
.cot-timeline {
  display: flex;
  flex-direction: column;
}

.cot-node {
  display: flex;
  gap: var(--space-4);
  position: relative;

  &:last-child .line-connector {
    display: none;
  }

  .node-left {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 24px;

    .node-icon-wrapper {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.05);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: #94a3b8;
      border: 1px solid rgba(255, 255, 255, 0.1);
      z-index: 2;
    }

    .line-connector {
      width: 1px;
      flex: 1;
      background: rgba(255, 255, 255, 0.08);
      margin: 4px 0;
    }
  }

  .node-right {
    flex: 1;
    padding-bottom: var(--space-5);

    .node-title {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-2);

      .step-num {
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.1);
        padding: 1px 6px;
        border-radius: 4px;
        color: #94a3b8;
      }

      h4 {
        margin: 0;
        font-size: 14px;
        font-weight: 500;
        color: #f1f5f9;
      }
    }

    .node-details {
      background: rgba(0, 0, 0, 0.25);
      border: 1px solid rgba(255, 255, 255, 0.03);
      padding: var(--space-3) var(--space-4);
      border-radius: var(--radius-base);
      
      pre {
        margin: 0;
        font-family: var(--font-mono);
        font-size: 12px;
        color: #cbd5e1;
        white-space: pre-wrap;
        line-height: 1.6;
      }
    }
  }

  // 状态与类型衍生
  &.node-status-running {
    .node-icon-wrapper {
      background: rgba(99, 102, 241, 0.1);
      border-color: rgba(99, 102, 241, 0.4);
      color: #818cf8;
    }
    h4 {
      color: #a5b4fc !important;
    }
  }

  &.node-status-success {
    .node-icon-wrapper {
      background: rgba(16, 185, 129, 0.1);
      border-color: rgba(16, 185, 129, 0.4);
      color: #34d399;
    }
    .line-connector {
      background: rgba(16, 185, 129, 0.2);
    }
  }

  &.node-type-error {
    .node-icon-wrapper {
      background: rgba(236, 72, 153, 0.1);
      border-color: rgba(236, 72, 153, 0.4);
      color: #f472b6;
    }
  }
}

/* 安全审核红线阻断卡片 */
.approval-gate-overlay {
  position: absolute;
  inset: 0;
  background: rgba(3, 7, 18, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-4);
  z-index: 10;
}

.approval-gate-card {
  width: 100%;
  max-width: 480px;
  background: #0f172a;
  border: 1px solid rgba(245, 158, 11, 0.3);
  border-radius: var(--radius-lg);
  box-shadow: 0 0 20px rgba(245, 158, 11, 0.15);
  overflow: hidden;
  animation: pulseCard 2s infinite ease-in-out;

  .card-header {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-5);
    background: rgba(245, 158, 11, 0.05);
    border-bottom: 1px solid rgba(245, 158, 11, 0.15);

    .shield-icon {
      font-size: 28px;
      color: #f59e0b;
    }

    h3 {
      font-size: 15px;
      font-weight: 600;
      color: #f59e0b;
      margin: 0 0 2px 0;
    }

    p {
      font-size: 11px;
      color: #94a3b8;
      margin: 0;
    }
  }

  .card-body {
    padding: var(--space-5);

    .info-row {
      margin-bottom: var(--space-4);

      &:last-child {
        margin-bottom: 0;
      }

      .info-label {
        font-size: 12px;
        color: #64748b;
        display: block;
        margin-bottom: 6px;
      }

      code {
        display: block;
        background: #020617;
        border: 1px solid rgba(255, 255, 255, 0.05);
        padding: var(--space-3);
        border-radius: var(--radius-sm);
        font-family: var(--font-mono);
        font-size: 11px;
        color: #e2e8f0;
        white-space: pre-wrap;
        word-break: break-all;
      }

      p {
        font-size: 13px;
        color: #cbd5e1;
        margin: 0;
        line-height: 1.6;
      }
    }
  }

  .card-footer {
    display: flex;
    gap: var(--space-3);
    padding: var(--space-4) var(--space-5);
    border-top: 1px solid rgba(255, 255, 255, 0.05);
    background: rgba(0, 0, 0, 0.2);

    button {
      flex: 1;
      padding: 10px var(--space-3);
      border-radius: var(--radius-base);
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border: none;
      transition: all var(--duration-fast);
    }

    .btn-approve {
      background: #f59e0b;
      color: #020617;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.2);

      &:hover {
        background: #fbbf24;
        transform: translateY(-1px);
      }
    }

    .btn-reject {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #cbd5e1;

      &:hover {
        background: rgba(255, 255, 255, 0.1);
        color: white;
      }
    }
  }
}

@keyframes pulseCard {
  0% { box-shadow: 0 0 20px rgba(245, 158, 11, 0.15); }
  50% { box-shadow: 0 0 28px rgba(245, 158, 11, 0.3); }
  100% { box-shadow: 0 0 20px rgba(245, 158, 11, 0.15); }
}

/* 右侧面板 */
.sidebar-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
}

/* 并行智能体卡片 */
.sub-agents-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.sub-agent-card {
  display: flex;
  gap: var(--space-3);
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.04);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-base);
  transition: all var(--duration-fast);

  .agent-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.04);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  .agent-info {
    flex: 1;

    .agent-name-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;

      h4 {
        margin: 0;
        font-size: 13px;
        font-weight: 500;
        color: #f1f5f9;
      }

      .agent-status-badge {
        font-size: 10px;
        color: #64748b;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.05);
        padding: 1px 6px;
        border-radius: 4px;
      }
    }

    .agent-action {
      font-size: 11px;
      color: #94a3b8;
      margin: 0 0 6px 0;
    }
  }

  &.active {
    background: linear-gradient(135deg, rgba(99, 102, 241, 0.05) 0%, rgba(255, 255, 255, 0.02) 100%);
    border-color: rgba(99, 102, 241, 0.2);

    .agent-avatar {
      border-color: rgba(99, 102, 241, 0.3);
      background: rgba(99, 102, 241, 0.1);
    }

    .agent-status-badge {
      color: #818cf8;
      background: rgba(99, 102, 241, 0.1);
      border-color: rgba(99, 102, 241, 0.2);
    }
  }
}

.progress-bar-container {
  height: 3px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 2px;
  overflow: hidden;

  .progress-bar {
    height: 100%;
    background: #6366f1;
    transition: width 0.3s;
  }
}

/* 技能管理卡片 */
.skills-panel {
  .btn-add-skill {
    background: transparent;
    border: 1px solid rgba(99, 102, 241, 0.3);
    color: #818cf8;
    font-size: 12px;
    padding: 4px 10px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: all var(--duration-fast);

    &:hover {
      background: rgba(99, 102, 241, 0.1);
      border-color: #818cf8;
      color: white;
    }
  }
}

.skill-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  max-height: 340px;
  overflow-y: auto;
}

.skill-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.04);
  padding: var(--space-4);
  border-radius: var(--radius-base);
  transition: all var(--duration-fast);

  &:hover {
    border-color: rgba(99, 102, 241, 0.2);
    background: rgba(255, 255, 255, 0.03);
    transform: translateY(-1px);
  }

  .skill-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-2);

    h3 {
      margin: 0;
      font-size: 14px;
      font-weight: 500;
      color: #e2e8f0;
    }

    .trigger-type {
      font-size: 10px;
      font-weight: 600;
      background: rgba(255, 255, 255, 0.04);
      color: #94a3b8;
      border: 1px solid rgba(255, 255, 255, 0.06);
      padding: 1px 6px;
      border-radius: 4px;
    }
  }

  .skill-desc {
    font-size: 12px;
    color: #94a3b8;
    margin: 0 0 var(--space-3) 0;
    line-height: 1.5;
  }

  .skill-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .last-run {
      font-size: 11px;
      color: #64748b;
    }

    .btn-run-skill {
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #cbd5e1;
      font-size: 12px;
      padding: 4px 12px;
      border-radius: var(--radius-sm);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 4px;
      transition: all var(--duration-fast);

      &:hover:not(:disabled) {
        border-color: var(--primary-color);
        color: white;
        background: rgba(99, 102, 241, 0.1);
      }

      &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
    }
  }

  &.running {
    border-color: rgba(99, 102, 241, 0.4);
    box-shadow: 0 0 12px rgba(99, 102, 241, 0.1);
  }
}

/* Modal 弹窗暗色毛玻璃 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(3, 7, 18, 0.8);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 100%;
  max-width: 460px;
  background: #0f172a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-lg);
  padding: var(--space-5);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);

  h3 {
    margin: 0 0 6px 0;
    font-size: 16px;
    font-weight: 600;
    color: #f1f5f9;
  }

  .modal-subtitle {
    font-size: 12px;
    color: #64748b;
    margin: 0 0 var(--space-4) 0;
  }

  .form-item {
    margin-bottom: var(--space-4);

    label {
      display: block;
      font-size: 12px;
      color: #94a3b8;
      margin-bottom: 6px;
    }

    input, textarea {
      width: 100%;
      background: #020617;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: var(--radius-base);
      padding: 10px;
      color: white;
      font-size: 13px;
      outline: none;

      &::placeholder {
        color: #475569;
      }

      &:focus {
        border-color: var(--primary-color);
      }
    }
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-3);
    margin-top: var(--space-5);

    button {
      padding: 8px 16px;
      border-radius: var(--radius-base);
      font-size: 13px;
      cursor: pointer;
      border: none;
      transition: all var(--duration-fast);
    }

    .btn-cancel {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #cbd5e1;

      &:hover {
        background: rgba(255, 255, 255, 0.08);
      }
    }

    .btn-submit {
      box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25);
    }
  }
}

/* 动效 */
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-up-enter-from, .slide-up-leave-to {
  opacity: 0;
  transform: translateY(20px);
}
</style>
