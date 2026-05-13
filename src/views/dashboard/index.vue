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
    <div class="dashboard-grid-layout" :class="{ 'full-width-workbench': agentStore.activeRole === 'ROLE_PROJECT_MANAGER' }">
      <!-- 左栏 区域: 动态挂载角色专属面板 -->
      <div class="left-workbench-zone">
        <transition name="workbench-fade" mode="out-in">
          <PMWorkbench v-if="agentStore.activeRole === 'ROLE_PROJECT_MANAGER'" />
          <DevWorkbench v-else-if="agentStore.activeRole === 'ROLE_DEVELOPER'" />
          <QAWorkbench v-else-if="agentStore.activeRole === 'ROLE_QA'" />
        </transition>
      </div>

      <!-- 右栏 区域: 常驻 Hermes 智能副驾驶 (仅非 PM 角色显示) -->
      <div v-if="agentStore.activeRole !== 'ROLE_PROJECT_MANAGER'" class="right-copilot-zone">
        <HermesCopilotCard />
      </div>
    </div>

    <!-- HIL 人机对齐纠错 Staging Area 蒙层 -->
    <AIDraftOverlay />
  </div>
</template>

<script setup lang="ts">
import { useAgentStore } from '@/stores/modules/agent'
import PMWorkbench from './components/PMWorkbench.vue'
import DevWorkbench from './components/DevWorkbench.vue'
import QAWorkbench from './components/QAWorkbench.vue'
import HermesCopilotCard from './components/HermesCopilotCard.vue'
import AIDraftOverlay from './components/AIDraftOverlay.vue'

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
  box-sizing: border-box;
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
  
  &.full-width-workbench {
    grid-template-columns: 1fr;
  }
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
