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
  .warning { color: #faad14; }
  .info { color: #1890ff; }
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
