# ProManage 登录页面优化设计规约 (Login V2: Digital Outpost)

**版本**: V2.0 (Modern Pro Evolution)
**日期**: 2026-05-16
**状态**: 已评审 (Pending Implementation)

---

## 1. 设计愿景 (Design Vision)

将 ProManage 的登录页面从传统的 SaaS 登录框进化为进入高精密项目管理系统的“数字哨所”。设计核心在于结合**现代专业感 (Modern Pro)** 与**物理深度感 (Frosted Glass & Depth)**，传达出“掌控力”、“精密性”与“高效能”。

### 设计原则
- **现代专业感**: 清晰的功能导向，不失精致细节。
- **物理材质感**: 通过毛玻璃与多重投影营造真实的物理深度。
- **叙事化体验**: 通过“系统预检”动效增强进入系统的仪式感。

---

## 2. 空间布局 (Spatial Composition)

采用**非对称协作叙事布局 (Integrated Split)**，将品牌展示与交互模块深度融合。

- **左侧：视觉指挥哨 (Visual Outpost - 62%)**
    - 承载动态看板切片。
    - 视觉重心：3D 视角的线框看板、脉冲光效。
- **右侧：指令中心 (Command Center - 38%)**
    - 承载登录表单卡片。
    - 视觉重心：高模糊度毛玻璃、精密边框、高质感按钮。

---

## 3. 视觉规范 (Visual Specifications)

### 3.1 调色板 (Tactical Palette)
- **Background (Deep Space)**: `#020617` (背景底色)
- **Primary (Electric Blue)**: `#0EA5E9` (品牌强调色/发光色)
- **Success (Tactical Cyan)**: `#22D3EE` (系统就绪状态)
- **Surface**: `rgba(15, 23, 42, 0.6)` (毛玻璃基础色)
- **Border**: `1px` 渐变描边 (`rgba(255,255,255,0.1)` -> `rgba(56, 189, 248, 0.3)`)

### 3.2 字体排版 (Typography)
- **Display (Title)**: `Lexend Exa` (表现掌控力与工业美感)
- **UI (Body)**: `Inter` (确保交互界面的极端清晰)
- **Metadata (Data)**: `JetBrains Mono` (用于模拟代码/精密数据的严谨感)

---

## 4. 核心交互动效 (Core Interactions)

### 4.1 动态全景看板 (Dynamic Overview)
- **3D 看板切片**: 左侧背景展示半透明的线框看板，卡片采用 Skeleton 样式。
- **脉冲光效**: 连接点产生周期性脉冲，模拟数据实时同步。
- **视差偏移**: 鼠标移动时，看板产生轻微 3D 旋转 (Parallax)。

### 4.2 扫描式聚焦 (Scanner Focus Effect)
- 输入框 (Username/Password) 获取焦点时，一道 `Electric Blue` 的光线沿边框 360 度扫过。

### 4.3 系统就绪预检 (System Ready Scan)
- 页面载入时，依次显示以下状态的加载动效：
    - `[✓] CLUSTER_MOUNTED`
    - `[✓] HERMES_CORE_ONLINE`
    - `[✓] AUDIT_LINK_ENCRYPTED`

### 4.4 按钮压力感应 (Pressure Sensitivity)
- **Hover**: 微弱外发光，背景磨砂颗粒流动。
- **Active**: 按钮按比例缩小 (scale 0.98) 并切换至内阴影态。

---

## 5. 组件结构重构 (Component Structure)

```vue
<div class="login-wrapper">
  <!-- Visual Outpost (Left) -->
  <div class="login-visual">
    <div class="kanban-overlay"></div>
    <div class="system-status">...</div>
  </div>
  
  <!-- Command Center (Right) -->
  <div class="login-form-container">
    <div class="login-card glass-panel">
      <!-- Form Header -->
      <!-- Ant Design Vue Form -->
    </div>
  </div>
</div>
```

---

## 6. 响应式策略 (Responsiveness)

- **桌面端 (>1024px)**: 完整的 62:38 布局。
- **移动端 (<1024px)**: 
    - 隐藏复杂的 3D 看板，保留 Logo 与极简背景。
    - 表单卡片全屏化或占据主要区域。
    - 背景采用品牌渐变色覆盖。

---

## 7. 自评审 (Self-Review)
- **占位符扫描**: 无 TBD 或 TODO，所有颜色、字体、比例均已明确。
- **一致性**: 方案一的工业精密风贯彻始终，颜色与交互逻辑统一。
- **范围**: 仅限于登录页重构，不涉及后端 API 修改。
- **可实现性**: 使用 Vue 3 + Ant Design Vue + SCSS 配合 `backdrop-filter` 即可实现。
