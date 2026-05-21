# ProManage 总指挥甲板进化规约 (Dashboard V3: Master Command Deck)

**版本**: V3.0 (Unified Strategic)
**设计内核**: “战略投影与指令吊舱” (Strategic Projection & Instruction Pod)
**视觉基准**: 炭黑 (#050508) + 暗金 (#C5A059) + 赛博电蓝 (#0A84FF)

---

## 🏗️ 1. 空间架构重组 (Command Architecture)

仪表盘不再是数据的堆砌，而是一个 **“总指挥甲板 (Master Command Deck)”**。

### 1.1 核心区域：战略投影 (Strategic Projection)
- **中央监视区**: 展示全系统的“风险拓扑图”或“项目吞吐量热力图”。
- **材质**: 采用 **深邃炭黑玻璃 (Vanta Black Glass)**，仅通过暗金细线划分区块。

### 1.2 协作模块：指令预览吊舱 (Instruction Pod)
- **重构 AIDraftOverlay**: 不再是全屏遮罩，而是一个从右侧滑入的 **“精密数据吊舱”**。
- **视觉反馈**: 吊舱边缘带有 **赛博电蓝 (#0A84FF)** 的动态流光，模拟数据实时同步感。
- **任务拆解**: 子任务显示为带有“逻辑编号”的微型模块，支持拖拽重组。

---

## 🎨 2. 交互进化 (Tactical Interactions)

### 2.1 状态同步
- **0px 绝对直角**: 所有的统计卡片、图表容器、按钮均保持锋利边缘。
- **系统脉搏**: 页面顶部常驻一个 **1px 宽的电蓝色水平线**，随系统负载产生微弱的波形起伏。

---

## 🧩 3. 核心视图功能点 (Functional Deck)

### 3.1 晨间简报 (Morning Telemetry)
- 标题采用 **Lexend Exa**，显示 “DECK_STATUS: OPTIMAL”。
- AI 简报内容使用 **JetBrains Mono**，排版类似系统内核日志。

### 3.2 全局检索 (The Radar)
- 全局搜索按钮重塑为一个名为 **“SENSOR_SCAN”** 的微型发光单元。

---

## 📝 4. Stitch 统一指令 (Unified Prompt)

> \"设计 ProManage 桌面端总指挥甲板 (Dashboard) V3 版。
> **布局**：75/25 非对称控制台。左侧为战略投影区，右侧为指令预览吊舱 (滑出状态)。
> **左侧视觉**：包含 3 个并排的‘能效监视单元’，下方是一个占据全宽的‘风险拓扑热力图’。背景为炭黑 (#050508)，装饰线为暗金 (#C5A059)。
> **右侧吊舱**：一个从边缘伸出的深色磨砂玻璃面板。标题为 ‘INSTRUCTION_POD / 协作草稿’。内含一系列带有芯片感的子任务卡片。
> **细节**：全屏 0px 绝对直角。文字使用 Lexend Exa 与 JetBrains Mono 组合。
> **交互**：吊舱边缘有电蓝色 (#0A84FF) 的动态扫描光。所有文字为简体中文。\"
