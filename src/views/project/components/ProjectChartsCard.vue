<template>
  <a-card title="项目统计" class="project-charts-card">
    <a-spin :spinning="loading">
      <!-- 统计概览 -->
      <a-row :gutter="16" class="project-charts-card__overview">
        <a-col :xs="12" :sm="6">
          <a-statistic
            title="总任务数"
            :value="statistics?.totalTasks || 0"
            :value-style="{ color: '#1890ff' }"
          >
            <template #prefix>
              <CheckCircleOutlined />
            </template>
          </a-statistic>
        </a-col>
        <a-col :xs="12" :sm="6">
          <a-statistic
            title="已完成"
            :value="statistics?.completedTasks || 0"
            :value-style="{ color: '#52c41a' }"
          >
            <template #prefix>
              <CheckOutlined />
            </template>
          </a-statistic>
        </a-col>
        <a-col :xs="12" :sm="6">
          <a-statistic
            title="进行中"
            :value="statistics?.inProgressTasks || 0"
            :value-style="{ color: '#faad14' }"
          >
            <template #prefix>
              <SyncOutlined :spin="true" />
            </template>
          </a-statistic>
        </a-col>
        <a-col :xs="12" :sm="6">
          <a-statistic
            title="完成率"
            :value="completionRate"
            suffix="%"
            :value-style="{ color: completionRate >= 70 ? '#52c41a' : '#faad14' }"
          >
            <template #prefix>
              <RiseOutlined />
            </template>
          </a-statistic>
        </a-col>
      </a-row>

      <!-- 其他统计信息 -->
      <a-divider />
      <a-row :gutter="16">
        <a-col :xs="12" :sm="8">
          <a-statistic
            title="文档数"
            :value="statistics?.totalDocuments || 0"
          >
            <template #prefix>
              <FileTextOutlined />
            </template>
          </a-statistic>
        </a-col>
        <a-col :xs="12" :sm="8">
          <a-statistic
            title="成员数"
            :value="statistics?.totalMembers || 0"
          >
            <template #prefix>
              <TeamOutlined />
            </template>
          </a-statistic>
        </a-col>
      </a-row>
    </a-spin>
  </a-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  CheckCircleOutlined,
  CheckOutlined,
  SyncOutlined,
  RiseOutlined,
  FileTextOutlined,
  TeamOutlined
} from '@ant-design/icons-vue'
import type { ProjectStatistics } from '@/types/project'
import { getProjectStatistics } from '@/api/modules/project'

/**
 * 组件属性
 */
interface Props {
  projectId: number
}

const props = defineProps<Props>()

// 响应式数据
const loading = ref(false)
const statistics = ref<ProjectStatistics | null>(null)

/**
 * 计算完成率
 */
const completionRate = computed(() => {
  if (!statistics.value || statistics.value.totalTasks === 0) {
    return 0
  }
  return Math.round((statistics.value.completedTasks / statistics.value.totalTasks) * 100)
})

/**
 * 加载统计数据
 */
const loadStatistics = async () => {
  try {
    loading.value = true
    statistics.value = await getProjectStatistics(props.projectId)
  } catch (error) {
    console.error('Load statistics failed:', error)
  } finally {
    loading.value = false
  }
}

// 生命周期
onMounted(() => {
  loadStatistics()
})

// 暴露方法供父组件调用
defineExpose({
  loadStatistics
})
</script>

<style lang="scss" scoped>
.project-charts-card {
  margin-bottom: 24px;

  &__overview {
    margin-bottom: 16px;
  }

  :deep(.ant-statistic-title) {
    font-size: 14px;
    color: #8c8c8c;
  }

  :deep(.ant-statistic-content) {
    font-size: 24px;
    font-weight: 600;
  }
}
</style>

