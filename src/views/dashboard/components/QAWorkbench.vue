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
