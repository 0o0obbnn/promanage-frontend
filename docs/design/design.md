# Stitch 设计规范：ProManage PM 双擎联动工作台 🚀

欢迎使用 **“ProManage PM 双擎联动工作台 (Linked Twin-Engine Workbench)”** 设计规范。

此文件作为 **Google Stitch** 的便携式设计上下文 (`design.md`)。它采用了极致简约且高效的**双栏联动架构**，将“项目管理”与“个人执行”深度缝合，由 AI Agent (Hermes) 实时驱动内容优先级。

**⚠️ 特别要求：所有 UI 界面文字、标签、提示、告警内容必须使用【简体中文】。**

---

## 🎨 1. 赛博深色视觉令牌 (Design Tokens)

采用高保真的 **赛博朋克深色毛玻璃 (Cyberpunk Dark Glassmorphism)** 视觉体系。

### 1.1 核心色板 (Colors)

```yaml
Colors:
  Background:
    Primary: "#0a0a0f"                       # 深空底色
    Card_Glass: "rgba(10, 15, 30, 0.45)"     # 磨砂玻璃卡片底色
  Accent_Glows:
    Primary_Blue: "#1890ff"                  # 选中/激活态 (发光: 0 0 15px rgba(24, 144, 255, 0.2))
    Success_Green: "#52c41a"                 # 健康/完成
    Warning_Amber: "#faad14"                 # 待办/中等风险
    Alert_Red: "#ff4d4f"                     # 紧急/高风险
  Typography:
    Title: "#ffffff"
    Body: "#e8e8e8"
    Muted: "#8c8c8c"
```

---

## 📐 2. 双栏联动架构 (Dual-Engine Architecture)

左右双栏结构，信息由左向右“驱动”。

```mermaid
graph LR
  Dashboard[PM 联动工作台] --> ColLeft[左擎：项目脉搏卡片流]
  Dashboard --> ColRight[右擎：智能行动中心]

  ColLeft --> ProjectCards[垂直滚动卡片集]
  ProjectCards --> AISorting[AI 风险优先级排序]
  
  ColRight --> ActionFeed[混合行动流]
  ActionFeed --> Approvals[审批事项]
  ActionFeed --> Meetings[日程会议]
  ActionFeed --> Tasks[个人代办]

  ProjectCards -- 选中联动 --> ActionFeed
```

### 2.1 左栏 (45% 宽度)：项目脉搏卡片流 (Project Engine)
- **核心逻辑**：所有的项目以卡片形式垂直排列。AI (Hermes) 根据项目的**风险指数**和**紧急程度**实时重排顺序，出问题的项目自动置顶。
- **卡片要素**：
  - **项目名称与代号**（如：[P-001] AI 模块迭代）。
  - **健康度呼吸灯**：卡片左侧边缘有一条彩色发光带（红/黄/绿）。
  - **关键指标**：进度百分比、活跃风险数、团队疲劳值。
  - **Hermes 一句话点评**：直接显示项目当前最核心的问题。

### 2.2 右栏 (55% 宽度)：智能行动中心 (Action Engine)
- **核心逻辑**：一个融合了所有“动作”的智能流。
- **情境绑定 (Contextual Binding)**：
  - **默认态**：显示全局最紧急的审批、最近的会议和高优先级代办。
  - **选中态**：当点击左侧某个项目卡片时，右栏瞬间过滤，**仅展示与该项目相关的**审批、会议和任务。
- **内容构成**：
  - **待我审批**：高对比度的审批卡片（含一键通过/退回）。
  - **今日日程**：时间轴形式的会议预定。
  - **个人随手记**：交互式代办清单。

---

## 🧩 3. 核心交互设计 (Key Interactions)

### 3.1 联动交互 (Selection Drive)
- 点击左侧项目卡片，卡片边框产生 **Cyan (#1890ff)** 外发光。
- 右侧列表通过 **Fade-In (淡入)** 动画更新内容，确保上下文切换的流畅感。

### 3.2 智能优先级 (AI Priority)
- 审批、会议和任务不再按类别死板划分，而是由 AI 混合排序。
- 比如：如果一个审批如果不处理会阻塞明天的会议，那么该审批会自动排在会议时间轴的前方。

---

## 💫 4. 动效要求

1. **卡片重排动画**：当项目风险等级变化导致卡片位置变动时，使用平滑的位移动画。
2. **状态脉动**：高风险项目的呼吸灯效果 (`breathGlow`)。

---

## 📝 5. Stitch 指令指南 (Stitch Prompts)

1. **双栏生成指令**：
   > "请根据 design.md 生成 PM 双擎联动工作台。左栏是垂直滚动的项目脉搏卡片，左侧有风险感应呼吸灯；右栏是混合了审批、会议、代办的智能行动流。所有文字必须使用中文，采用赛博深色毛玻璃设计。"
2. **联动模拟指令**：
   > "模拟‘选中联动’状态：左侧点击一个名为‘智脑模块研发’的红色风险卡片，右侧界面立即更新，置顶显示该项目的‘人力资源紧急审批’和‘技术攻关会’。"
