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
