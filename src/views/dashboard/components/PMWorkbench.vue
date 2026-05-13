<template>
  <div class="pm-workbench-container">
    <!-- Main Content Cluster -->
    <div class="workbench-main">
      <!-- Left Engine: Project Engine (60%) -->
      <section class="project-engine custom-scrollbar">
        <header class="engine-header">
          <div class="title-group">
            <h2 class="title-text">项目详情</h2>
            <p class="subtitle-text">核心项目资产全景监察</p>
          </div>
          <div class="filter-tabs">
            <button 
              class="filter-btn glass-card"
              :class="{ 'active-all': projectFilter === 'all' }"
              @click="projectFilter = 'all'"
            >
              全部 ({{ projects.length }})
            </button>
            <button 
              class="filter-btn glass-card"
              :class="{ 'active-risk': projectFilter === 'risk' }"
              @click="projectFilter = 'risk'"
            >
              风险 ({{ riskProjectsCount }})
            </button>
          </div>
        </header>

        <div class="project-list">
          <!-- Project Cards -->
          <div 
            v-for="project in filteredProjects" 
            :key="project.id"
            class="project-card glass-card"
            :class="[
              project.severity === 'CRITICAL' ? 'critical-card animate-breath-glow' : 'warning-card',
              { 'selection-active': selectedProjectId === project.id }
            ]"
            @click="selectedProjectId = project.id"
          >
            <div class="card-top">
              <div class="card-id-info">
                <span 
                  class="id-tag"
                  :class="project.severity === 'CRITICAL' ? 'tag-critical' : 'tag-warning'"
                >
                  {{ project.id }}
                </span>
                <h3 class="card-title">{{ project.name }}</h3>
                <p class="card-desc">{{ project.desc }}</p>
              </div>
              <div class="card-meta">
                <span class="version-text">{{ project.version }}</span>
                <div v-if="project.severity === 'CRITICAL'" class="critical-label">CRITICAL</div>
              </div>
            </div>

            <div class="card-content">
              <div class="progress-container">
                <div 
                  class="progress-bar" 
                  :class="project.severity === 'CRITICAL' ? 'progress-critical' : 'progress-warning'"
                  :style="{ width: project.progress + '%' }"
                ></div>
              </div>
              
              <div class="card-details">
                <div class="team-avatars">
                  <div class="avatar-group">
                    <img v-for="(avatar, idx) in project.team" :key="idx" :src="avatar" class="avatar-img" />
                    <div v-if="project.extraTeam" class="avatar-plus">+{{ project.extraTeam }}</div>
                  </div>
                  <span class="progress-text">当前进度: {{ project.progress }}%</span>
                </div>
              </div>

              <div 
                class="hermes-insight"
                :class="project.severity === 'CRITICAL' ? 'insight-critical' : 'insight-normal'"
              >
                <span class="material-symbols-outlined insight-icon">
                  {{ project.severity === 'CRITICAL' ? 'neurology' : 'smart_toy' }}
                </span>
                <p class="insight-text" :class="{ 'italic': project.severity === 'CRITICAL' }">
                  "Hermes: {{ project.aiInsight }}"
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Right Engine: Action Engine (40%) -->
      <section class="action-engine custom-scrollbar">
        <!-- Section: Urgent Matters & Approvals -->
        <div class="action-grid">
          <div class="action-section">
            <h3 class="section-title text-alert">
              <span class="dot bg-alert"></span> 紧急事项
            </h3>
            <div class="glass-card urgent-card border-alert">
              <div class="urgent-header">
                <span class="alarm-text">ALARM</span>
                <span class="time-text">10:24 AM</span>
              </div>
              <p class="urgent-content">核心集群 O4 节点出现连接超时，可能影响同步任务。</p>
            </div>
          </div>
          
          <div class="action-section">
            <h3 class="section-title text-blue">
              <span class="dot bg-blue"></span> 待审批
            </h3>
            <div v-for="app in filteredApprovals" :key="app.id" class="glass-card approval-card border-primary">
              <span class="app-id-tag">{{ app.id }}</span>
              <h4 class="app-title">{{ app.title }}</h4>
              <button class="approve-btn" @click="handleApprove(app.id)">
                授权批准
              </button>
            </div>
          </div>
        </div>

        <!-- Section: Today's Meetings -->
        <div class="meeting-section">
          <div class="section-header">
            <h3 class="section-title text-blue">
              <span class="dot bg-blue"></span> 今日会议
            </h3>
            <span class="material-symbols-outlined action-icon">add_box</span>
          </div>
          <div class="timeline">
            <div v-for="meet in filteredMeetings" :key="meet.id" class="timeline-item">
              <div 
                class="timeline-dot"
                :class="{ 'dot-active': meet.status === 'ongoing' || meet.time.startsWith('09') }"
              ></div>
              <div class="timeline-content">
                <div class="meet-info">
                  <span class="meet-time" :class="{ 'text-primary': meet.status === 'ongoing' || meet.time.startsWith('09') }">{{ meet.time }}</span>
                  <h4 class="meet-title">{{ meet.title }}</h4>
                </div>
                <span v-if="meet.status === 'ongoing' || meet.time.startsWith('09')" class="material-symbols-outlined call-icon">video_call</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Section: Task List -->
        <div class="task-section">
          <h3 class="section-title text-blue">
            <span class="dot bg-blue"></span> 任务清单
          </h3>
          <div class="glass-card list-card">
            <div 
              v-for="task in filteredTasks" 
              :key="task.id" 
              class="list-item"
              @click="task.completed = !task.completed"
            >
              <span class="material-symbols-outlined check-icon" :class="{ 'checked': task.completed }">
                {{ task.completed ? 'check_box' : 'check_box_outline_blank' }}
              </span>
              <span class="item-text" :class="{ 'completed-text': task.completed }">{{ task.text }}</span>
            </div>
          </div>
        </div>

        <!-- Section: Personal Notes -->
        <div class="notes-section">
          <div class="section-header">
            <h3 class="section-title text-blue">
              <span class="dot bg-blue"></span> 个人随手记清单
            </h3>
            <span class="material-symbols-outlined add-icon" @click="handleAddPersonalTodo">add_circle</span>
          </div>
          <div class="glass-card list-card">
            <div 
              v-for="note in personalNotes" 
              :key="note.id" 
              class="list-item"
              @click="note.completed = !note.completed"
            >
              <span class="material-symbols-outlined check-icon" :class="{ 'checked': note.completed }">
                {{ note.completed ? 'check_circle' : 'radio_button_unchecked' }}
              </span>
              <span class="item-text" :class="{ 'completed-text': note.completed }">
                {{ note.text }}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- AI Agent Integration (Hermes Chat) -->
    <div class="hermes-agent-bar">
      <div class="agent-input-wrap frosted-input">
        <div class="agent-logo">
          <span class="material-symbols-outlined bolt-icon">bolt</span>
        </div>
        <input 
          v-model="hermesInput"
          class="agent-input" 
          placeholder="对话 Hermes AI Agent... 询问项目状态或发送指令" 
          type="text"
          @keyup.enter="handleSendMessage"
        />
        <div class="agent-actions">
          <span class="material-symbols-outlined action-tool">attachment</span>
          <span class="material-symbols-outlined action-tool">mic</span>
          <button class="send-btn" @click="handleSendMessage">
            <span class="btn-text">发送</span>
            <span class="material-symbols-outlined btn-icon">send</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAgentStore } from '@/stores/modules/agent'
import { message } from 'ant-design-vue'

const agentStore = useAgentStore()
const hermesInput = ref('')
const selectedProjectId = ref('P-102')
const projectFilter = ref<'all' | 'risk'>('all')

// Mock Data from Design
const projects = ref([
  {
    id: 'P-102',
    name: '智脑模块研发',
    desc: '下一代 AI 决策引擎的核心逻辑层开发',
    version: 'v3.4.2-alpha',
    severity: 'CRITICAL',
    progress: 35,
    team: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDr3HWUYI5ir9w2ATzUv1WDPxNQSX2dXgY1qBhffSYLt_BBdebUM2aCeB3rM3zenhf_FMuabLN74P5OdguCnCEwSN5Vn9sy3BxAGfperJo4MWluYSc4YK1-UwwnYq5IPzL5GHMs1RC73gFuENuJ4p2vTunG6cd-LptK2FHWSr0dLrSLC0MiivxIitARgumads3ioGv_y87ajmwPfTHULgnvh33PATGlYkRox2tWQdF3IQWIONyKIqAqBwzLLusKLspjjX6BJeAXAcL5',
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC6sj8sKCxcf1IBEitG2xlg3RJMT5gn3wyPsXOGO-ROTeYGOfZ1LlWKpOz7lWCFyccXV0cIaxkaUG8ZQTL8LxTFJtAgZI_4AKrZkrVehc-sRzHUZqGEpIoefsNXAAByuMxI8xJFYEduE2vS2rbBt32uPIZ_IS9fF0FNvJDnlpSo2XQrIUTsIBMrUQcH4lJtROV_YrdVxCGSSsU2lziy_0rD-G9ATQiA8ZY7QLq1C8zl-_FF0187B_ZiMeAlt0fxa7O8XAu9ofwR-_JP'
    ],
    extraTeam: 2,
    aiInsight: '逻辑层存在内存泄露风险，已锁定关键代码块。'
  },
  {
    id: 'P-085',
    name: '混合云架构迁移',
    desc: '跨区域数据冗余与负载均衡集群部署',
    version: 'v1.2.0-stable',
    severity: 'WARNING',
    progress: 68,
    team: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuAUxR_Yd8ZRPvKirwu5x9C1QTY5nw9pX9qIm0Kb0dbvK14RINKoDpH6J7pYWjcrT7Dkd8voFGxc4AdlaznVVZHzhwrn5tjKzapRklYHhWwaItUqR9rnuI5ANmDetouQdYLOZTRNxfDx9Q10m9RVhJCFumPlCjXSCwiiBZW0nyFbn0w7curSowF76Jg79r6T9UeKpz9u0nujxD96fjjouDwj83lGxpSu74mkIth7blyaIM8Hih_rsyeoilUkxEfPTqEVT9HXxifgZTTy'
    ],
    extraTeam: 4,
    aiInsight: '迁移吞吐量略低于预期，建议优化分片策略。'
  }
])

const approvals = ref([
  { id: 'NO. 88321', title: '智脑 V3.0 正式环境部署', projectId: 'P-102' }
])

const meetings = ref([
  { id: 'm1', time: '09:30 - 10:00', title: '早间项目同步站会', status: 'done', projectId: 'P-102' },
  { id: 'm2', time: '14:00 - 15:30', title: '架构评审会: 核心引擎', status: 'pending', projectId: 'P-102' }
])

const tasks = ref([
  { id: 1, text: '完善 P-102 单元测试用例', completed: true, projectId: 'P-102' },
  { id: 2, text: '提交 Q3 资源扩容申请', completed: false, projectId: 'P-085' }
])

const personalNotes = ref([
  { id: 1, text: '关注 [P-102] 内存泄露定位进度', completed: false },
  { id: 2, text: '架构演示 PPT 稿件校对', completed: true }
])

// Computed Filters
const riskProjectsCount = computed(() => projects.value.filter(p => p.severity === 'CRITICAL').length)

const filteredProjects = computed(() => {
  if (projectFilter.value === 'risk') {
    return projects.value.filter(p => p.severity === 'CRITICAL')
  }
  return projects.value
})

const filteredApprovals = computed(() => approvals.value.filter(a => a.projectId === selectedProjectId.value))
const filteredMeetings = computed(() => meetings.value.filter(m => m.projectId === selectedProjectId.value))
const filteredTasks = computed(() => tasks.value.filter(t => t.projectId === selectedProjectId.value))

// Handlers
const handleApprove = (id: string) => {
  approvals.value = approvals.value.filter(a => a.id !== id)
  message.success(`已批准授权：${id}`)
}

const handleSendMessage = () => {
  if (!hermesInput.value.trim()) return
  message.loading('Hermes 正在分析中...', 1.5)
  setTimeout(() => {
    message.success('已接收指令，正在生成建议...')
    hermesInput.value = ''
  }, 1600)
}

const handleAddPersonalTodo = () => {
  const text = prompt('输入新的随手记：')
  if (text) {
    personalNotes.value.unshift({ id: Date.now(), text, completed: false })
  }
}
</script>

<style scoped lang="scss">
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');

/* Reset and Base */
.pm-workbench-container {
  background: #0a0a0f;
  color: #e8e8e8;
  font-family: 'Geist', sans-serif;
  height: calc(100vh - 160px);
  overflow: hidden;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  position: relative;
  width: 100%;
  box-sizing: border-box;
}

.workbench-main {
  display: flex;
  flex: 1;
  overflow: hidden;
  width: 100%;
}

/* Scrollbar */
.custom-scrollbar {
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.1) transparent;
  
  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
  }
}

/* Glass Card */
.glass-card {
  background: rgba(10, 15, 30, 0.45);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

/* Animations */
@keyframes breathGlow {
  0%, 100% { box-shadow: 0 0 10px rgba(255, 77, 79, 0.15); }
  50% { box-shadow: 0 0 25px rgba(255, 77, 79, 0.4); }
}
.animate-breath-glow { animation: breathGlow 3s ease-in-out infinite; }

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in { animation: fadeIn 0.5s ease-out forwards; }

/* Left Engine */
.project-engine {
  width: 60%;
  height: 100%;
  border-right: 1px solid rgba(255, 255, 255, 0.1);
  padding: 24px;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  flex-shrink: 0;
}

.engine-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 24px;
  flex-shrink: 0;
  width: 100%;
  
  .title-text { font-size: 24px; font-weight: 600; color: #fff; margin: 0; white-space: nowrap; }
  .subtitle-text { font-size: 14px; color: #8c8c8c; margin: 4px 0 0 0; white-space: nowrap; }
}

.filter-tabs {
  display: flex;
  gap: 8px;
  
  .filter-btn {
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 12px;
    cursor: pointer;
    transition: all 0.3s;
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #8c8c8c;
    background: transparent;
    
    &.active-all { border-color: #1890ff; color: #1890ff; background: rgba(24, 144, 255, 0.1); }
    &.active-risk { border-color: #ff4d4f; color: #ff4d4f; background: rgba(255, 77, 79, 0.1); }
  }
}

.project-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 80px;
}

.project-card {
  border-radius: 12px;
  padding: 20px;
  position: relative;
  transition: all 0.3s;
  cursor: pointer;
  border-left: 4px solid transparent;
  width: 100%;
  box-sizing: border-box;
  
  &:hover { transform: translateX(4px); }
  &.critical-card { border-left-color: #ff4d4f; }
  &.warning-card { border-left-color: #faad14; }
  &.selection-active {
    background: linear-gradient(90deg, rgba(24, 144, 255, 0.1) 0%, rgba(10, 15, 30, 0.45) 100%);
    border-left-width: 4px;
    border-left-color: #1890ff !important;
  }
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.id-tag {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  font-family: monospace;
  
  &.tag-critical { color: #ff4d4f; background: rgba(255, 77, 79, 0.1); }
  &.tag-warning { color: #faad14; background: rgba(250, 173, 20, 0.1); }
}

.card-title { font-size: 20px; font-weight: 600; color: #fff; margin: 8px 0 4px 0; }
.card-desc { font-size: 12px; color: #8c8c8c; margin: 0; }
.version-text { font-size: 12px; color: #595959; }
.critical-label { font-size: 10px; color: #ff4d4f; font-weight: bold; margin-top: 4px; }

.progress-container {
  width: 100%;
  height: 6px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 16px;
}

.progress-bar {
  height: 100%;
  transition: width 1s ease-in-out;
  
  &.progress-critical { background: #ff4d4f; box-shadow: 0 0 8px #ff4d4f; }
  &.progress-warning { background: #faad14; }
}

.team-avatars {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar-group {
  display: flex;
  align-items: center;
  
  .avatar-img {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    border: 2px solid #0a0a0f;
    margin-left: -8px;
    object-fit: cover;
    &:first-child { margin-left: 0; }
  }
  
  .avatar-plus {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: #262a31;
    border: 2px solid #0a0a0f;
    margin-left: -8px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    color: #fff;
  }
}

.progress-text { font-size: 12px; color: #8c8c8c; }

.hermes-insight {
  margin-top: 16px;
  padding: 12px;
  border-radius: 6px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
  
  &.insight-critical { background: rgba(255, 77, 79, 0.05); border: 1px solid rgba(255, 77, 79, 0.1); }
  &.insight-normal { background: rgba(255, 255, 255, 0.02); border: 1px solid rgba(255, 255, 255, 0.05); }
  
  .insight-icon { font-size: 18px; color: inherit; opacity: 0.8; flex-shrink: 0; }
  .insight-text { font-size: 13px; color: #e8e8e8; margin: 0; line-height: 1.5; }
  .italic { font-style: italic; }
}

/* Right Engine */
.action-engine {
  width: 40%;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 32px;
  box-sizing: border-box;
  flex-shrink: 0;
}

.action-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.section-title {
  font-size: 12px;
  letter-spacing: 2px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  text-transform: uppercase;
  
  .dot { width: 6px; height: 6px; border-radius: 50%; }
}

.text-alert { color: #ff4d4f; }
.text-blue { color: #1890ff; }
.bg-alert { background: #ff4d4f; }
.bg-blue { background: #1890ff; }

.urgent-card {
  padding: 16px;
  border-left: 2px solid #ff4d4f;
  
  .urgent-header { display: flex; justify-content: space-between; margin-bottom: 12px; }
  .alarm-text { font-size: 12px; font-weight: bold; color: #ff4d4f; }
  .time-text { font-size: 10px; color: #595959; }
  .urgent-content { font-size: 13px; color: #e8e8e8; margin: 0; line-height: 1.4; }
}

.approval-card {
  padding: 16px;
  border-left: 2px solid #1890ff;
  
  .app-id-tag { font-size: 10px; background: rgba(24, 144, 255, 0.1); color: #1890ff; padding: 2px 6px; border-radius: 4px; }
  .app-title { font-size: 14px; font-weight: bold; color: #fff; margin: 12px 0 16px 0; }
  .approve-btn {
    width: 100%;
    padding: 8px;
    background: #1890ff;
    color: #fff;
    border: none;
    border-radius: 6px;
    font-size: 12px;
    font-weight: bold;
    cursor: pointer;
    transition: opacity 0.3s;
    &:hover { opacity: 0.9; }
  }
}

.meeting-section .section-header, .notes-section .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.action-icon, .add-icon { font-size: 20px; color: #8c8c8c; cursor: pointer; &:hover { color: #1890ff; } }

.timeline {
  position: relative;
  padding-left: 24px;
  &::before {
    content: '';
    position: absolute;
    left: 7px; top: 8px; bottom: 8px;
    width: 2px;
    background: rgba(255, 255, 255, 0.1);
  }
}

.timeline-item {
  position: relative;
  margin-bottom: 24px;
  &:last-child { margin-bottom: 0; }
}

.timeline-dot {
  position: absolute;
  left: -21px; top: 4px;
  width: 8px; height: 8px;
  border-radius: 50%;
  background: #262a31;
  border: 4px solid #0a0a0f;
  z-index: 2;
  
  &.dot-active { background: #1890ff; border-color: #0a0a0f; }
}

.timeline-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  
  .meet-time { font-size: 12px; color: #8c8c8c; font-family: monospace; }
  .text-primary { color: #1890ff; }
  .meet-title { font-size: 14px; font-weight: bold; color: #fff; margin: 4px 0 0 0; }
  .call-icon { font-size: 20px; color: #8c8c8c; cursor: pointer; &:hover { color: #1890ff; } }
}

.list-card {
  border-radius: 12px;
  overflow: hidden;
}

.list-item {
  padding: 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  cursor: pointer;
  transition: background 0.3s;
  
  &:last-child { border-bottom: none; }
  &:hover { background: rgba(255, 255, 255, 0.03); }
  
  .check-icon { font-size: 20px; color: #595959; &.checked { color: #1890ff; } }
  .item-text { font-size: 14px; color: #e8e8e8; }
  .completed-text { text-decoration: line-through; opacity: 0.5; }
}

/* Agent Bar */
.hermes-agent-bar {
  padding: 16px 24px;
  flex-shrink: 0;
}

.agent-input-wrap {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 16px;
}

.frosted-input {
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.agent-logo {
  width: 40px; height: 40px;
  background: rgba(24, 144, 255, 0.1);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(24, 144, 255, 0.2);
  margin-right: 12px;
  
  .bolt-icon { color: #1890ff; font-size: 24px; }
}

.agent-input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: #fff;
  font-size: 14px;
  &::placeholder { color: rgba(255, 255, 255, 0.3); }
}

.agent-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: 12px;
}

.action-tool { font-size: 20px; color: #8c8c8c; cursor: pointer; &:hover { color: #1890ff; } }

.send-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #1890ff;
  color: #fff;
  border: none;
  border-radius: 8px;
  padding: 6px 16px;
  cursor: pointer;
  transition: all 0.3s;
  
  &:hover { opacity: 0.9; transform: scale(1.02); }
  &:active { transform: scale(0.98); }
  
  .btn-text { font-size: 12px; font-weight: bold; }
  .btn-icon { font-size: 16px; }
}

/* Material Symbols Adjustments */
.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}

@media (max-width: 1400px) {
  .card-title { font-size: 18px; }
  .action-grid { grid-template-columns: 1fr; }
}

@media (max-width: 1100px) {
  .workbench-main { flex-direction: column; overflow-y: auto; }
  .project-engine, .action-engine { width: 100%; height: auto; border-right: none; overflow: visible; }
  .pm-workbench-container { height: auto; min-height: 100vh; }
}
</style>
