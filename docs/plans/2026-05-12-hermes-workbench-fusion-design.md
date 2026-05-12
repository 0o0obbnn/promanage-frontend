# ProManage × Hermes Agent 深度融入工作台设计规约 (Fusion Design Specification)

> [!IMPORTANT]
> **本设计完全遵循“设计先行，融合业务”的AI原生设计哲学**。
> 本设计废弃了孤立的、只供观赏的独立 "/hermes" 功能页面，取而代之的是将 Hermes Agent 这一超级 AI 引擎深深地“融化”在日常工作流的主战场——**工作台 (Workbench /dashboard)** 之中。

---

## 一、 双轨双驱多角色布局架构

工作台采用 `75% : 25%` 的科技感分栏自适应网格（CSS Grid），左侧为“个性化主工作台”，右侧为常驻的“AI 智脑副驾驶（Hermes Copilot Panel）”。

```
+------------------------------------------------------------------------------------+
|  [Warp Hub: 角色快速穿梭阀]  (项目经理 PM  |  开发人员 Dev  |  测试人员 QA)              |
+-------------------------------------------------------------------+----------------+
|                                                                   |                |
|                    左侧主工作台 (宽度 75%)                          |  右侧 AI 副驾驶 |
|                                                                   |  (宽度 25%)    |
|                                                                   |                |
|  [ROLE_PROJECT_MANAGER]:                                          | [HermesCopilot]|
|  +------------------------+  +---------------------------------+  |                |
|  | Gantt Milestone Stats  |  | Requirement 工单拆解列表         |  |   ((雷达扫描))  |
|  +------------------------+  +---------------------------------+  |                |
|                                                                   |  当前状态:      |
|  [ROLE_DEVELOPER]:                                                |  正在为您排查缺陷 |
|  +------------------------+  +---------------------------------+  |                |
|  | My Pending Tasks Card  |  | Active Bug 一键自愈卡片          |  |  CoT 思考轨迹: |
|  +------------------------+  +---------------------------------+  |  Step 1..      |
|                                                                   |  Step 2..      |
|  [ROLE_QA]:                                                       |                |
|  +------------------------+  +---------------------------------+  |  [人机协同拦截] |
|  | E2E Pipeline State     |  | Test Failures Diagnostics Card  |  |  +------------+|
|  +------------------------+  +---------------------------------+  |  | Code Diff  ||
|                                                                   |  | [立即授权]  ||
|                                                                   |  +------------+|
+-------------------------------------------------------------------+----------------+
```

---

## 二、 组件职责树与实现规范

### 1. `views/dashboard/index.vue` (重构总入口)
*   **Warp Hub (穿梭控制)**: 在页面顶部提供由 Segmented 控件组成的角色转换中心，可以在不退出当前账号的情况下无感知穿梭展示 PM、Dev、QA 的独立面板。
*   **Background Tunnel (背景穿梭)**: 内置全屏的 Concentric rings 穿梭流动粒子背景，展现 Agent 的后台驱动感。
*   **Column Division (分栏逻辑)**: 
    *   左侧挂载角色专享组件：`PMWorkbench`、`DevWorkbench`、`QAWorkbench`。
    *   右侧常驻：`HermesCopilotCard`。

### 2. `views/dashboard/components/PMWorkbench.vue` (项目经理面板)
*   **Stats**: 甘特里程碑状态、Bug 严重性指数、燃尽趋势。
*   **Context Trigger**: 工单需求表格中放置有 `[Hermes 智能拆解]` 按钮。点击时向 Pinia 派发 `setContext('PM', requirementId)`。

### 3. `views/dashboard/components/DevWorkbench.vue` (开发人员面板)
*   **Listings**: 我的待办任务卡、我的缺陷卡（Bug List）。
*   **Context Trigger**: 点击 Bug 边的 `一键 AI 自愈` 按钮，立即触发 Agent 自愈流程，向 Pinia 派发 `setContext('DEV', bugId)` 并触发 `runSelfHeal()`。

### 4. `views/dashboard/components/QAWorkbench.vue` (测试人员面板)
*   **Pipelines**: E2E 流水线节点链。
*   **Context Trigger**: 在报错的用例详情上提供 `[AI 堆栈根因排查]` 按钮，点击派发 `setContext('QA', pipelineId)` 并触发 `runPipelineDiagnostics()`。

### 5. `views/dashboard/components/HermesCopilotCard.vue` (AI 智能体副驾驶侧舱)
*   **Sweeper Radar (3D扫动雷达)**: 承载后台运行的呼吸感，节点变换时配合声音与高科技波浪圈。
*   **CoT Waterfall Timeline (瀑布思考流)**: 采用 Elastic-out 缓动与级联延时，流式呈现 Agent “检索 -> 思考 -> 自愈 -> 测试 -> 等待授权 -> 成功”的逻辑链路。
*   **Code Diff Box (代码差异比对器)**: 提供前后代码的横向/纵向对比。
*   **Authorization Interceptor (协同红线拦截器)**: 弹出拟执行命令与合并代码的确认，由开发一键 Approve。

---

## 三、 Pinia 数据管理流设计 (`src/stores/modules/agent.ts`)

为了适应上述融合工作台，Agent 状态店将存储当前激活角色，以及多角色的实时 CoT 数据流：

```typescript
export interface HermesCopilotState {
  activeRole: 'ROLE_PROJECT_MANAGER' | 'ROLE_DEVELOPER' | 'ROLE_QA';
  copilotState: 'idle' | 'thinking' | 'waiting_approval' | 'completed';
  currentContext: {
    id: string;
    title: string;
    type: 'PM' | 'DEV' | 'QA';
  } | null;
  cotSteps: Array<{
    id: string;
    stepNumber: number;
    nodeType: 'event' | 'retrieval' | 'tool_call' | 'approval' | 'success' | 'error';
    label: string;
    details?: string;
    status: 'pending' | 'running' | 'success' | 'failed';
  }>;
  pendingApproval: {
    approvalId: string;
    title: string;
    action: string;
    expectedOutcome: string;
    codeDiffBefore?: string;
    codeDiffAfter?: string;
  } | null;
}
```

---

## 四、 自动单元测试与验收要求

1.  **Vitest 单元测试覆盖率**: 状态流转（`activeRole` 切换、`copilotState` 跃迁）必须具有 100% 通过的配套测试，保障状态机的防爆性。
2.  **E2E 浏览器自动化复核**: 重构完成后，通过 `browser_subagent` 分别模拟三个角色的触发，录屏导出 `hermes_fusion_workbench_run.webp`，完成产品级高保真验收。
