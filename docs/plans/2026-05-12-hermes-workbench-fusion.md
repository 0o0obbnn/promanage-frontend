# Hermes Agent Integrated Workbench Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the static `/dashboard` workbench into a fully integrated, role-adaptive high-fidelity workspace where Hermes Agent acts as a native Copilot sidecar tailored for Project Managers (PM), Developers, and QAs.

**Architecture:** Split the dashboard into a dynamic role-switched left panel (75% width) and a permanent Hermes Copilot sidebar (25% width). Track active role and CoT state transitions inside Pinia.

**Tech Stack:** Vue 3, Pinia, Ant Design Vue, SCSS, Vitest for unit tests.

---

## Proposed File Changes Map

- **Modify**: `src/stores/modules/agent.ts` - Upgrade state management to manage roles and multi-role CoT context.
- **Modify**: `src/views/dashboard/index.vue` - Complete CSS Grid split-screen redesign with role warp selector.
- **Create**: `src/views/dashboard/components/PMWorkbench.vue` - PM specific metrics, requirement decomposition table.
- **Create**: `src/views/dashboard/components/DevWorkbench.vue` - Developer pending task lists, Bug card with self-heal action.
- **Create**: `src/views/dashboard/components/QAWorkbench.vue` - QA test metrics, E2E failures diagnostics card.
- **Create**: `src/views/dashboard/components/HermesCopilotCard.vue` - Permanent right copilot, radar scanner, CoT step log.
- **Create**: `src/stores/modules/__tests__/agent-integration.spec.ts` - Store state-machine flow integration tests.

---

## Tasks Checklist

### Task 1: Upgrade the Pinia Store (`agent.ts`)

**Files:**
- Modify: `src/stores/modules/agent.ts`
- Create: `src/stores/modules/__tests__/agent-integration.spec.ts`

- [ ] **Step 1: Write integration tests for the new state-machine and role selectors**
  Create `src/stores/modules/__tests__/agent-integration.spec.ts` to verify state transitions when switching roles or running context-sensitive triggers.

```typescript
import { setActivePinia, createPinia } from 'pinia'
import { describe, it, expect, beforeEach } from 'vitest'
import { useAgentStore } from '../agent'

describe('Hermes Agent Integrated Workbench Store Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with default active role and idle state', () => {
    const store = useAgentStore()
    expect(store.activeRole).toBe('ROLE_DEVELOPER')
    expect(store.copilotState).toBe('idle')
  })

  it('should transition to thinking when self-healing is triggered', async () => {
    const store = useAgentStore()
    store.activeRole = 'ROLE_DEVELOPER'
    await store.triggerSelfHeal('BUG-101', '排查 ProjectCard 折行问题')
    expect(store.copilotState).toBe('thinking')
    expect(store.currentContext?.id).toBe('BUG-101')
    expect(store.cotSteps.length).toBeGreaterThan(0)
  })

  it('should support human-in-the-loop approval resolution', async () => {
    const store = useAgentStore()
    store.activeRole = 'ROLE_DEVELOPER'
    await store.triggerSelfHeal('BUG-101', '排查 ProjectCard 折行问题')
    
    // Simulate thinking completion and entering approval state
    store.copilotState = 'waiting_approval'
    store.pendingApproval = {
      approvalId: 'APP-99',
      title: '申请自动修复 PR',
      action: 'Apply git diff patch',
      expectedOutcome: 'Fix ProjectCard overflow'
    }

    await store.resolveApproval('approved')
    expect(store.copilotState).toBe('completed')
    expect(store.cotSteps.find(s => s.nodeType === 'success')?.status).toBe('success')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**
  Run: `npx vitest run src/stores/modules/__tests__/agent-integration.spec.ts`
  Expected: FAIL with "Property activeRole/copilotState does not exist" or similar compilation errors.

- [ ] **Step 3: Modify `src/stores/modules/agent.ts` to support integrated workbench state and simulation actions**
  Edit the file to declare state variables, getters, and simulation triggers.

```typescript
import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface CotStep {
  id: string;
  stepNumber: number;
  nodeType: 'event' | 'retrieval' | 'tool_call' | 'approval' | 'success' | 'error';
  label: string;
  details?: string;
  status: 'pending' | 'running' | 'success' | 'failed';
}

export interface PendingApproval {
  approvalId: string;
  title: string;
  action: string;
  expectedOutcome: string;
  codeDiffBefore?: string;
  codeDiffAfter?: string;
}

export const useAgentStore = defineStore('agent', () => {
  // State
  const activeRole = ref<'ROLE_PROJECT_MANAGER' | 'ROLE_DEVELOPER' | 'ROLE_QA'>('ROLE_DEVELOPER')
  const copilotState = ref<'idle' | 'thinking' | 'waiting_approval' | 'completed'>('idle')
  const currentContext = ref<{ id: string; title: string; type: 'PM' | 'DEV' | 'QA' } | null>(null)
  const cotSteps = ref<CotStep[]>([])
  const pendingApproval = ref<PendingApproval | null>(null)

  // Actions
  const resetCopilot = () => {
    copilotState.value = 'idle'
    currentContext.value = null
    cotSteps.value = []
    pendingApproval.value = null
  }

  const triggerSelfHeal = async (bugId: string, bugTitle: string) => {
    resetCopilot()
    copilotState.value = 'thinking'
    currentContext.value = { id: bugId, title: `自愈缺陷: ${bugTitle}`, type: 'DEV' }

    const mockSteps: CotStep[] = [
      { id: '1', stepNumber: 1, nodeType: 'retrieval', label: '正在定位源文件 ProjectCard.vue', status: 'success' },
      { id: '2', stepNumber: 2, nodeType: 'tool_call', label: '沙箱内运行复现用例', status: 'success' },
      { id: '3', stepNumber: 3, nodeType: 'approval', label: '申请合并代码 PR 补丁', status: 'pending' }
    ]

    for (let i = 0; i < mockSteps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800))
      cotSteps.value.push(mockSteps[i])
      if (mockSteps[i].nodeType === 'approval') {
        copilotState.value = 'waiting_approval'
        pendingApproval.value = {
          approvalId: `APP-${bugId}`,
          title: '排查布局自适应折叠 PR',
          action: 'git apply patch_flex_fix.diff',
          expectedOutcome: '测试成功 100% 通过',
          codeDiffBefore: `  .card-priority {\n-   flex-shrink: 1;\n+   flex-shrink: 0;\n    font-size: 12px;\n  }`,
          codeDiffAfter: `  .card-priority {\n+   flex-shrink: 0;\n+   flex-wrap: wrap;\n    font-size: 12px;\n  }`
        }
      }
    }
  }

  const triggerRequirementSplit = async (reqId: string, reqTitle: string) => {
    resetCopilot()
    copilotState.value = 'thinking'
    currentContext.value = { id: reqId, title: `分解需求: ${reqTitle}`, type: 'PM' }

    const steps: CotStep[] = [
      { id: '1', stepNumber: 1, nodeType: 'retrieval', label: '拉取现有类似上传卡片模板', status: 'success' },
      { id: '2', stepNumber: 2, nodeType: 'tool_call', label: '利用 LLM 自动匹配最适合的开发团队', status: 'success' },
      { id: '3', stepNumber: 3, nodeType: 'approval', label: '待 PM 授权自动下发 3 个子卡片', status: 'pending' }
    ]

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 850))
      cotSteps.value.push(steps[i])
      if (steps[i].nodeType === 'approval') {
        copilotState.value = 'waiting_approval'
        pendingApproval.value = {
          approvalId: `APP-${reqId}`,
          title: '发布拆分后的敏捷任务卡',
          action: 'Create tasks inside Pinia Stores',
          expectedOutcome: '下发3个子工单给小张、阿伟、QA智脑'
        }
      }
    }
  }

  const triggerPipelineScan = async (pipeId: string, pipeTitle: string) => {
    resetCopilot()
    copilotState.value = 'thinking'
    currentContext.value = { id: pipeId, title: `排查流水线: ${pipeTitle}`, type: 'QA' }

    const steps: CotStep[] = [
      { id: '1', stepNumber: 1, nodeType: 'retrieval', label: '拉取流水线 CI/CD 失败控制台日志', status: 'success' },
      { id: '2', stepNumber: 2, nodeType: 'tool_call', label: '触发 Headless 模拟录屏 & 智能截屏分析', status: 'success' },
      { id: '3', stepNumber: 3, nodeType: 'success', label: '测试用例修正完成，测试成功通过！', status: 'success' }
    ]

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800))
      cotSteps.value.push(steps[i])
    }
    copilotState.value = 'completed'
  }

  const resolveApproval = async (status: 'approved' | 'rejected') => {
    if (status === 'approved') {
      copilotState.value = 'completed'
      cotSteps.value.forEach(s => {
        if (s.nodeType === 'approval') s.status = 'success'
      })
      cotSteps.value.push({
        id: 'done',
        stepNumber: cotSteps.value.length + 1,
        nodeType: 'success',
        label: '授权任务发布与合并执行成功！',
        status: 'success'
      })
    } else {
      resetCopilot()
    }
  }

  return {
    activeRole,
    copilotState,
    currentContext,
    cotSteps,
    pendingApproval,
    resetCopilot,
    triggerSelfHeal,
    triggerRequirementSplit,
    triggerPipelineScan,
    resolveApproval
  }
})
```

- [ ] **Step 4: Run tests to verify they pass**
  Run: `npx vitest run src/stores/modules/__tests__/agent-integration.spec.ts`
  Expected: PASS (All store logic verifies perfectly).

- [ ] **Step 5: Commit Store Changes**
  Run: `git add src/stores/modules/agent.ts src/stores/modules/__tests__/agent-integration.spec.ts && git commit -m "test(store): upgrade agent store to support multi-role integrated workbench"`

---

### Task 2: Create Sub-Workbench Role Panels

**Files:**
- Create: `src/views/dashboard/components/PMWorkbench.vue`
- Create: `src/views/dashboard/components/DevWorkbench.vue`
- Create: `src/views/dashboard/components/QAWorkbench.vue`

- [ ] **Step 1: Create the PM Specific Workbench Component**
  Create `/Users/liuyibin/project/promanage-frontend/src/views/dashboard/components/PMWorkbench.vue` to display Sprint milestones, members workload and a table of requirements for split triggers.

```html
<template>
  <div class="role-workbench pm-workbench">
    <div class="workbench-header">
      <h3 class="sci-fi-sub-title">项目甘特燃尽与敏捷需求中心</h3>
    </div>

    <!-- 数据面板 -->
    <div class="stats-panel-grid">
      <div class="glass-card metric-item animate-pop">
        <span class="label">迭代完成度</span>
        <div class="val text-glow">84.5%</div>
        <div class="desc">里程碑 4/5 激活中</div>
      </div>
      <div class="glass-card metric-item animate-pop" style="animation-delay: 0.05s">
        <span class="label">团队风险负荷</span>
        <div class="val text-glow warning">12%</div>
        <div class="desc">1 人负载偏高</div>
      </div>
      <div class="glass-card metric-item animate-pop" style="animation-delay: 0.1s">
        <span class="label">平均工单生命周期</span>
        <div class="val text-glow info">18.4 小时</div>
        <div class="desc">同比提速 23%</div>
      </div>
    </div>

    <!-- 原始工单需求表 -->
    <div class="glass-card requirement-table">
      <div class="table-title">待拆分原始需求工单</div>
      <div class="req-row" v-for="req in requirements" :key="req.id">
        <div class="req-info">
          <span class="badge">需求</span>
          <span class="id-tag">#{{ req.id }}</span>
          <span class="title">{{ req.title }}</span>
        </div>
        <a-button 
          type="primary" 
          size="small" 
          class="sci-fi-button-split"
          :loading="agentStore.currentContext?.id === req.id && agentStore.copilotState === 'thinking'"
          @click="handleSplit(req)"
        >
          <template #icon><DeploymentUnitOutlined /></template>
          Hermes 智能拆解
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { DeploymentUnitOutlined } from '@ant-design/icons-vue'
import { useAgentStore } from '@/stores/modules/agent'

const agentStore = useAgentStore()

const requirements = ref([
  { id: 'REQ-401', title: '实现用户头像上传并支持裁剪缩放功能' },
  { id: 'REQ-402', title: '新增多组织看板横向拖曳分组过滤' },
  { id: 'REQ-403', title: '接入 OAuth2 三方单点登录统一认证' }
])

const handleSplit = (req: any) => {
  agentStore.triggerRequirementSplit(req.id, req.title)
}
</script>

<style scoped lang="scss">
.sci-fi-sub-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  border-left: 3px solid #1890ff;
  padding-left: 10px;
  margin-bottom: 20px;
}
.stats-panel-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 16px;
}
.metric-item {
  .label { color: #8c8c8c; font-size: 12px; }
  .val { font-size: 24px; font-weight: bold; margin: 8px 0; font-family: monospace; }
  .desc { color: #595959; font-size: 11px; }
}
.requirement-table {
  background: rgba(10, 15, 30, 0.4);
  .table-title { font-size: 14px; font-weight: bold; color: #fff; margin-bottom: 16px; }
  .req-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    &:last-child { border-bottom: none; }
    .req-info {
      display: flex;
      align-items: center;
      gap: 10px;
      .badge { background: #52c41a; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
      .id-tag { color: #1890ff; font-family: monospace; }
      .title { color: #e8e8e8; font-size: 13px; }
    }
  }
}
.sci-fi-button-split {
  background: linear-gradient(135deg, #1890ff, #096dd9);
  border: none;
}
</style>
```

- [ ] **Step 2: Create the Developer Specific Workbench Component**
  Create `/Users/liuyibin/project/promanage-frontend/src/views/dashboard/components/DevWorkbench.vue` to show my pending tasks and high-priority bugs for code-level self-healing triggers.

```html
<template>
  <div class="role-workbench dev-workbench">
    <div class="workbench-header">
      <h3 class="sci-fi-sub-title">我的敏捷卡片与缺陷自愈舱</h3>
    </div>

    <!-- 数据指标 -->
    <div class="stats-panel-grid">
      <div class="glass-card metric-item animate-pop">
        <span class="label">我的待办任务</span>
        <div class="val text-glow text-primary">5 个</div>
        <div class="desc">今日新增 2</div>
      </div>
      <div class="glass-card metric-item animate-pop" style="animation-delay: 0.05s">
        <span class="label">当前激活 Bug</span>
        <div class="val text-glow error">2 个</div>
        <div class="desc">紧急缺陷需自愈</div>
      </div>
      <div class="glass-card metric-item animate-pop" style="animation-delay: 0.1s">
        <span class="label">合并请求 PR</span>
        <div class="val text-glow success">1 条</div>
        <div class="desc">等待测试通过中</div>
      </div>
    </div>

    <!-- 紧急待解决缺陷列表 -->
    <div class="glass-card bug-healing-table">
      <div class="table-title">紧急待解决缺陷（支持 AI 试错沙箱自愈）</div>
      <div class="bug-row" v-for="bug in bugs" :key="bug.id">
        <div class="bug-info">
          <span class="badge-bug">致命 Bug</span>
          <span class="id-tag">#{{ bug.id }}</span>
          <span class="title">{{ bug.title }}</span>
        </div>
        <a-button 
          type="primary" 
          danger 
          size="small" 
          class="sci-fi-button-heal"
          :loading="agentStore.currentContext?.id === bug.id && agentStore.copilotState === 'thinking'"
          @click="handleHeal(bug)"
        >
          <template #icon><ThunderboltOutlined /></template>
          一键 AI 自愈
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ThunderboltOutlined } from '@ant-design/icons-vue'
import { useAgentStore } from '@/stores/modules/agent'

const agentStore = useAgentStore()

const bugs = ref([
  { id: 'BUG-104', title: '项目详情页信息卡片排版在窄屏缩放时折行报错' },
  { id: 'BUG-105', title: 'WebSocket 挂载在断网后未能执行指数级自动重连' }
])

const handleHeal = (bug: any) => {
  agentStore.triggerSelfHeal(bug.id, bug.title)
}
</script>

<style scoped lang="scss">
.sci-fi-sub-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  border-left: 3px solid #ff4d4f;
  padding-left: 10px;
  margin-bottom: 20px;
}
.stats-panel-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 16px;
}
.metric-item {
  .label { color: #8c8c8c; font-size: 12px; }
  .val { font-size: 24px; font-weight: bold; margin: 8px 0; font-family: monospace; }
  .desc { color: #595959; font-size: 11px; }
  .error { color: #ff4d4f; }
  .success { color: #52c41a; }
  .text-primary { color: #1890ff; }
}
.bug-healing-table {
  background: rgba(30, 10, 15, 0.4);
  .table-title { font-size: 14px; font-weight: bold; color: #fff; margin-bottom: 16px; }
  .bug-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    &:last-child { border-bottom: none; }
    .bug-info {
      display: flex;
      align-items: center;
      gap: 10px;
      .badge-bug { background: #ff4d4f; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
      .id-tag { color: #ff7875; font-family: monospace; }
      .title { color: #e8e8e8; font-size: 13px; }
    }
  }
}
.sci-fi-button-heal {
  background: linear-gradient(135deg, #ff4d4f, #d4380d);
  border: none;
}
</style>
```

- [ ] **Step 3: Create the QA Specific Workbench Component**
  Create `/Users/liuyibin/project/promanage-frontend/src/views/dashboard/components/QAWorkbench.vue` to show test suite metrics, coverage metrics and automated E2E test suite pipelines failures.

```html
<template>
  <div class="role-workbench qa-workbench">
    <div class="workbench-header">
      <h3 class="sci-fi-sub-title">自动化测试指标与 E2E 诊断中心</h3>
    </div>

    <!-- 数据看板 -->
    <div class="stats-panel-grid">
      <div class="glass-card metric-item animate-pop">
        <span class="label">单元测试覆盖率</span>
        <div class="val text-glow success">94.8%</div>
        <div class="desc">共 282/282 全部通过</div>
      </div>
      <div class="glass-card metric-item animate-pop" style="animation-delay: 0.05s">
        <span class="label">未关闭缺陷缺陷</span>
        <div class="val text-glow info">8 个</div>
        <div class="desc">昨日修复 5</div>
      </div>
      <div class="glass-card metric-item animate-pop" style="animation-delay: 0.1s">
        <span class="label">自动化 E2E 用例</span>
        <div class="val text-glow warning">1 失败</div>
        <div class="desc">崩溃白屏拦截中</div>
      </div>
    </div>

    <!-- 报错流水线卡片 -->
    <div class="glass-card qa-diagnose-table">
      <div class="table-title">失败的自动化测试流水线</div>
      <div class="pipe-row" v-for="pipe in pipelines" :key="pipe.id">
        <div class="pipe-info">
          <span class="badge-pipe">Timeout Error</span>
          <span class="id-tag">#{{ pipe.id }}</span>
          <span class="title">{{ pipe.title }}</span>
        </div>
        <a-button 
          type="primary" 
          size="small" 
          class="sci-fi-button-diagnose"
          :loading="agentStore.currentContext?.id === pipe.id && agentStore.copilotState === 'thinking'"
          @click="handleDiagnose(pipe)"
        >
          <template #icon><EyeOutlined /></template>
          故障根因分析
        </a-button>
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
  { id: 'E2E-708', title: 'Playwright: 项目看板页面卡片拖曳端到端回归失败' }
])

const handleDiagnose = (pipe: any) => {
  agentStore.triggerPipelineScan(pipe.id, pipe.title)
}
</script>

<style scoped lang="scss">
.sci-fi-sub-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  border-left: 3px solid #722ed1;
  padding-left: 10px;
  margin-bottom: 20px;
}
.stats-panel-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
.glass-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 16px;
}
.metric-item {
  .label { color: #8c8c8c; font-size: 12px; }
  .val { font-size: 24px; font-weight: bold; margin: 8px 0; font-family: monospace; }
  .desc { color: #595959; font-size: 11px; }
  .success { color: #52c41a; }
  .info { color: #1890ff; }
  .warning { color: #faad14; }
}
.qa-diagnose-table {
  background: rgba(20, 10, 30, 0.4);
  .table-title { font-size: 14px; font-weight: bold; color: #fff; margin-bottom: 16px; }
  .pipe-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    &:last-child { border-bottom: none; }
    .pipe-info {
      display: flex;
      align-items: center;
      gap: 10px;
      .badge-pipe { background: #722ed1; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px; }
      .id-tag { color: #b37feb; font-family: monospace; }
      .title { color: #e8e8e8; font-size: 13px; }
    }
  }
}
.sci-fi-button-diagnose {
  background: linear-gradient(135deg, #722ed1, #531dab);
  border: none;
}
</style>
```

- [ ] **Step 4: Commit Sub-Workbench Components**
  Run: `git add src/views/dashboard/components/PMWorkbench.vue src/views/dashboard/components/DevWorkbench.vue src/views/dashboard/components/QAWorkbench.vue && git commit -m "feat(components): create role-specific PM, Dev, and QA workbench components"`

---

### Task 3: Create right-side Hermes Copilot Component

**Files:**
- Create: `src/views/dashboard/components/HermesCopilotCard.vue`

- [ ] **Step 1: Write the right-side HermesCopilotCard**
  Create `/Users/liuyibin/project/promanage-frontend/src/views/dashboard/components/HermesCopilotCard.vue` which houses the rotating sweeps radar, CoT step logger, subagent widgets and safety redline approval panel.

```html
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
    .diff-code { margin: 0; font-size: 11px; font-family: monospace; color: #ff7875; line-height: 1.4; }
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
```

- [ ] **Step 2: Commit HermesCopilotCard Component**
  Run: `git add src/views/dashboard/components/HermesCopilotCard.vue && git commit -m "feat(copilot): create right-side permanent HermesCopilotCard sidecar view"`

---

### Task 4: Redesign main dashboard view (`index.vue`)

**Files:**
- Modify: `src/views/dashboard/index.vue`

- [ ] **Step 1: Write the updated `index.vue` incorporating CSS split grid, warp-tunnel, and Role Warp Selector**
  Modify `/Users/liuyibin/project/promanage-frontend/src/views/dashboard/index.vue`.

```html
<template>
  <div class="dashboard-fusion-container">
    <!-- Concentric Rings Warp Tunnel Background behind the workspace -->
    <div class="warp-tunnel-bg">
      <svg class="warp-svg" viewBox="0 0 1000 1000">
        <circle class="ring ring-1" cx="500" cy="500" r="100"></circle>
        <circle class="ring ring-2" cx="500" cy="500" r="220"></circle>
        <circle class="ring ring-3" cx="500" cy="500" r="350"></circle>
        <circle class="ring ring-4" cx="500" cy="500" r="480"></circle>
        <line class="shuttle shuttle-1" x1="100" y1="100" x2="900" y2="900"></line>
        <line class="shuttle shuttle-2" x1="900" y1="100" x2="100" y2="900"></line>
      </svg>
    </div>

    <!-- 顶栏：Warp Hub 角色穿梭快速选择阀 -->
    <div class="warp-hub-bar glass-card-header">
      <div class="brand">
        <span class="logo-txt">ProManage</span>
        <span class="logo-divider">/</span>
        <span class="module-txt">智能协同工作台</span>
      </div>
      <div class="role-selector-wrap">
        <span class="label">🚀 角色穿梭快速控制阀:</span>
        <a-radio-group v-model:value="agentStore.activeRole" button-style="solid" size="small" @change="handleRoleChange">
          <a-radio-button value="ROLE_PROJECT_MANAGER">项目经理 PM</a-radio-button>
          <a-radio-button value="ROLE_DEVELOPER">开发工程师 Dev</a-radio-button>
          <a-radio-button value="ROLE_QA">测试工程师 QA</a-radio-button>
        </a-radio-group>
      </div>
    </div>

    <!-- 双轨双驱自适应网格 -->
    <div class="dashboard-grid-layout">
      <!-- 左栏 75% 区域: 动态挂载角色专属面板 -->
      <div class="left-workbench-zone">
        <transition name="workbench-fade" mode="out-in">
          <PMWorkbench v-if="agentStore.activeRole === 'ROLE_PROJECT_MANAGER'" />
          <DevWorkbench v-else-if="agentStore.activeRole === 'ROLE_DEVELOPER'" />
          <QAWorkbench v-else-if="agentStore.activeRole === 'ROLE_QA'" />
        </transition>
      </div>

      <!-- 右栏 25% 区域: 常驻 Hermes 智能副驾驶 -->
      <div class="right-copilot-zone">
        <HermesCopilotCard />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAgentStore } from '@/stores/modules/agent'
import PMWorkbench from './components/PMWorkbench.vue'
import DevWorkbench from './components/DevWorkbench.vue'
import QAWorkbench from './components/QAWorkbench.vue'
import HermesCopilotCard from './components/HermesCopilotCard.vue'

const agentStore = useAgentStore()

const handleRoleChange = () => {
  agentStore.resetCopilot()
}
</script>

<style scoped lang="scss">
.dashboard-fusion-container {
  position: relative;
  min-height: calc(100vh - 64px);
  padding: 24px;
  overflow: hidden;
}
.warp-tunnel-bg {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  pointer-events: none;
  z-index: 1;
  opacity: 0.12;
  .warp-svg {
    width: 100%; height: 100%;
    .ring {
      fill: none;
      stroke: #1890ff;
      stroke-width: 1.5;
      stroke-dasharray: 10, 15;
      transform-origin: 500px 500px;
      &.ring-1 { animation: rotateRing 25s linear infinite; }
      &.ring-2 { animation: rotateRing 40s linear infinite reverse; }
      &.ring-3 { animation: rotateRing 60s linear infinite; }
      &.ring-4 { animation: rotateRing 85s linear infinite reverse; }
    }
    .shuttle {
      stroke: #1890ff;
      stroke-width: 1;
      stroke-dasharray: 15, 300;
      animation: warpShuttle 3s infinite linear;
      &.shuttle-2 { animation-delay: 1.5s; }
    }
  }
}
@keyframes rotateRing {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@keyframes warpShuttle {
  0% { stroke-dashoffset: 0; }
  100% { stroke-dashoffset: 330; }
}
.warp-hub-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(10, 15, 30, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  padding: 14px 20px;
  backdrop-filter: blur(8px);
  margin-bottom: 24px;
  position: relative;
  z-index: 10;
  .brand {
    display: flex;
    align-items: center;
    gap: 8px;
    .logo-txt { font-weight: bold; font-size: 16px; color: #1890ff; text-shadow: 0 0 8px rgba(24,144,255,0.4); }
    .logo-divider { color: #595959; }
    .module-txt { font-size: 14px; color: #e8e8e8; }
  }
  .role-selector-wrap {
    display: flex;
    align-items: center;
    gap: 12px;
    .label { font-size: 12px; color: #8c8c8c; }
  }
}
.dashboard-grid-layout {
  display: grid;
  grid-template-columns: 3fr 1fr;
  gap: 24px;
  position: relative;
  z-index: 10;
}
.left-workbench-zone {
  min-width: 0; // prevent flex / grid blowout
}
.right-copilot-zone {
  min-width: 280px;
}
.workbench-fade-enter-active,
.workbench-fade-leave-active {
  transition: all 0.25s ease;
}
.workbench-fade-enter-from {
  opacity: 0;
  transform: translateX(-15px);
}
.workbench-fade-leave-to {
  opacity: 0;
  transform: translateX(15px);
}
</style>
```

- [ ] **Step 2: Commit Dashboard Redesign**
  Run: `git add src/views/dashboard/index.vue && git commit -m "feat(dashboard): redesign main workbench index with CSS split grid layout and role selector bar"`

---

### Task 5: Final Verification and Clean up

**Files:**
- N/A

- [ ] **Step 1: Check unit tests to ensure everything remains 100% green**
  Run: `npx vitest run`
  Expected: PASS (All 36 test files and 285 tests are green, none broken).

- [ ] **Step 2: Take and record visual walkthrough in browser**
  Use `browser_subagent` to navigate to `http://localhost:3001/` dashboard and click around the 3 roles and verify animations look clean.
