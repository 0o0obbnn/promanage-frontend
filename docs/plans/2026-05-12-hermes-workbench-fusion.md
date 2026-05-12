# ProManage × Hermes 智脑驾驶舱与双向人机协作系统 Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** 实现一个高保真、极具视觉冲击力与决策深度的“PM 晨间智脑驾驶舱”与支持“直接表单修改 + 对话 Prompt 追问”的双向人机协作纠偏环。

**Architecture:** 将 PM 工作台重构为四大功能版区（简报、优先级 Timeline、情绪负载热力、主动决策流）。新增 `AIDraftOverlay.vue` 中央协作面板提供可视化子任务增删改与工期/负责人重分配。升级 `agent.ts` Pinia 状态店承载对话消息流与草稿状态变迁。

**Tech Stack:** Vue 3 Composition API, Pinia, Ant Design Vue v4, SCSS, Dayjs, Vitest.

---

### Task 1: 升级 Pinia 状态管理层以承载纠偏与对话消息流

**Files:**
- Modify: `src/stores/modules/agent.ts`
- Create Test: `src/stores/modules/__tests__/agent-hil-correction.spec.ts`

**Step 1: Write the failing test**
在 `src/stores/modules/__tests__/agent-hil-correction.spec.ts` 中写入以下针对双向纠偏、草稿自增删改、Prompt 对话交互的断言：

```typescript
import { setActivePinia, createPinia } from 'pinia'
import { describe, beforeEach, it, expect } from 'vitest'
import { useAgentStore } from '../agent'

describe('Hermes Agent HIL Correction Store Tests', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty chat messages and null active draft', () => {
    const store = useAgentStore()
    expect(store.chatMessages).toEqual([])
    expect(store.activeDraftType).toBeNull()
    expect(store.draftTasks).toEqual([])
  })

  it('should support triggerPromptCorrection updating draft tasks list', async () => {
    const store = useAgentStore()
    // 模拟开启需求拆解
    await store.triggerRequirementSplit('req-001', '智能文件直传组件')
    expect(store.copilotState).toBe('thinking')
    expect(store.activeDraftType).toBe('requirement_split')

    // 触发 prompt 纠偏
    await store.triggerPromptCorrection('指派小李负责前端，并新增安全审计任务')
    
    // 断言小李是否指派成功，以及是否增加了安全审计任务
    const hasSecurityTask = store.draftTasks.some(t => t.title.includes('安全审计'))
    expect(hasSecurityTask).toBe(true)
    const frontendTask = store.draftTasks.find(t => t.title.includes('前端'))
    expect(frontendTask?.assignee).toBe('小李')
  })

  it('should support local CRUD operations on draft tasks', () => {
    const store = useAgentStore()
    store.activeDraftType = 'requirement_split'
    store.draftTasks = [
      { id: 't1', title: '前端组件编写', assignee: '小明', priority: 'High' }
    ]

    // 更新任务
    store.updateDraftTask('t1', { assignee: '小张', priority: 'Critical' })
    expect(store.draftTasks[0]!.assignee).toBe('小张')
    expect(store.draftTasks[0]!.priority).toBe('Critical')

    // 添加任务
    store.addDraftTask()
    expect(store.draftTasks.length).toBe(2)
    expect(store.draftTasks[1]!.title).toBe('新拆解子任务')

    // 删除任务
    store.deleteDraftTask('t1')
    expect(store.draftTasks.length).toBe(1)
  })
})
```

**Step 2: Run test to verify it fails**
运行：`npx vitest run src/stores/modules/__tests__/agent-hil-correction.spec.ts`
期待：FAIL，因为 `chatMessages`、`activeDraftType`、`draftTasks`、`triggerPromptCorrection` 等变量和方法在 `agent.ts` 中尚未定义。

**Step 3: Write minimal implementation**
在 `src/stores/modules/agent.ts` 中增加这些新变量状态、响应 actions，并完善 Mock 数据返回以支持双向对话纠偏。
- `chatMessages`: 存储 `Message[]` 数组。
- `activeDraftType`: 存储 `'requirement_split' | 'what_if_simulation' | 'weekly_report' | null`。
- `draftTasks`: 存储拆解/模拟的任务。
- 增加对应 action 逻辑。

**Step 4: Run test to verify it passes**
运行：`npx vitest run src/stores/modules/__tests__/agent-hil-correction.spec.ts`
期待：PASS。

**Step 5: Commit**
```bash
git add src/stores/modules/agent.ts src/stores/modules/__tests__/agent-hil-correction.spec.ts
git commit -m "feat(store): extend agent store with HIL dialog correction & daily briefing parameters"
```

---

### Task 2: 实现高保真、支持行内编辑的中央 AI 协作草稿板 `AIDraftOverlay.vue`

**Files:**
- Create: `src/views/dashboard/components/AIDraftOverlay.vue`
- Modify: `src/views/dashboard/index.vue`

**Step 1: Write the component skeleton and tests**
创建 `AIDraftOverlay.vue`，设计其模板：
- 毛玻璃背景模糊遮罩。
- 高保真卡片容器，带有粒子边框和阴影。
- 动态判定 `activeDraftType` 渲染对应的草稿视图（需求拆解卡片、What-If 预测比对甘特、周报富文本预览）。
- 对于任务列表，每一个子任务渲染为一个卡片，双击标题可变为 input 直接编辑，指派人/优先级渲染为 Antd Select，右侧配置垃圾桶删除动作。
- 底部嵌入“Prompt 卡片局部纠偏输入框”与 `[授权应用发布]`、`[取消]` 按钮。

**Step 2: Implement full styling and logic**
```vue
<!-- AIDraftOverlay.vue 核心交互部分 -->
<template>
  <div v-if="store.activeDraftType" class="draft-overlay-stage flex items-center justify-center">
    <div class="draft-card glass-panel animate-fade-in-scale">
       <!-- 卡片精美头部与直接编辑 -->
       ...
    </div>
  </div>
</template>
```

**Step 3: Mount in `index.vue`**
将 `AIDraftOverlay.vue` 挂载到主入口，确保当状态店中的 `activeDraftType` 不为空时优雅过渡滑入。

**Step 4: Verify in Browser & Unit Tests**
确认页面在 `npx vue-tsc --noEmit` 下 100% 编译通过，不漏掉任何 props 定义。

**Step 5: Commit**
```bash
git add src/views/dashboard/components/AIDraftOverlay.vue src/views/dashboard/index.vue
git commit -m "feat(ui): implement AIDraftOverlay high-fidelity interactive staging area"
```

---

### Task 3: 重构项目经理“晨间驾驶舱” `PMWorkbench.vue`

**Files:**
- Modify: `src/views/dashboard/components/PMWorkbench.vue`

**Step 1: Refactor UI into 4 high-value functional areas**
1. **🌅 Section 1: AI Daily Pulse 晨间简报**：
   - 带有精美背景卡片，展现由 Hermes 精确总结的一句话简报，以及今日风险等级（绿黄红高亮指示器）。
2. **📅 Section 2: Today's Priorities Timeline (事找人排期)**：
   - 展现今日 agenda 垂直时间线。每项事件（变更审批、流水线报警、待拆需求）按 Critical -> High 降序卡片化。
   - 工单卡片集成 `[智能拆解]` 动作；里程碑延迟警报卡片集成 `[What-If 模拟]` 动作。
3. **👥 Section 3: 团队健康、情绪与依赖热力图**：
   - 团队人力饱满度热力百分比。
   - 情感评分预警（如“前端组最近 comments 负向情绪激增 12%，关注过载”）。
   - 第三方接口联调外部卡点阻塞时间排行。
4. **🔔 Section 4: 风险主动洞察信息流 (Proactive Stream)**：
   - 7x24 小时 AI 滚动推送小部件。

**Step 2: Connect triggers to agent store**
- 点击 `智能拆解` 触发 `store.triggerRequirementSplit(id, title)`。
- 点击 `What-If 模拟` 触发 `store.triggerWhatIfSimulation(id, title)`。

**Step 3: Verify TypeScript Compile & Styles**
运行：`npx vue-tsc --noEmit -p tsconfig.app.json`
确保无 compilation 报错。

**Step 4: Commit**
```bash
git add src/views/dashboard/components/PMWorkbench.vue
git commit -m "feat(workbench): redesign PM workbench to state-of-the-art morning cockpit"
```

---

### Task 4: 升级常驻侧舱 `HermesCopilotCard.vue` 支持实时对话纠偏

**Files:**
- Modify: `src/views/dashboard/components/HermesCopilotCard.vue`

**Step 1: Embed prompt chat input & message history**
- 嵌入一个可折叠/常驻的聊天记录面板，渲染 `store.chatMessages` 流。
- 在底部添加精美的 `a-input-search` 输入框，带有 glowing 呼吸边框，支持打字发送纠偏。

**Step 2: Bind text send to store action**
- 当用户发送文本时，调用 `store.triggerPromptCorrection(prompt)`。
- 输入框支持 Enter 发送，发送后自动将消息推入消息列表并让 Hermes 的 CoT 重新触发 “Thinking” 动画。

**Step 3: Visual Polish**
- 增加气泡动感过渡和流式显示。

**Step 4: Commit**
```bash
git add src/views/dashboard/components/HermesCopilotCard.vue
git commit -m "feat(copilot): enable dual-channel prompt correction inside Hermes sidebar card"
```

---

### Task 5: 最终集成复核与浏览器端端自动化测试验收

**Files:**
- Create Test: `src/stores/modules/__tests__/agent-final-check.spec.ts`
- Perform Browser Review

**Step 1: Run comprehensive tests**
确保 `vitest run` 所有集成测试（包含老的 `agent-integration.spec.ts` 与新的 `agent-hil-correction.spec.ts`）100% 绿色通过。

**Step 2: Execute build to output perfect package**
运行：`npm run build`
验证项目在严格的 `strictNullChecks` 和 `noUncheckedIndexedAccess` 规则下，完全无错打包。

**Step 3: Commit final build configuration**
```bash
git add src/
git commit -m "chore(release): complete high-fidelity Hermes workspace fusion and verification"
```
