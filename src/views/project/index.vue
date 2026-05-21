<template>
  <div class="project-matrix">
    <!-- Telemetry Strip -->
    <TelemetryStrip
      label="PROJECT_OVERVIEW · 项目总览"
      live
      label-size="md"
    >
      <template #actions>
        <div class="project-matrix__filter-group">
          <div class="project-matrix__filter-tabs">
            <button
              v-for="tab in filterTabs"
              :key="tab.value"
              class="project-matrix__filter-tab"
              :class="{ 'project-matrix__filter-tab--active': activeFilter === tab.value }"
              @click="handleFilterTabChange(tab.value)"
            >
              {{ tab.label }}
            </button>
          </div>
          <button class="project-matrix__create-btn" @click="handleCreateProject">
            <PlusOutlined />
            新建项目
          </button>
        </div>
      </template>

      <!-- Metrics -->
      <div class="project-matrix__metric-node">
        <MonoLabel muted size="sm">ACTIVE_PROJECTS</MonoLabel>
        <div class="project-matrix__metric-value">
          <MetricValue size="lg" primary>{{ metrics.activeProjects }}</MetricValue>
          <span class="project-matrix__metric-trend project-matrix__metric-trend--up">
            <RiseOutlined />+3
          </span>
        </div>
      </div>
      <div class="project-matrix__metric-node">
        <MonoLabel muted size="sm">HEALTHY</MonoLabel>
        <div class="project-matrix__metric-value">
          <MetricValue size="lg" success>{{ metrics.healthyCount }}</MetricValue>
          <MonoLabel muted size="xs">{{ metrics.healthyRatio }}% RATIO</MonoLabel>
        </div>
      </div>
      <div class="project-matrix__metric-node">
        <MonoLabel muted size="sm">AT_RISK</MonoLabel>
        <div class="project-matrix__metric-value">
          <MetricValue size="lg" warning>{{ metrics.atRiskCount }}</MetricValue>
          <span class="project-matrix__metric-trend project-matrix__metric-trend--down">
            <FallOutlined />-1
          </span>
        </div>
      </div>
      <div class="project-matrix__metric-node">
        <MonoLabel muted size="sm">WEEK_DELIVERY</MonoLabel>
        <div class="project-matrix__metric-value">
          <MetricValue size="lg" secondary>{{ metrics.weekDelivery }}</MetricValue>
          <MonoLabel muted size="xs">MILESTONES</MonoLabel>
        </div>
      </div>
    </TelemetryStrip>

    <!-- Loading State -->
    <div v-if="loading" class="project-matrix__loading">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- Empty State -->
    <a-empty
      v-else-if="!hasProjects"
      description="暂无项目"
      class="project-matrix__empty"
    >
      <button class="project-matrix__create-btn" @click="handleCreateProject">
        <PlusOutlined />
        创建第一个项目
      </button>
    </a-empty>

    <!-- Main Grid -->
    <div v-else class="project-matrix__grid">
      <!-- Left 8 cols: Project Health Matrix -->
      <div class="project-matrix__left">
        <h2 class="project-matrix__section-title">
          项目健康度矩阵 PROJECT_HEALTH_MATRIX
        </h2>

        <!-- Project Cards Grid -->
        <div class="project-matrix__cards-grid">
          <ProjectBentoCard
            v-for="project in displayedProjects"
            :key="project.id"
            :project="project"
            :col-span="6"
            @click="handleProjectClick"
          />
        </div>

        <!-- Risk Alert Card -->
        <RiskAlertCard
          v-if="riskProject"
          :risk-project="riskProject"
        />

        <!-- Pagination -->
        <div
          v-if="hasProjects && pagination.total > pagination.pageSize"
          class="project-matrix__pagination"
        >
          <a-pagination
            v-model:current="pagination.page"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :show-size-changer="true"
            :show-total="(total: number) => `共 ${total} 条`"
            :page-size-options="['12', '24', '48', '96']"
            @change="handlePageChange"
            @show-size-change="handlePageSizeChange"
          />
        </div>
      </div>

      <!-- Right 4 cols: AI Insights + Timeline -->
      <div class="project-matrix__right">
        <AIInsightPanel
          :insights="aiInsights"
          @action="handleInsightAction"
        />
        <ActivityTimeline :events="timelineEvents" />
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <ProjectFormModal
      v-model:visible="formModalVisible"
      :project="editingProject"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { defineAsyncComponent } from 'vue'
import {
  PlusOutlined,
  RiseOutlined,
  FallOutlined
} from '@ant-design/icons-vue'
import TelemetryStrip from '@/components/bento/TelemetryStrip.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import MetricValue from '@/components/bento/MetricValue.vue'
import ProjectBentoCard from './components/matrix/ProjectBentoCard.vue'
import RiskAlertCard from './components/matrix/RiskAlertCard.vue'
import AIInsightPanel from './components/matrix/AIInsightPanel.vue'
import ActivityTimeline from './components/matrix/ActivityTimeline.vue'
import { useProjectView } from '@/composables/useProjectView'
import { ProjectStatus } from '@/types/project'
import type { Project } from '@/types/project'
import {
  calculateMetrics,
  mockAIInsights,
  mockTimelineEvents,
  getProjectHealth
} from './components/matrix/utils'
import type { AIInsight } from './components/matrix/utils'

const ProjectFormModal = defineAsyncComponent(
  () => import('./components/ProjectFormModal.vue')
)

// Use existing project view composable
const {
  projectList,
  loading,
  pagination,
  hasProjects,
  formModalVisible,
  editingProject,
  handlePageChange,
  handlePageSizeChange,
  handleCreateProject,
  handleProjectClick,
  handleFormSuccess,
  fetchProjects
} = useProjectView()

// Filter tabs
const filterTabs = [
  { label: '全部', value: 'all' },
  { label: '进行中', value: 'active' },
  { label: '已完成', value: 'completed' }
]

const activeFilter = ref('all')

// Filter projects based on active tab
const displayedProjects = computed(() => {
  const projects = projectList.value
  if (activeFilter.value === 'active') {
    return projects.filter(p => p.status === ProjectStatus.IN_PROGRESS)
  }
  if (activeFilter.value === 'completed') {
    return projects.filter(p => p.status === ProjectStatus.COMPLETED)
  }
  return projects
})

// Calculate metrics from real project data
const metrics = computed(() => calculateMetrics(projectList.value))

// Find risk project (highest progress but not completed)
const riskProject = computed(() => {
  const active = projectList.value.filter(
    p => p.status === ProjectStatus.IN_PROGRESS && p.progress > 80
  )
  if (active.length === 0) return undefined
  return active.reduce((max, p) => (p.progress > (max?.progress ?? 0) ? p : max), active[0])
})

// AI Insights (mock data)
const aiInsights = computed(() => mockAIInsights)

// Timeline events (mock data)
const timelineEvents = computed(() => mockTimelineEvents)

// Handle filter tab change
function handleFilterTabChange(value: string) {
  activeFilter.value = value
}

// Handle AI insight action
function handleInsightAction(insight: AIInsight) {
  // Navigate to related project or show detail
  if (insight.projectName) {
    const project = projectList.value.find(p => p.name.includes(insight.projectName || ''))
    if (project) {
      handleProjectClick(project)
    }
  }
}

// Watch for filter changes to refetch
watch(activeFilter, () => {
  // In a real implementation, this would trigger a refetch with filters
  // For now, we filter client-side
})
</script>

<style scoped lang="scss">
.project-matrix {
  padding: var(--space-6);
  background: var(--surface-container-lowest);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);

  &__filter-group {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__filter-tabs {
    display: flex;
    background: var(--surface-container-high);
    padding: 2px;
    border-radius: var(--radius-sm);
  }

  &__filter-tab {
    padding: var(--space-1) var(--space-3);
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-mono-label);
    font-size: 10px;
    cursor: pointer;
    border-radius: var(--radius-xs);
    transition: all 0.2s ease;
    letter-spacing: 0.04em;

    &:hover {
      color: var(--text-primary);
    }

    &--active {
      background: var(--surface);
      color: var(--primary);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    }
  }

  &__create-btn {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-4);
    background: var(--primary-container);
    color: var(--on-primary-container);
    border: none;
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: filter 0.2s ease;

    &:hover {
      filter: brightness(1.1);
    }
  }

  &__metric-node {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding-right: var(--space-5);
    border-right: 1px solid var(--outline-variant);

    &:last-child {
      border-right: none;
      padding-right: 0;
    }

    &:nth-child(2),
    &:nth-child(3) {
      padding-left: var(--space-5);
    }
  }

  &__metric-value {
    display: flex;
    align-items: flex-end;
    gap: var(--space-3);
  }

  &__metric-trend {
    font-family: var(--font-mono-label);
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 2px;
    margin-bottom: 4px;

    &--up {
      color: var(--accent-success);
    }

    &--down {
      color: var(--accent-error);
    }
  }

  &__loading {
    display: flex;
    justify-content: center;
    padding: var(--space-16) 0;
  }

  &__empty {
    padding: var(--space-16) 0;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: var(--space-4);
  }

  &__left {
    grid-column: span 8;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  &__section-title {
    font-family: var(--font-headline);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-medium);
    color: var(--text-primary);
    margin: 0;
    padding-left: var(--space-3);
    border-left: 4px solid var(--primary);
    line-height: var(--line-height-tight);
    letter-spacing: -0.01em;
  }

  &__cards-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: var(--space-4);
  }

  &__right {
    grid-column: span 4;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__pagination {
    display: flex;
    justify-content: flex-end;
    padding-top: var(--space-4);
  }
}

/* Responsive adjustments */
@media (max-width: 1280px) {
  .project-matrix {
    &__grid {
      grid-template-columns: 1fr;
    }

    &__left,
    &__right {
      grid-column: span 1;
    }

    &__right {
      flex-direction: row;
      flex-wrap: wrap;

      > * {
        flex: 1;
        min-width: 300px;
      }
    }
  }
}

@media (max-width: 768px) {
  .project-matrix {
    padding: var(--space-4);

    &__cards-grid {
      grid-template-columns: 1fr;
    }

    &__metric-node {
      padding-right: var(--space-3);
      padding-left: var(--space-3) !important;
    }

    &__filter-group {
      flex-wrap: wrap;
    }
  }
}
</style>
