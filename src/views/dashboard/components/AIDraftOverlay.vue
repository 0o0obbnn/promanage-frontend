<template>
  <transition name="overlay-slide">
    <div v-if="agentStore.activeDraftType" class="ai-draft-overlay-wrapper">
      <div class="overlay-backdrop" @click="handleClose"></div>
      
      <div class="draft-container-card glass-card animate-warp">
        <!-- 头部 -->
        <div class="draft-header">
          <div class="title-area">
            <span class="pulse-dot"></span>
            <span class="title-txt">🧠 Hermes Staging Area / 智能协作草稿箱</span>
            <span class="type-tag">{{ getDraftTypeName(agentStore.activeDraftType) }}</span>
          </div>
          <button class="close-btn" @click="handleClose">
            <CloseOutlined />
          </button>
        </div>

        <!-- 主体 -->
        <div class="draft-body">
          <!-- 左栏：方案预览 & 本地微调编辑 -->
          <div class="left-draft-pane">
            <div class="pane-title">
              <span>📋 方案草稿内容预览与本地微调</span>
              <span class="sub-desc">（PM 可在此进行直接的局部属性修改）</span>
            </div>

            <div class="pane-content">
              <!-- Mode 1: 需求拆解 -->
              <div v-if="agentStore.activeDraftType === 'requirement_split'" class="split-tasks-stage">
                <div class="draft-task-list">
                  <transition-group name="task-list">
                    <div 
                      v-for="(task, idx) in agentStore.draftTasks" 
                      :key="task.id" 
                      class="draft-task-row animate-pop-item"
                      :style="{ animationDelay: `${idx * 0.05}s` }"
                    >
                      <div class="task-num">#0{{ idx + 1 }}</div>
                      
                      <div class="task-title-field">
                        <input 
                          v-model="task.title" 
                          type="text" 
                          class="inline-task-input" 
                          placeholder="子任务名称..." 
                        />
                      </div>

                      <div class="task-meta-fields">
                        <!-- 指派人编辑 -->
                        <div class="meta-item-wrap">
                          <span class="meta-label">指派给:</span>
                          <input 
                            v-model="task.assignee" 
                            type="text" 
                            class="inline-assignee-input" 
                            placeholder="未分配" 
                          />
                        </div>

                        <!-- 优先级选择 -->
                        <div class="meta-item-wrap">
                          <span class="meta-label">优先级:</span>
                          <select v-model="task.priority" class="inline-priority-select" :class="task.priority.toLowerCase()">
                            <option value="Critical">🔴 Critical</option>
                            <option value="High">🟠 High</option>
                            <option value="Medium">🟡 Medium</option>
                            <option value="Low">🟢 Low</option>
                          </select>
                        </div>
                      </div>

                      <!-- 删除 -->
                      <button class="row-delete-btn" @click="agentStore.deleteDraftTask(task.id)">
                        <DeleteOutlined />
                      </button>
                    </div>
                  </transition-group>
                </div>

                <button class="add-task-btn" @click="agentStore.addDraftTask">
                  <PlusOutlined /> ➕ 追加子任务
                </button>
              </div>

              <!-- Mode 2: 排期模拟 -->
              <div v-else-if="agentStore.activeDraftType === 'what_if_simulation'" class="simulation-stage">
                <div v-if="agentStore.whatIfResult" class="simulation-grid">
                  <!-- 原来甘特图 vs AI 纠正后 -->
                  <div class="timeline-comparison">
                    <div class="timeline-box original">
                      <span class="box-tag">📅 原排期预计</span>
                      <div class="date-val">{{ agentStore.whatIfResult.originalDate }}</div>
                    </div>
                    
                    <div class="timeline-arrow">
                      <ThunderboltOutlined class="arrow-lightning" />
                      <div class="arrow-line"></div>
                    </div>

                    <div class="timeline-box predicted" :class="agentStore.whatIfResult.riskLevel.toLowerCase()">
                      <span class="box-tag">🚀 AI 模拟修正后</span>
                      <div class="date-val text-glow">{{ agentStore.whatIfResult.predictedDate }}</div>
                    </div>
                  </div>

                  <!-- 风险预警状态卡 -->
                  <div class="sim-risk-card" :class="agentStore.whatIfResult.riskLevel.toLowerCase()">
                    <div class="risk-header">
                      <span>⚡ 关键路径波动分析</span>
                      <span class="risk-badge">{{ getRiskLabel(agentStore.whatIfResult.riskLevel) }}</span>
                    </div>
                    <div class="risk-body">
                      {{ agentStore.whatIfResult.criticalPathChange }}
                    </div>
                  </div>

                  <!-- 原理科普小卡 -->
                  <div class="scenic-theory-info">
                    <span class="info-icon">💡</span>
                    <p class="info-text">Hermes 采用关键路径法 (CPM) 进行自动回溯模拟。此排期仅在 Staging 沙箱生效，PM 授权合并后，才将正式改写项目排期甘特图。</p>
                  </div>
                </div>
              </div>

              <!-- Mode 3: 项目周报 -->
              <div v-else-if="agentStore.activeDraftType === 'weekly_report'" class="report-stage">
                <div class="view-switch-tabs">
                  <button 
                    class="tab-btn" 
                    :class="{ active: !isExecutiveView }" 
                    @click="toggleReportView(false)"
                  >
                    🛠️ 研发详细视角
                  </button>
                  <button 
                    class="tab-btn" 
                    :class="{ active: isExecutiveView }" 
                    @click="toggleReportView(true)"
                  >
                    👑 汇报高管视角
                  </button>
                </div>

                <div class="report-preview-box">
                  <div class="report-header-preview">
                    <span class="doc-badge">WORD</span>
                    <span class="doc-title">Project_Weekly_Report_Draft.md</span>
                  </div>
                  <div class="report-content-body">
                    <div class="markdown-preview" v-html="formattedReport"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 右栏：HIL 人机纠偏交互环 -->
          <div class="right-hil-pane">
            <div class="pane-title">
              <span>🤖 Hermes 纠偏对话环</span>
              <span class="sub-desc">（通过自然语言持续校准 AI 决策）</span>
            </div>

            <!-- 消息列表 -->
            <div class="hil-chat-history" ref="chatHistoryRef">
              <div class="welcome-hint">
                <span class="hint-avatar">🤖</span>
                <div class="hint-bubble">
                  <strong>Hermes AI 协同官</strong>: PM 您好！这是我基于项目上下文制定的草稿。若有细节不合心意，请随时直接通过右下方输入框“吩咐”我修正（如：<em>“增加一个安全审计任务分拨给QA智脑”</em>，或者 <em>“切换周报到高管汇报视角”</em>）。
                </div>
              </div>

              <!-- 消息列表 -->
              <div 
                v-for="msg in agentStore.chatMessages" 
                :key="msg.id" 
                class="chat-bubble-row" 
                :class="msg.role"
              >
                <div class="avatar">{{ msg.role === 'user' ? 'PM' : '🤖' }}</div>
                <div class="bubble-content" :class="{ 'thinking': agentStore.copilotState === 'thinking' && msg.id === 'temp' }">
                  <p class="txt">{{ msg.content }}</p>
                  <span class="time">{{ formatTime(msg.timestamp) }}</span>
                </div>
              </div>

              <!-- AI 思考中占位 -->
              <div v-if="agentStore.copilotState === 'thinking'" class="chat-bubble-row assistant">
                <div class="avatar">🤖</div>
                <div class="bubble-content thinking-bubble">
                  <span class="dot"></span>
                  <span class="dot"></span>
                  <span class="dot"></span>
                </div>
              </div>
            </div>

            <!-- 快捷快捷纠错指令词 -->
            <div class="quick-prompt-chips">
              <span class="chip-label">⚡ 常用纠偏指令:</span>
              <div class="chips-container">
                <span 
                  v-for="chip in getQuickChips(agentStore.activeDraftType)" 
                  :key="chip" 
                  class="prompt-chip"
                  @click="sendQuickPrompt(chip)"
                >
                  {{ chip }}
                </span>
              </div>
            </div>

            <!-- 对话输入 -->
            <div class="hil-input-bar">
              <textarea 
                v-model="inputPrompt" 
                class="hil-textarea" 
                placeholder="在此输入您的纠偏、增加任务、修改分配或切换视角的自然语言指令..."
                @keydown.enter.prevent="handleSend"
              ></textarea>
              <button 
                class="send-btn" 
                :disabled="agentStore.copilotState === 'thinking' || !inputPrompt.trim()"
                @click="handleSend"
              >
                <SendOutlined />
              </button>
            </div>
          </div>
        </div>

        <!-- 尾部操作栏 -->
        <div class="draft-footer">
          <div class="status-left">
            <span class="status-indicator animate-pulse" :class="agentStore.copilotState">
              {{ getStatusText(agentStore.copilotState) }}
            </span>
          </div>

          <div class="actions-right">
            <button class="footer-btn reject" @click="handleReject">
              ❌ 丢弃草稿并重置
            </button>
            
            <button 
              class="footer-btn apply text-glow" 
              :disabled="agentStore.copilotState === 'thinking'"
              @click="handleApply"
            >
              ✨ 授权发布并合并至生产
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { CloseOutlined, DeleteOutlined, PlusOutlined, ThunderboltOutlined, SendOutlined } from '@ant-design/icons-vue'
import { useAgentStore } from '@/stores/modules/agent'

const agentStore = useAgentStore()
const inputPrompt = ref('')
const chatHistoryRef = ref<HTMLElement | null>(null)
const isExecutiveView = ref(false)

const getDraftTypeName = (type: string | null) => {
  if (type === 'requirement_split') return '需求智能拆分方案'
  if (type === 'what_if_simulation') return '排期模拟 What-If 沙箱'
  if (type === 'weekly_report') return '智能整合多源周报'
  return ''
}

const getStatusText = (state: string) => {
  if (state === 'thinking') return '🧠 AI 深度决策规划中...'
  if (state === 'waiting_approval') return '🟢 等待 PM 执行纠偏指令或一键合并授权'
  if (state === 'completed') return '🏁 任务授权完毕，已合并至项目看板！'
  return '🟢 正常'
}

const getRiskLabel = (risk: 'Red' | 'Yellow' | 'Green') => {
  if (risk === 'Red') return '🔴 严重延期风险'
  if (risk === 'Yellow') return '🟡 中度路径拥堵'
  return '🟢 路径高枕无忧'
}

const formatTime = (ts: number) => {
  const date = new Date(ts)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`
}

// 格式化 markdown，简单替换为 HTML 标签
const formattedReport = computed(() => {
  if (!agentStore.draftWeeklyReport) return ''
  return agentStore.draftWeeklyReport
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^\- \*\*(.*?)\*\*：(.*$)/gim, '<li><strong>$1</strong>: $2</li>')
    .replace(/^\- (.*$)/gim, '<li>$1</li>')
    .replace(/\n/g, '<br/>')
})

const getQuickChips = (type: string | null) => {
  if (type === 'requirement_split') {
    return ['增加安全审计任务并给QA智脑', '让小李全权负责前端组件', '把后端任务指派给阿伟并设置为 Critical']
  }
  if (type === 'what_if_simulation') {
    return ['如果增加1位后端资源呢？', '若去掉安全审计瓶颈呢？']
  }
  if (type === 'weekly_report') {
    return ['切换至简练的高管视角', '扩充工程交付细节描述']
  }
  return []
}

const scrollChatToEnd = () => {
  nextTick(() => {
    if (chatHistoryRef.value) {
      chatHistoryRef.value.scrollTop = chatHistoryRef.value.scrollHeight
    }
  })
}

watch(() => agentStore.chatMessages.length, () => {
  scrollChatToEnd()
})

const handleSend = async () => {
  const prompt = inputPrompt.value.trim()
  if (!prompt) return
  inputPrompt.value = ''
  
  await agentStore.triggerPromptCorrection(prompt)
  scrollChatToEnd()
}

const sendQuickPrompt = async (chip: string) => {
  await agentStore.triggerPromptCorrection(chip)
  scrollChatToEnd()
}

const toggleReportView = async (exec: boolean) => {
  isExecutiveView.value = exec
  if (exec) {
    await agentStore.triggerPromptCorrection('请帮我把周报切换成简练的高管汇报视角')
  } else {
    await agentStore.triggerPromptCorrection('请帮我切换回详细工程视角')
  }
}

const handleClose = () => {
  agentStore.resetCopilot()
}

const handleReject = () => {
  agentStore.resetCopilot()
}

const handleApply = () => {
  agentStore.applyDraftToProduction()
}
</script>

<style scoped lang="scss">
.ai-draft-overlay-wrapper {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.overlay-backdrop {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(4, 8, 15, 0.65);
  backdrop-filter: blur(16px);
}

.draft-container-card {
  position: relative;
  z-index: 1002;
  width: 90vw;
  max-width: 1200px;
  height: 85vh;
  background: rgba(14, 22, 38, 0.88);
  border: 1.5px solid rgba(0, 168, 255, 0.25);
  border-radius: 16px;
  box-shadow: 0 0 50px rgba(0, 168, 255, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  backdrop-filter: blur(25px);
}

/* 头部样式 */
.draft-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-bottom: 1.5px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.02);

  .title-area {
    display: flex;
    align-items: center;
    gap: 12px;

    .pulse-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: #00a8ff;
      box-shadow: 0 0 8px #00a8ff;
      animation: pulse 1.5s infinite;
    }

    .title-txt {
      font-size: 16px;
      font-weight: bold;
      color: #fff;
    }

    .type-tag {
      background: linear-gradient(135deg, rgba(114, 46, 209, 0.3), rgba(0, 168, 255, 0.3));
      border: 1px solid rgba(0, 168, 255, 0.4);
      padding: 2px 10px;
      border-radius: 20px;
      font-size: 11px;
      color: #00e5ff;
    }
  }

  .close-btn {
    background: transparent;
    border: none;
    color: #8c8c8c;
    font-size: 16px;
    cursor: pointer;
    transition: color 0.3s;
    &:hover { color: #fff; }
  }
}

/* 主体布局 */
.draft-body {
  flex: 1;
  display: flex;
  overflow: hidden;
  background: radial-gradient(circle at 10% 10%, rgba(24, 144, 255, 0.04), transparent);
}

.left-draft-pane {
  flex: 3;
  border-right: 1.5px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.right-hil-pane {
  flex: 2;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.15);
}

.pane-title {
  padding: 14px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  font-size: 14px;
  font-weight: bold;
  color: #e8e8e8;
  display: flex;
  align-items: center;
  gap: 8px;

  .sub-desc {
    font-size: 11px;
    color: #8c8c8c;
    font-weight: normal;
  }
}

.pane-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

/* 需求拆解样式 */
.split-tasks-stage {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
}

.draft-task-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.draft-task-row {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  padding: 12px 16px;
  gap: 14px;
  transition: all 0.3s;

  &:hover {
    background: rgba(24, 144, 255, 0.04);
    border-color: rgba(24, 144, 255, 0.3);
  }

  .task-num {
    font-family: monospace;
    font-weight: bold;
    color: #00e5ff;
    font-size: 13px;
  }

  .task-title-field {
    flex: 1;

    .inline-task-input {
      width: 100%;
      background: transparent;
      border: none;
      border-bottom: 1px dashed rgba(255, 255, 255, 0.2);
      padding: 2px 4px;
      color: #fff;
      font-size: 13px;
      outline: none;
      transition: border-color 0.3s;

      &:focus {
        border-bottom-color: #00a8ff;
      }
    }
  }

  .task-meta-fields {
    display: flex;
    align-items: center;
    gap: 16px;

    .meta-item-wrap {
      display: flex;
      align-items: center;
      gap: 6px;

      .meta-label {
        font-size: 11px;
        color: #8c8c8c;
      }

      .inline-assignee-input {
        width: 75px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 4px;
        padding: 2px 6px;
        color: #e8e8e8;
        font-size: 11px;
        outline: none;
        text-align: center;
        &:focus { border-color: #00a8ff; }
      }

      .inline-priority-select {
        background: rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.15);
        color: #e8e8e8;
        border-radius: 4px;
        font-size: 11px;
        padding: 2px 4px;
        outline: none;
        cursor: pointer;

        &.critical { color: #ff4d4f; border-color: rgba(255, 77, 79, 0.4); }
        &.high { color: #ff7875; border-color: rgba(255, 120, 117, 0.4); }
        &.medium { color: #ffd666; border-color: rgba(255, 214, 102, 0.4); }
        &.low { color: #95de64; border-color: rgba(149, 222, 100, 0.4); }
      }
    }
  }

  .row-delete-btn {
    background: transparent;
    border: none;
    color: #595959;
    font-size: 13px;
    cursor: pointer;
    transition: color 0.3s;
    &:hover { color: #ff4d4f; }
  }
}

.add-task-btn {
  align-self: flex-start;
  background: rgba(24, 144, 255, 0.1);
  border: 1px dashed rgba(24, 144, 255, 0.4);
  color: #1890ff;
  padding: 6px 14px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    background: rgba(24, 144, 255, 0.18);
    border-color: #1890ff;
    color: #fff;
  }
}

/* 排期模拟样式 */
.simulation-stage {
  height: 100%;
}

.simulation-grid {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.timeline-comparison {
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.05);
  padding: 24px;
  border-radius: 12px;
}

.timeline-box {
  flex: 1;
  max-width: 200px;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);

  .box-tag {
    font-size: 11px;
    color: #8c8c8c;
    display: block;
    margin-bottom: 8px;
  }

  .date-val {
    font-family: monospace;
    font-size: 18px;
    font-weight: bold;
    color: #fff;
  }

  &.predicted {
    background: rgba(114, 46, 209, 0.1);
    border-color: rgba(114, 46, 209, 0.4);
    box-shadow: 0 0 15px rgba(114, 46, 209, 0.15);

    &.red { border-color: #ff4d4f; background: rgba(255, 77, 79, 0.08); .date-val { color: #ff4d4f; } }
    &.yellow { border-color: #ffd666; background: rgba(255, 214, 102, 0.08); .date-val { color: #ffd666; } }
    &.green { border-color: #52c41a; background: rgba(82, 196, 26, 0.08); .date-val { color: #52c41a; } }
  }
}

.timeline-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;

  .arrow-lightning {
    color: #00e5ff;
    font-size: 18px;
    animation: bounce 1.5s infinite ease-in-out;
  }

  .arrow-line {
    width: 80px;
    height: 2px;
    background: linear-gradient(90deg, rgba(255,255,255,0.05), #00e5ff, rgba(255,255,255,0.05));
    margin-top: 4px;
  }
}

.sim-risk-card {
  border-left: 4px solid #fff;
  background: rgba(255, 255, 255, 0.01);
  padding: 16px;
  border-radius: 0 8px 8px 0;

  &.red { border-left-color: #ff4d4f; background: rgba(255, 77, 79, 0.03); }
  &.yellow { border-left-color: #ffd666; background: rgba(255, 214, 102, 0.03); }
  &.green { border-left-color: #52c41a; background: rgba(82, 196, 26, 0.03); }

  .risk-header {
    display: flex;
    justify-content: space-between;
    font-size: 13px;
    font-weight: bold;
    color: #fff;
    margin-bottom: 8px;

    .risk-badge {
      font-size: 11px;
      font-weight: normal;
    }
  }

  .risk-body {
    font-size: 12px;
    color: #a6a6a6;
    line-height: 1.6;
  }
}

.scenic-theory-info {
  display: flex;
  gap: 10px;
  background: rgba(0, 168, 255, 0.04);
  border: 1px solid rgba(0, 168, 255, 0.15);
  padding: 12px 16px;
  border-radius: 8px;

  .info-icon { font-size: 16px; }
  .info-text { font-size: 11px; color: #8c8c8c; margin: 0; line-height: 1.5; }
}

/* 项目周报样式 */
.report-stage {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
}

.view-switch-tabs {
  display: flex;
  background: rgba(0, 0, 0, 0.3);
  padding: 4px;
  border-radius: 8px;
  align-self: flex-start;

  .tab-btn {
    background: transparent;
    border: none;
    color: #8c8c8c;
    padding: 6px 14px;
    font-size: 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover { color: #fff; }
    &.active {
      background: rgba(24, 144, 255, 0.15);
      border: 1px solid rgba(24, 144, 255, 0.3);
      color: #00e5ff;
    }
  }
}

.report-preview-box {
  background: #090e18;
  border: 1.5px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 380px;

  .report-header-preview {
    background: rgba(255, 255, 255, 0.02);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    padding: 8px 16px;
    display: flex;
    align-items: center;
    gap: 8px;

    .doc-badge {
      background: #0050b3;
      color: #fff;
      font-size: 9px;
      font-weight: bold;
      padding: 1px 4px;
      border-radius: 3px;
    }

    .doc-title {
      font-family: monospace;
      font-size: 11px;
      color: #8c8c8c;
    }
  }

  .report-content-body {
    flex: 1;
    padding: 20px;
    overflow-y: auto;
  }
}

.markdown-preview {
  color: #d9d9d9;
  font-size: 12.5px;
  line-height: 1.8;

  :deep(h3) {
    color: #fff;
    font-size: 14px;
    font-weight: bold;
    margin-top: 0;
    margin-bottom: 12px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
    padding-bottom: 6px;
  }

  :deep(li) {
    margin-bottom: 8px;
    list-style-type: square;
    margin-left: 14px;
  }
}

/* 右栏：对讲/纠偏列表 */
.hil-chat-history {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.welcome-hint {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;

  .hint-avatar { font-size: 18px; }
  .hint-bubble {
    background: rgba(0, 168, 255, 0.04);
    border: 1px solid rgba(0, 168, 255, 0.1);
    color: #a6a6a6;
    font-size: 12px;
    padding: 12px 14px;
    border-radius: 0 12px 12px 12px;
    line-height: 1.6;
    em { color: #ffd666; font-style: normal; }
  }
}

.chat-bubble-row {
  display: flex;
  gap: 10px;
  max-width: 85%;

  .avatar {
    width: 28px; height: 28px;
    border-radius: 50%;
    background: rgba(255,255,255,0.06);
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 11px;
    font-weight: bold;
    color: #fff;
    flex-shrink: 0;
  }

  .bubble-content {
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.06);
    padding: 10px 14px;
    border-radius: 12px;
    position: relative;

    .txt { font-size: 12px; color: #e8e8e8; margin: 0; line-height: 1.5; }
    .time { font-size: 9px; color: #595959; display: block; text-align: right; margin-top: 4px; }
  }

  &.user {
    align-self: flex-end;
    flex-direction: row-reverse;
    
    .avatar { background: #0050b3; color: #fff; }
    .bubble-content {
      background: rgba(24, 144, 255, 0.1);
      border-color: rgba(24, 144, 255, 0.3);
      border-radius: 12px 0 12px 12px;
    }
  }

  &.assistant {
    align-self: flex-start;

    .avatar { background: rgba(114, 46, 209, 0.2); border: 1px solid rgba(114, 46, 209, 0.4); color: #9254de; }
    .bubble-content {
      background: rgba(114, 46, 209, 0.05);
      border-color: rgba(114, 46, 209, 0.2);
      border-radius: 0 12px 12px 12px;
    }
  }
}

.thinking-bubble {
  display: flex;
  gap: 4px;
  align-items: center;
  padding: 12px 18px;

  .dot {
    width: 6px; height: 6px;
    background: #00a8ff;
    border-radius: 50%;
    animation: dotBounce 1.4s infinite ease-in-out both;

    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
  }
}

/* 快捷词汇 */
.quick-prompt-chips {
  padding: 10px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  background: rgba(0,0,0,0.1);

  .chip-label { font-size: 11px; color: #595959; display: block; margin-bottom: 6px; }
  .chips-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .prompt-chip {
    background: rgba(255, 255, 255, 0.02);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: #8c8c8c;
    font-size: 11px;
    padding: 3px 10px;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.3s;

    &:hover {
      background: rgba(0, 168, 255, 0.08);
      border-color: rgba(0, 168, 255, 0.3);
      color: #00e5ff;
    }
  }
}

/* 输入栏 */
.hil-input-bar {
  display: flex;
  padding: 14px 16px;
  background: rgba(0,0,0,0.25);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  gap: 12px;
  align-items: center;

  .hil-textarea {
    flex: 1;
    height: 38px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 6px;
    color: #fff;
    font-size: 12px;
    padding: 8px 12px;
    resize: none;
    outline: none;
    transition: all 0.3s;

    &:focus {
      border-color: #00a8ff;
      background: rgba(255, 255, 255, 0.05);
      box-shadow: 0 0 8px rgba(0, 168, 255, 0.15);
    }
  }

  .send-btn {
    width: 38px; height: 38px;
    background: linear-gradient(135deg, #0050b3, #002766);
    border: 1px solid rgba(0, 80, 179, 0.4);
    border-radius: 6px;
    color: #fff;
    font-size: 14px;
    cursor: pointer;
    display: flex;
    justify-content: center;
    align-items: center;
    transition: all 0.3s;

    &:disabled {
      background: rgba(255, 255, 255, 0.02);
      border-color: rgba(255,255,255,0.05);
      color: #434343;
      cursor: not-allowed;
    }

    &:not(:disabled):hover {
      background: linear-gradient(135deg, #1890ff, #0050b3);
      box-shadow: 0 0 10px rgba(24, 144, 255, 0.4);
    }
  }
}

/* 底部样式 */
.draft-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  border-top: 1.5px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.02);

  .status-left {
    .status-indicator {
      font-size: 11px;
      padding: 4px 10px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      gap: 6px;

      &.waiting_approval { background: rgba(82, 196, 26, 0.08); color: #52c41a; border: 1px solid rgba(82, 196, 26, 0.2); }
      &.thinking { background: rgba(24, 144, 255, 0.08); color: #1890ff; border: 1px solid rgba(24, 144, 255, 0.2); }
    }
  }

  .actions-right {
    display: flex;
    gap: 12px;
  }

  .footer-btn {
    padding: 8px 18px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.3s;

    &.reject {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #bfbfbf;

      &:hover {
        background: rgba(255, 77, 79, 0.1);
        border-color: #ff4d4f;
        color: #ff4d4f;
      }
    }

    &.apply {
      background: linear-gradient(135deg, #722ed1, #1890ff);
      border: none;
      color: #fff;
      box-shadow: 0 0 15px rgba(114, 46, 209, 0.3);

      &:hover {
        opacity: 0.9;
        transform: translateY(-1px);
        box-shadow: 0 0 22px rgba(114, 46, 209, 0.5);
      }
    }
  }
}

/* 动效 */
@keyframes pulse {
  0% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.2); opacity: 1; box-shadow: 0 0 12px #00a8ff; }
  100% { transform: scale(1); opacity: 0.8; }
}

@keyframes dotBounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* Transitions */
.overlay-slide-enter-active, .overlay-slide-leave-active {
  transition: all 0.4s ease;
}
.overlay-slide-enter-from, .overlay-slide-leave-to {
  opacity: 0;
  transform: scale(0.96);
}

.task-list-enter-active, .task-list-leave-active {
  transition: all 0.3s ease;
}
.task-list-enter-from, .task-list-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
