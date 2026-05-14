<template>
  <div class="pm-workbench">

    <!-- 顶部问候 + 全局脉搏 -->
    <header class="pulse-header glass-card">
      <div class="greeting">
        <span class="greeting-text">{{ greetingText }}，刘经理</span>
        <span class="greeting-date">{{ currentDate }}</span>
      </div>
      <div class="pulse-metrics">
        <div class="metric">
          <span class="metric-num">{{ projects.length }}</span>
          <span class="metric-label">活跃项目</span>
        </div>
        <div class="metric risk" v-if="riskCount > 0">
          <span class="metric-num">{{ riskCount }}</span>
          <span class="metric-label">风险预警</span>
        </div>
        <div class="metric">
          <span class="metric-num">{{ approvals.length }}</span>
          <span class="metric-label">待审批</span>
        </div>
        <div class="metric">
          <span class="metric-num">{{ todayTasks.filter(t => !t.done).length }}</span>
          <span class="metric-label">今日待办</span>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn-outline" @click="riskFilter = !riskFilter">
          {{ riskFilter ? '查看全部' : '只看风险' }}
        </button>
      </div>
    </header>

    <!-- AI 晨报 -->
    <section class="morning-brief glass-card ai-glow" :class="{ collapsed: briefCollapsed }">
      <div class="brief-header" @click="briefCollapsed = !briefCollapsed">
        <div class="brief-title-row">
          <span class="material-symbols-outlined ai-icon">psychology</span>
          <span class="brief-title">AI 智能简报</span>
          <span class="brief-time">{{ briefTime }} 生成</span>
        </div>
        <span class="material-symbols-outlined collapse-btn">{{ briefCollapsed ? 'expand_more' : 'expand_less' }}</span>
      </div>
      <div class="brief-body">
        <div v-for="item in briefItems" :key="item.id" class="brief-item" :class="item.level">
          <span class="brief-level-dot"></span>
          <p class="brief-text">{{ item.text }}</p>
          <button v-if="item.action" class="brief-action-btn" @click="item.action">{{ item.actionLabel }}</button>
        </div>
      </div>
    </section>

    <!-- 主网格：项目矩阵 + 右侧辅助区 -->
    <div class="main-grid">

      <!-- 左：项目健康矩阵 -->
      <section class="project-section glass-card">
        <div class="section-header">
          <h2 class="section-title">项目概览</h2>
          <span class="section-badge">{{ filteredProjects.length }} 个项目</span>
        </div>
        <div class="project-grid">
          <div
            v-for="proj in filteredProjects"
            :key="proj.id"
            class="project-card"
            :class="[`risk-${proj.risk}`, { active: selectedId === proj.id }]"
            @click="selectedId = proj.id"
          >
            <div class="card-top">
              <h3 class="proj-name">{{ proj.name }}</h3>
              <span class="risk-badge" :class="proj.risk">{{ riskLabel(proj.risk) }}</span>
            </div>
            <div class="progress-row">
              <div class="progress-track">
                <div class="progress-fill" :style="{ width: proj.progress + '%' }" :class="proj.risk"></div>
              </div>
              <span class="progress-pct">{{ proj.progress }}%</span>
            </div>
            <div class="proj-meta">
              <span>截止 {{ proj.deadline }}</span>
              <span>{{ proj.teamSize }} 人</span>
              <span>本周完成 {{ proj.weekDone }} 项</span>
            </div>
            <div class="ai-insight">
              <span class="material-symbols-outlined">tips_and_updates</span>
              <p>{{ proj.aiInsight }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 右：辅助面板 -->
      <aside class="side-panel">

        <!-- 今日日程 -->
        <section class="glass-card schedule-card">
          <div class="section-header">
            <h2 class="section-title">今日日程</h2>
            <span class="current-time">{{ currentTime }}</span>
          </div>
          <div class="timeline">
            <div v-for="evt in todaySchedule" :key="evt.id" class="timeline-item" :class="evt.status">
              <div class="tl-dot"></div>
              <div class="tl-content">
                <span class="tl-time">{{ evt.time }}</span>
                <span class="tl-title">{{ evt.title }}</span>
                <span v-if="evt.status === 'ongoing'" class="tl-badge ongoing">进行中</span>
                <span v-else-if="evt.status === 'soon'" class="tl-badge soon">即将开始</span>
              </div>
            </div>
          </div>
        </section>

        <!-- 待审批 -->
        <section class="glass-card approval-card">
          <div class="section-header">
            <h2 class="section-title">待我审批</h2>
            <span class="section-badge warn">{{ filteredApprovals.length }}</span>
          </div>
          <div class="approval-list">
            <div v-for="app in filteredApprovals" :key="app.id" class="approval-item">
              <div class="app-info">
                <span class="app-title">{{ app.title }}</span>
                <span class="app-meta">{{ app.requester }} · {{ app.time }}</span>
                <span class="ai-suggest" :class="app.aiSuggest">
                  <span class="material-symbols-outlined">{{ app.aiSuggest === 'approve' ? 'check_circle' : app.aiSuggest === 'reject' ? 'cancel' : 'schedule' }}</span>
                  AI 建议{{ app.aiSuggestLabel }}
                </span>
              </div>
              <div class="app-actions">
                <button class="btn-approve" @click="doApprove(app.id)">通过</button>
                <button class="btn-reject" @click="doReject(app.id)">拒绝</button>
              </div>
            </div>
          </div>
        </section>

        <!-- 团队动态 -->
        <section class="glass-card feed-card">
          <div class="section-header">
            <h2 class="section-title">团队动态</h2>
          </div>
          <div class="feed-list">
            <div v-for="feed in teamFeed" :key="feed.id" class="feed-item">
              <div class="feed-avatar" :style="{ background: feed.color }">{{ feed.name[0] }}</div>
              <div class="feed-content">
                <span class="feed-text"><strong>{{ feed.name }}</strong> {{ feed.action }}</span>
                <span class="feed-time">{{ feed.time }}</span>
              </div>
            </div>
          </div>
        </section>

      </aside>
    </div>

    <!-- 今日待办 -->
    <section class="glass-card todo-section">
      <div class="section-header">
        <h2 class="section-title">今日待办</h2>
        <button class="btn-text" @click="addTodo">+ 新增</button>
      </div>
      <div class="todo-grid">
        <div v-for="task in todayTasks" :key="task.id" class="todo-item" :class="{ done: task.done }" @click="task.done = !task.done">
          <span class="todo-check" :class="{ checked: task.done }"></span>
          <span class="todo-text">{{ task.text }}</span>
          <span class="todo-tag" :class="task.priority">{{ task.priorityLabel }}</span>
        </div>
      </div>
    </section>

    <!-- AI 对话输入栏 -->
    <div class="ai-input-bar glass-card">
      <span class="material-symbols-outlined ai-prompt-icon">auto_awesome</span>
      <input
        v-model="agentInput"
        class="ai-input"
        placeholder="向 AI 提问或发出指令..."
        @keyup.enter="sendToAgent"
      />
      <button class="ai-send-btn" @click="sendToAgent">
        <span class="material-symbols-outlined">send</span>
      </button>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAgentStore } from '@/stores/modules/agent'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'

const agentStore = useAgentStore()
const agentInput = ref('')
const selectedId = ref('P-102')
const riskFilter = ref(false)
const briefCollapsed = ref(false)

// 动态时间
const currentDate = computed(() => dayjs().format('YYYY年MM月DD日 dddd'))
const currentTime = computed(() => dayjs().format('HH:mm'))
const briefTime = computed(() => dayjs().subtract(2, 'minute').format('HH:mm'))
const greetingText = computed(() => {
  const h = dayjs().hour()
  if (h < 12) return '早上好'
  if (h < 18) return '下午好'
  return '晚上好'
})

// 数据
const projects = ref([
  { id: 'P-102', name: '智脑模块研发', risk: 'critical', progress: 35, deadline: '06-30', teamSize: 8, weekDone: 3, aiInsight: '逻辑层存在内存泄露风险，建议今日与架构师确认定位方案。' },
  { id: 'P-085', name: '混合云架构迁移', risk: 'warning', progress: 68, deadline: '07-15', teamSize: 5, weekDone: 7, aiInsight: '吞吐量略低于预期，建议优化分片策略。' },
  { id: 'P-097', name: '客户门户 2.0', risk: 'normal', progress: 82, deadline: '05-28', teamSize: 4, weekDone: 9, aiInsight: '进度健康，UI 验收阶段建议提前排期。' },
])

const approvals = ref([
  { id: 'A-001', title: '智脑 V3.0 正式环境部署', requester: '张工', time: '1小时前', projectId: 'P-102', aiSuggest: 'hold', aiSuggestLabel: '缓批' },
  { id: 'A-002', title: '客户门户 CDN 费用追加', requester: '李经理', time: '3小时前', projectId: 'P-097', aiSuggest: 'approve', aiSuggestLabel: '通过' },
])

const todaySchedule = ref([
  { id: 's1', time: '09:30', title: '早间项目同步站会', status: 'done' },
  { id: 's2', time: '14:00', title: '架构评审会 — P-102', status: 'ongoing' },
  { id: 's3', time: '16:30', title: '客户演示准备', status: 'soon' },
  { id: 's4', time: '18:00', title: 'Q3 资源规划讨论', status: 'upcoming' },
])

const todayTasks = ref([
  { id: 1, text: '确认 P-102 内存泄露定位进度', done: false, priority: 'high', priorityLabel: '紧急' },
  { id: 2, text: '审批智脑 V3.0 部署申请', done: false, priority: 'high', priorityLabel: '紧急' },
  { id: 3, text: '提交 Q3 资源扩容申请', done: false, priority: 'medium', priorityLabel: '今日' },
  { id: 4, text: '架构演示 PPT 稿件校对', done: true, priority: 'low', priorityLabel: '已完成' },
])

const teamFeed = ref([
  { id: 1, name: '张工', action: '完成了「API 网关优化」任务', time: '10分钟前', color: '#06b6d4' },
  { id: 2, name: '王设', action: '上传了「客户门户 UI 终稿」文档', time: '32分钟前', color: '#8b5cf6' },
  { id: 3, name: '陈测', action: '提交了「P-097 回归测试报告」', time: '1小时前', color: '#f59e0b' },
  { id: 4, name: '刘后', action: '修复了 P-102 内存泄露 #3 问题', time: '2小时前', color: '#22c55e' },
])

const briefItems = ref([
  { id: 1, level: 'critical', text: 'P-102 进度落后 3 个工作日，内存泄露问题尚未定位，建议今日跟进。', action: null, actionLabel: '' },
  { id: 2, level: 'warning', text: '今日 14:00 架构评审会距现在 2 小时，议题材料尚未确认。', action: null, actionLabel: '' },
  { id: 3, level: 'info', text: 'P-097 本周进度良好，预计提前 2 天完成，可考虑提前安排客户演示。', action: null, actionLabel: '' },
])

// Computed
const riskCount = computed(() => projects.value.filter(p => p.risk === 'critical').length)
const filteredProjects = computed(() => riskFilter.value ? projects.value.filter(p => p.risk === 'critical') : projects.value)
const filteredApprovals = computed(() => approvals.value)

const riskLabel = (risk: string) => ({ critical: '高风险', warning: '关注', normal: '健康' }[risk] ?? risk)

// Actions
const doApprove = (id: string) => {
  approvals.value = approvals.value.filter(a => a.id !== id)
  message.success('已审批通过')
}
const doReject = (id: string) => {
  approvals.value = approvals.value.filter(a => a.id !== id)
  message.warning('已拒绝')
}
const addTodo = () => {
  const text = prompt('新增待办：')
  if (text) todayTasks.value.unshift({ id: Date.now(), text, done: false, priority: 'medium', priorityLabel: '今日' })
}
const sendToAgent = () => {
  if (!agentInput.value.trim()) return
  agentStore.sendMessage(agentInput.value)
  agentInput.value = ''
}
</script>

<style scoped lang="scss">
.pm-workbench {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  height: 100%;
  overflow-y: auto;
  padding-bottom: var(--space-xl);
  scrollbar-width: thin;
  scrollbar-color: var(--border-strong) transparent;
  &::-webkit-scrollbar { width: 4px; }
  &::-webkit-scrollbar-thumb { background: var(--border-strong); border-radius: 4px; }
}

.glass-card {
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-sm);
  padding: var(--space-md) var(--space-lg);
  position: relative;
  &::before {
    content: '';
    position: absolute;
    top: 0; left: 0; width: 24px; height: 24px;
    border-top: 1px solid var(--accent-primary);
    border-left: 1px solid var(--accent-primary);
    border-radius: var(--radius-xs) 0 0 0;
    opacity: 0.6;
  }
}

.ai-glow {
  border-color: rgba(34, 197, 94, 0.3);
  box-shadow: 0 0 20px rgba(34, 197, 94, 0.06);
}

/* ── Pulse Header ── */
.pulse-header {
  display: flex;
  align-items: center;
  gap: var(--space-xl);
  flex-wrap: wrap;
  padding: var(--space-md) var(--space-lg);
  &::before { display: none; }
}
.greeting {
  display: flex;
  flex-direction: column;
  min-width: 200px;
  .greeting-text { font-size: var(--font-size-lg); font-weight: 600; color: var(--text-primary); }
  .greeting-date { font-size: var(--font-size-xs); color: var(--text-muted); margin-top: 2px; }
}
.pulse-metrics {
  display: flex;
  gap: var(--space-xl);
  flex: 1;
}
.metric {
  display: flex;
  flex-direction: column;
  align-items: center;
  .metric-num { font-size: 28px; font-weight: 700; color: var(--text-primary); line-height: 1; font-family: var(--font-display); }
  .metric-label { font-size: 11px; color: var(--text-muted); margin-top: 4px; }
  &.risk .metric-num { color: var(--accent-error); text-shadow: 0 0 12px rgba(236, 72, 153, 0.4); }
}
.header-actions { margin-left: auto; }

/* ── Morning Brief ── */
.morning-brief { cursor: default; transition: all 0.3s; }
.brief-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  user-select: none;
  .brief-title-row {
    display: flex;
    align-items: center;
    gap: var(--space-sm);
    .ai-icon { font-size: 20px; color: var(--accent-primary); }
    .brief-title { font-size: var(--font-size-base); font-weight: 600; color: var(--text-primary); }
    .brief-time { font-size: 11px; color: var(--text-muted); margin-left: var(--space-sm); }
  }
  .collapse-btn { color: var(--text-muted); font-size: 20px; transition: transform 0.2s; }
}
.brief-body {
  margin-top: var(--space-md);
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  overflow: hidden;
  transition: max-height 0.3s ease;
  max-height: 300px;
}
.collapsed .brief-body { max-height: 0; margin-top: 0; }
.brief-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-xs);
  &.critical { background: rgba(236, 72, 153, 0.08); border-left: 2px solid var(--accent-error); }
  &.warning { background: rgba(245, 158, 11, 0.08); border-left: 2px solid #f59e0b; }
  &.info { background: rgba(6, 182, 212, 0.06); border-left: 2px solid var(--accent-secondary); }
  .brief-level-dot {
    width: 6px; height: 6px; border-radius: 50%; margin-top: 6px; flex-shrink: 0;
    .critical & { background: var(--accent-error); box-shadow: 0 0 8px rgba(236, 72, 153, 0.5); animation: pulse 2s infinite; }
    .warning & { background: #f59e0b; }
    .info & { background: var(--accent-secondary); }
  }
  .brief-text { font-size: 13px; color: var(--text-secondary); line-height: 1.5; flex: 1; margin: 0; }
}

/* ── Main Grid ── */
.main-grid {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: var(--space-md);
  min-height: 0;
}

/* ── Project Section ── */
.project-section { display: flex; flex-direction: column; }
.project-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: var(--space-md);
  margin-top: var(--space-md);
}
.project-card {
  background: rgba(2, 6, 23, 0.4);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xs);
  padding: var(--space-md);
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
  &:hover { border-color: var(--accent-secondary); transform: translateY(-2px); }
  &.active { border-color: var(--accent-primary); background: rgba(34, 197, 94, 0.05); }
  &.risk-critical { border-top: 2px solid var(--accent-error); background: rgba(236, 72, 153, 0.04); }
  &.risk-warning { border-top: 2px solid #f59e0b; }
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-sm);
  .proj-name { font-size: var(--font-size-base); font-weight: 600; color: var(--text-primary); margin: 0; }
}
.risk-badge {
  font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 10px; white-space: nowrap;
  &.critical { background: rgba(236, 72, 153, 0.15); color: var(--accent-error); animation: pulse-badge 2s infinite; }
  &.warning { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
  &.normal { background: rgba(34, 197, 94, 0.15); color: var(--accent-primary); }
}
.progress-row {
  display: flex; align-items: center; gap: var(--space-sm); margin-bottom: var(--space-sm);
  .progress-track { flex: 1; height: 6px; background: var(--bg-tertiary); border-radius: 3px; overflow: hidden; }
  .progress-fill {
    height: 100%; border-radius: 3px; transition: width 0.6s ease;
    &.normal { background: var(--accent-primary); box-shadow: 0 0 6px rgba(34, 197, 94, 0.4); }
    &.warning { background: #f59e0b; }
    &.critical { background: var(--accent-error); }
  }
  .progress-pct { font-size: 12px; color: var(--text-secondary); font-family: var(--font-mono); }
}
.proj-meta {
  display: flex; gap: var(--space-md); font-size: 11px; color: var(--text-muted);
  margin-bottom: var(--space-sm);
}
.ai-insight {
  display: flex; gap: 6px; align-items: flex-start;
  padding: var(--space-sm);
  background: rgba(34, 197, 94, 0.05); border-radius: var(--radius-xs);
  .material-symbols-outlined { font-size: 14px; color: var(--accent-primary); flex-shrink: 0; }
  p { font-size: 12px; color: var(--text-secondary); margin: 0; line-height: 1.5; }
}

/* ── Side Panel ── */
.side-panel { display: flex; flex-direction: column; gap: var(--space-md); min-width: 0; }
.section-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: var(--space-sm);
  .section-title { font-size: 13px; font-weight: 600; color: var(--text-secondary); margin: 0; letter-spacing: 0.05em; }
  .section-badge {
    font-size: 11px; color: var(--text-muted); background: var(--bg-tertiary);
    padding: 2px 8px; border-radius: 10px;
    &.warn { background: rgba(236, 72, 153, 0.15); color: var(--accent-error); }
  }
  .current-time { font-size: 13px; font-family: var(--font-mono); color: var(--accent-primary); }
}

/* ── Schedule ── */
.timeline { padding-left: 4px; }
.timeline-item {
  display: flex; gap: var(--space-sm); padding: 8px 0; position: relative;
  &:not(:last-child) .tl-content::after {
    content: ''; position: absolute; left: -17px; top: 28px; bottom: -8px; width: 1px;
    background: var(--border-subtle);
  }
  &.done .tl-dot { background: var(--bg-tertiary); border-color: var(--border-subtle); }
  &.done .tl-time, &.done .tl-title { opacity: 0.4; }
  &.ongoing .tl-dot { background: var(--accent-primary); border-color: var(--accent-primary); box-shadow: 0 0 8px rgba(34,197,94,0.5); animation: pulse 2s infinite; }
  &.soon .tl-dot { background: #f59e0b; border-color: #f59e0b; }
}
.tl-dot {
  width: 8px; height: 8px; border-radius: 50%; border: 2px solid var(--border-default);
  flex-shrink: 0; margin-top: 4px; position: relative;
}
.tl-content { display: flex; flex-direction: column; gap: 2px; }
.tl-time { font-size: 11px; font-family: var(--font-mono); color: var(--text-muted); }
.tl-title { font-size: 13px; color: var(--text-primary); font-weight: 500; }
.tl-badge {
  font-size: 10px; padding: 1px 6px; border-radius: 8px; width: fit-content;
  &.ongoing { background: rgba(34,197,94,0.15); color: var(--accent-primary); }
  &.soon { background: rgba(245,158,11,0.15); color: #f59e0b; }
}

/* ── Approvals ── */
.approval-item {
  display: flex; justify-content: space-between; align-items: flex-start;
  padding: var(--space-sm) 0; border-bottom: 1px solid var(--border-subtle);
  &:last-child { border-bottom: none; }
}
.app-info { display: flex; flex-direction: column; gap: 3px; flex: 1; min-width: 0; }
.app-title { font-size: 13px; color: var(--text-primary); font-weight: 500; }
.app-meta { font-size: 11px; color: var(--text-muted); }
.ai-suggest {
  display: flex; align-items: center; gap: 4px; font-size: 11px; width: fit-content;
  padding: 2px 6px; border-radius: 8px;
  .material-symbols-outlined { font-size: 12px; }
  &.approve { background: rgba(34,197,94,0.12); color: var(--accent-primary); }
  &.reject { background: rgba(236,72,153,0.12); color: var(--accent-error); }
  &.hold { background: rgba(245,158,11,0.12); color: #f59e0b; }
}
.app-actions { display: flex; flex-direction: column; gap: 4px; margin-left: var(--space-sm); }
.btn-approve {
  font-size: 11px; padding: 3px 10px; background: rgba(34,197,94,0.15); color: var(--accent-primary);
  border: 1px solid rgba(34,197,94,0.3); cursor: pointer; border-radius: var(--radius-xs);
  &:hover { background: rgba(34,197,94,0.25); }
}
.btn-reject {
  font-size: 11px; padding: 3px 10px; background: transparent; color: var(--text-muted);
  border: 1px solid var(--border-subtle); cursor: pointer; border-radius: var(--radius-xs);
  &:hover { color: var(--accent-error); border-color: var(--accent-error); }
}

/* ── Feed ── */
.feed-item {
  display: flex; gap: var(--space-sm); padding: 6px 0;
  border-bottom: 1px solid var(--border-subtle);
  &:last-child { border-bottom: none; }
}
.feed-avatar {
  width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center;
  justify-content: center; font-size: 12px; font-weight: 700; color: #0f172a; flex-shrink: 0;
}
.feed-content { display: flex; flex-direction: column; gap: 2px; }
.feed-text { font-size: 12px; color: var(--text-secondary); line-height: 1.4; }
.feed-time { font-size: 11px; color: var(--text-muted); }

/* ── Todo ── */
.todo-section { padding: var(--space-md) var(--space-lg); }
.todo-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: var(--space-sm); margin-top: var(--space-sm);
}
.todo-item {
  display: flex; align-items: center; gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: var(--bg-tertiary); border-radius: var(--radius-xs);
  cursor: pointer; transition: all 0.15s;
  &:hover { background: rgba(255,255,255,0.04); }
  &.done { opacity: 0.45; }
  &.done .todo-text { text-decoration: line-through; }
}
.todo-check {
  width: 14px; height: 14px; border: 1px solid var(--border-strong); border-radius: 3px; flex-shrink: 0;
  &.checked { background: var(--accent-primary); border-color: var(--accent-primary); }
}
.todo-text { font-size: 13px; color: var(--text-secondary); flex: 1; }
.todo-tag {
  font-size: 10px; padding: 1px 6px; border-radius: 8px;
  &.high { background: rgba(236,72,153,0.15); color: var(--accent-error); }
  &.medium { background: rgba(6,182,212,0.12); color: var(--accent-secondary); }
  &.low { background: var(--bg-tertiary); color: var(--text-muted); }
}

/* ── AI Input Bar ── */
.ai-input-bar {
  display: flex; align-items: center; gap: var(--space-md);
  padding: 12px var(--space-lg); border-radius: var(--radius-sm);
  border-color: rgba(34,197,94,0.2);
  transition: border-color 0.2s;
  &::before { display: none; }
  &:focus-within { border-color: rgba(34,197,94,0.5); box-shadow: 0 0 16px rgba(34,197,94,0.08); }
  .ai-prompt-icon { font-size: 20px; color: var(--accent-primary); }
  .ai-input {
    flex: 1; background: transparent; border: none; outline: none;
    color: var(--text-primary); font-size: 14px;
    &::placeholder { color: var(--text-muted); }
  }
  .ai-send-btn {
    background: rgba(34,197,94,0.15); border: 1px solid rgba(34,197,94,0.3);
    color: var(--accent-primary); cursor: pointer; padding: 6px 8px;
    border-radius: var(--radius-xs); display: flex; align-items: center;
    &:hover { background: rgba(34,197,94,0.25); }
    .material-symbols-outlined { font-size: 18px; }
  }
}

/* ── Utility ── */
.btn-outline {
  background: transparent; border: 1px solid var(--border-strong);
  color: var(--text-secondary); font-size: 12px; padding: 5px 14px;
  cursor: pointer; border-radius: var(--radius-xs);
  &:hover { border-color: var(--accent-primary); color: var(--accent-primary); }
}
.btn-text {
  background: none; border: none; color: var(--accent-primary);
  font-size: 13px; cursor: pointer; padding: 0;
  &:hover { opacity: 0.8; }
}

/* ── Animations ── */
@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(1.4); }
}
@keyframes pulse-badge {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

/* ── Responsive ── */
@media (max-width: 1100px) {
  .main-grid { grid-template-columns: 1fr; }
  .side-panel { display: grid; grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 768px) {
  .side-panel { grid-template-columns: 1fr; }
  .project-grid { grid-template-columns: 1fr; }
}
</style>
