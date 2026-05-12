# ProManage × Hermes 智脑驾驶舱与双向人机协作系统设计规约 (Design Specification)

> [!IMPORTANT]
> **本设计完全遵循“人机协作、事找人、可视化纠偏”的 AI 原生体验哲学**。
> 本设计废弃了传统的、只能单纯上报数据的单调工作台，取而代之的是一个功能充沛、极具科技感与决策干预力的 **“PM 晨间智脑驾驶舱（Morning Cockpit）”**，并引入了全新的 **双向人机协作与纠偏控制反馈环（Human-in-the-Loop Correction Loop）**。

---

## 一、 整体交互架构：双轨联动 + 中央 AI 协作场 (Option A Layout)

系统采用 `70% : 30%` 的自适应黄金分栏布局，辅以中央悬浮式“AI 协作草稿台（AI Draft Overlay Stage）”作为核心交互枢纽。

```
+-------------------------------------------------------------------------------------------------------------+
|  [Warp Hub: 角色快速穿梭阀]  (项目经理 PM  |  开发人员 Dev  |  测试人员 QA)                                              |
+-------------------------------------------------------------------------+-----------------------------------+
|                                                                         |                                   |
|                     左侧主驾驶舱 (70% 画布)                              |        右侧 AI 伴侣 (30% 面板)     |
|                                                                         |                                   |
|  +-------------------------------------------------------------------+  |  +-----------------------------+  |
|  |  [🌅 AI Daily Pulse 晨间简报]: “今天健康度 94%, 发现 1 项延期风险...”   |  |  |    Hermes 智能副驾驶       |  |
|  +-------------------------------------------------------------------+  |  +-----------------------------+  |
|  +-----------------------------------+ +-----------------------------+  |  +-----------------------------+  |
|  |  [📅 Today's Agenda 优先级排期]    | |  [📊 Insight & Progress Panel] |  |  |                             |  |
|  |  - 1. 审批: Hotfix 授权 (Critical) | |  - Milestone Gantt Chart    |  |  |  (( 雷达扫描中 ))           |  |
|  |  - 2. 决策: 智能需求拆解 (High)     | |  - Burn-down Rates          |  |  |                             |  |
|  |  - 3. 响应: 里程碑偏差规避 (Medium)  | |  [呼叫 Hermes 自动排班]       |  |  |  CoT 思考轨迹瀑布:           |  |
|  +-----------------------------------+ +-----------------------------+  |  |  > Step 1: 分析代码库...    |  |
|  +-----------------------------------+ +-----------------------------+  |  |  > Step 2: 匹配类似 Bug...  |  |
|  |  [👥 团队负载与情绪/依赖监控]        | |  [🔔 AI 风险洞察推送流]        |  |  |                             |  |
|  |  - 前端组情绪负面警报 (72分)        | |  - “项目 A 延期概率升至 75%” |  |  |  [💬 Prompt 纠偏对话区]      |  |
|  |  - 外部卡点: 等待第三方联调          | |  - “建议后端负载前置到测试组”|  |  |  +-------------------------+|  |
|  +-----------------------------------+ +-----------------------------+  |  |  | 输入纠偏指令/反馈...      ||  |
|                                                                         |  |  | [发送]                  ||  |
|                                                                         |  |  +-------------------------+|  |
|                                                                         |  +-----------------------------+  |
+-------------------------------------------------------------------------+-----------------------------------+
|                                                                                                             |
|                                 【中央 AI 协作草稿台 (Central AI Draft Overlay)】                            |
|    +---------------------------------------------------------------------------------------------------+    |
|    |  🌟 AI 方案草稿: 【智能图片上传组件 - 拆解草稿】                                                    |    |
|    |  +---------------------------------------------------------------------------------------------+  |    |
|    |  |  [子任务 1]: 前端图片裁剪与压缩卡片 (双击可编辑) | 指派: [小李  ▼] | 优先级: [High ▼] | [🗑️]      |  |    |
|    |  |  [子任务 2]: 后端 OSS 文件对象直传 API (双击可编辑) | 指派: [小张  ▼] | 优先级: [High ▼] | [🗑️]      |  |    |
|    |  |  + [新增子工单]                                                                             |  |    |
|    |  +---------------------------------------------------------------------------------------------+  |    |
|    |                                                                                                   |    |
|    |  [💬 卡片内局部 Prompt 修正]: ____________________ [提交修正]        [❌ 取消草稿]  [✔️ 授权应用发布]    |    |
|    +---------------------------------------------------------------------------------------------------+    |
+-------------------------------------------------------------------------------------------------------------+
```

---

## 二、 核心功能区块：PM 晨间驾驶舱 MVP

### 1. 宏观项目仪表盘与反模式预警 (`PMWorkbench.vue`)
*   **红黄绿灯健康分**：基于项目进度延迟、缺陷积压率、团队过载率，实时计算 0-100 健康指数。
*   **反模式（Anti-Pattern）实时审计**：
    *   **需求漫灌（Scope Creep）**：超出承诺容量预警。
    *   **长期救火（Endless Firefighting）**：缺陷修复占总工时比例超标。
    *   **并行爆炸（Parallel Explosion）**：核心骨干多项目分配冲突。

### 2. 优先级排期与今日决策面板 (`PMWorkbench.vue`)
*   **事找人排期**：将原本琐碎的未决事项（需求变更、发版审批、延期响应、会议待办）通过 Hermes AI 智能提炼为单一时间轴，根据紧迫度（Critical > High > Medium > Low）降序呈现，PM 拥有“一击式决策”触点。
*   **What-If 排期模拟器入口**：提供快捷交互节点。

### 3. 团队情绪与外部依赖透视
*   **情绪警报器**：分析 Sprint 评论、异常转办、缺陷描述中的文本情感，预警团队过载或消极态势（如“前端组负面情绪上升”），指导 PM 进行及时沟通。
*   **单点风险与卡点监控**：高亮标识“独占代码模块的唯一核心骨干”（核心单点风险）及正在等第三方系统联调的卡点。

---

## 三、 双向人机协作纠偏环 (HITL Correction) 实现规范

当 PM 在驾驶舱触发任何复杂任务（如：**工单需求拆解**、**What-If 排期模拟演练**、**周报自动生成**）时，系统启动协作纠偏环：

### 1. 级联数据流动机制
1.  **AI 分析**：PM 触发动作，右侧 `HermesCopilotCard` 启动 CoT，并在中央滑出 `AIDraftOverlay` 草稿视图。
2.  **可视化编辑**：`AIDraftOverlay` 将 AI 的计算草稿转换为**完全交互式的表单元素**：
    *   PM 可以直接双击修改文本。
    *   通过下拉框直接重指派负责人、优先级。
    *   点击垃圾箱删除不合理任务，或一键点击 `[新增子任务]` 自定义插单。
3.  **Prompt 追问修正**：草稿下方和 Copilot 侧部的对话框深度绑定。PM 输入（例如：*“加一个对于直传安全审计的任务”*），草稿进入 Loading，Hermes 重新推理并局部差分刷新草稿列表。
4.  **授权应用**：点击 `[✔️ 授权应用发布]` 后，草稿内容直接提交给 ProManage 系统数据库（写入 Pinia Store），发布至各个成员的工作列表。

---

## 四、 Pinia 状态管理层升级 (`src/stores/modules/agent.ts`)

为了支撑复杂的纠偏、对话、What-If 状态流转，我们将升级 `useAgentStore` 的状态模型：

```typescript
export interface Message {
  id: string;
  sender: 'user' | 'hermes';
  text: string;
  timestamp: string;
}

export interface DraftTask {
  id: string;
  title: string;
  assignee: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
}

export interface WhatIfScenario {
  originalDate: string;
  predictedDate: string;
  criticalPathChange: string;
  riskLevel: 'Red' | 'Yellow' | 'Green';
}

export interface HermesCopilotState {
  activeRole: 'ROLE_PROJECT_MANAGER' | 'ROLE_DEVELOPER' | 'ROLE_QA';
  copilotState: 'idle' | 'thinking' | 'waiting_approval' | 'completed';
  
  // 常驻对话数据
  chatMessages: Message[];
  
  // 驾驶舱专属数据模型
  dailyPulseBrief: string;
  antiPatterns: Array<{ id: string; type: string; title: string; desc: string; severity: 'Red' | 'Yellow' }>;
  
  // 中央草稿台承载状态
  activeDraftType: 'requirement_split' | 'what_if_simulation' | 'weekly_report' | null;
  draftTasks: DraftTask[];
  draftWeeklyReport: string;
  whatIfResult: WhatIfScenario | null;
}
```

### 核心 Action API 规约：
*   `triggerPromptCorrection(prompt: string)`: 发送聊天指令。由 Hermes 分析并修改当前的 `draftTasks` 或 `whatIfResult`，实现对话纠偏。
*   `updateDraftTask(id: string, updatedFields: Partial<DraftTask>)`: 响应 PM 在草稿画布上的双击/下拉编辑。
*   `deleteDraftTask(id: string)`: PM 点击垃圾桶时将任务草稿剔除。
*   `addDraftTask()`: 新增一个空白子工单草稿。
*   `applyDraftToProduction()`: 终极确认！将 `draftTasks` 转化为真实系统工单，关闭草稿层，状态机回归 `idle`。

---

## 五、 开发实施路线 (Phase 1 MVP Milestone)

### 1. UI 界面重构与新卡片组装 [NEW]
*   **【新组件】** `src/views/dashboard/components/AIDraftOverlay.vue`：全高保真、带毛玻璃模糊、含直接编辑字段的协作草稿板。
*   **【重构】** `src/views/dashboard/components/PMWorkbench.vue`：重构为 4 大区域模块（健康分仪、反模式审计、今日 Agenda 时间线、情绪风险与推送流）。
*   **【重构】** `src/views/dashboard/components/HermesCopilotCard.vue`：加入对话消息流输入框，并支持与中央草稿板的信息状态双向绑定。

### 2. 状态存储控制逻辑升级 (`agent.ts`) [MODIFY]
*   引入 `chatMessages`、`draftTasks` 编辑、删除、更新的全部底层数据行为。

---

## 六、 验证与质量保证

1.  **Vitest 集成保障**：
    *   新增 `agent-hil-correction.spec.ts` 专门对 `triggerPromptCorrection`、`updateDraftTask` 和 `applyDraftToProduction` 之间的纠错决策流进行高频防爆测试。
2.  **严格编译防漏**：
    *   维持 `tsconfig.app.json` 编译下的 **零警告与零 error**。
