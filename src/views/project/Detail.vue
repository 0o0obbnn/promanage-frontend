<template>
  <div class="project-detail">
    <!-- 面包屑导航 -->
    <div class="project-detail__breadcrumb">
      <router-link to="/projects" class="breadcrumb-link">
        <HomeOutlined />
        <span>项目列表</span>
      </router-link>
      <span class="breadcrumb-separator">/</span>
      <span class="breadcrumb-current">{{ project?.name || '项目详情' }}</span>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="project-detail__loading">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- 错误状态 -->
    <a-result
      v-else-if="error"
      status="error"
      title="加载失败"
      :sub-title="errorMessage"
    >
      <template #extra>
        <button class="btn-primary" @click="loadProjectDetail">
          重新加载
        </button>
        <button class="btn-ghost" @click="router.push('/projects')">
          返回列表
        </button>
      </template>
    </a-result>

    <!-- 项目详情内容 -->
    <div v-else-if="project" class="project-detail__content stagger-children">
      <!-- 项目头部 -->
      <div class="project-detail__header">
        <div class="project-detail__header-left">
          <div
            class="project-detail__icon"
            :style="{ backgroundColor: project.color || '#22d3ee' }"
          >
            <FolderOutlined />
          </div>
          <div class="project-detail__header-info">
            <h1 class="project-detail__title">{{ project.name }}</h1>
            <div class="project-detail__meta">
              <span class="meta-code">{{ project.code }}</span>
              <span class="meta-divider" />
              <span class="meta-status" :class="`meta-status--${project.status}`">
                <span class="meta-status__dot" />
                {{ statusText }}
              </span>
            </div>
          </div>
        </div>
        <div class="project-detail__header-actions">
          <button class="btn-ghost" @click="handleEdit">
            <EditOutlined />
            编辑
          </button>
          <a-dropdown>
            <button class="btn-ghost">
              更多
              <DownOutlined />
            </button>
            <template #overlay>
              <a-menu class="dark-menu" @click="handleMenuClick">
                <a-menu-item v-if="project.status !== 3" key="archive">
                  <InboxOutlined />
                  归档
                </a-menu-item>
                <a-menu-item v-if="project.status === 3" key="restore">
                  <RollbackOutlined />
                  恢复
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="delete" danger>
                  <DeleteOutlined />
                  删除
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>

      <!-- 进度条 -->
      <div class="project-detail__progress-bar">
        <div class="progress-info">
          <span class="progress-label">项目进度</span>
          <span class="progress-value">{{ project.progress }}%</span>
        </div>
        <div class="progress-track">
          <div
            class="progress-fill"
            :style="{ width: `${project.progress}%`, backgroundColor: project.color || '#22d3ee' }"
          />
        </div>
      </div>

      <!-- 标签页 -->
      <a-tabs v-model:active-key="activeTab" class="project-detail__tabs">
        <!-- 概览 -->
        <a-tab-pane key="overview" tab="概览">
          <a-row :gutter="24">
            <!-- 左侧列 -->
            <a-col :xs="24" :lg="16">
              <ProjectInfoCard :project="project" @edit="handleEdit" />
              <ProjectChartsCard :project-id="projectId" />
              <ProjectActivityTimeline
                :activities="(project as any).recentActivities || []"
                :loading="loading"
              />
            </a-col>

            <!-- 右侧列 -->
            <a-col :xs="24" :lg="8">
              <ProjectStatisticsCard
                :statistics="statistics"
                :loading="statisticsLoading"
              />
              <ProjectMemberList
                :project-id="projectId"
                :members="members"
                :loading="memberLoading"
                :can-manage="canManageMembers"
                @refresh="fetchMembers"
              />
            </a-col>
          </a-row>
        </a-tab-pane>

        <!-- 看板 -->
        <a-tab-pane key="kanban" tab="看板">
          <ProjectKanban
            :project-id="projectId"
            @create-task="handleCreateTask"
            @task-click="handleTaskClick"
          />
        </a-tab-pane>

        <!-- 任务列表 -->
        <a-tab-pane key="tasks" tab="任务列表">
          <ProjectTaskList
            :project-id="projectId"
            @create-task="handleCreateTask"
            @task-click="handleTaskClick"
          />
        </a-tab-pane>

        <!-- 文档 -->
        <a-tab-pane key="documents" tab="文档">
          <ProjectDocumentList
            :project-id="projectId"
          />
        </a-tab-pane>

        <!-- 设置 -->
        <a-tab-pane key="settings" tab="设置">
          <ProjectSettingsTab
            :project="project"
            @refresh="loadProjectDetail"
          />
        </a-tab-pane>
      </a-tabs>
    </div>

    <!-- 编辑项目弹窗 -->
    <ProjectFormModal
      v-model:visible="formModalVisible"
      :project="project"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { storeToRefs } from 'pinia'
import {
  HomeOutlined,
  FolderOutlined,
  EditOutlined,
  DownOutlined,
  InboxOutlined,
  RollbackOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { useProjectStore } from '@/stores/modules/project'
import { useUserStore } from '@/stores/modules/user'
import ProjectInfoCard from './components/ProjectInfoCard.vue'
import ProjectStatisticsCard from './components/ProjectStatisticsCard.vue'
import ProjectMemberList from './components/ProjectMemberList.vue'
import ProjectActivityTimeline from './components/ProjectActivityTimeline.vue'
import ProjectFormModal from './components/ProjectFormModal.vue'
import ProjectChartsCard from './components/ProjectChartsCard.vue'
import ProjectKanban from '@/components/business/ProjectKanban.vue'
import ProjectTaskList from './components/ProjectTaskList.vue'
import ProjectDocumentList from './components/ProjectDocumentList.vue'
import ProjectSettingsTab from './components/ProjectSettingsTab.vue'
import type { Task } from '@/types/task'

const route = useRoute()
const router = useRouter()
const projectStore = useProjectStore()
const userStore = useUserStore()

const loading = ref(false)
const statisticsLoading = ref(false)
const error = ref(false)
const errorMessage = ref('')
const formModalVisible = ref(false)
const activeTab = ref('overview')

const { currentProject, projectMembers, projectStatistics, memberLoading } = storeToRefs(projectStore)

const projectId = computed(() => Number(route.params.id))
const project = computed(() => currentProject.value)
const members = computed(() => projectMembers.value)
const statistics = computed(() => projectStatistics.value)

const currentUserProjectRole = computed(() => {
  const currentUserId = userStore.userInfo?.id
  const member = projectMembers.value.find((m: any) => m.userId === currentUserId)
  return member?.projectRole || 'GUEST'
})

const canManageMembers = computed(() => {
  return ['OWNER', 'ADMIN'].includes(currentUserProjectRole.value)
})

const statusText = computed(() => {
  const map: Record<string | number, string> = {
    0: '规划中', 1: '进行中', 2: '已完成', 3: '已归档', 4: '已暂停',
    'PLANNING': '规划中', 'ACTIVE': '进行中', 'COMPLETED': '已完成',
    'ARCHIVED': '已归档', 'PAUSED': '已暂停'
  }
  return map[project.value?.status as string | number] || '未知'
})

const loadProjectDetail = async () => {
  try {
    loading.value = true
    error.value = false
    errorMessage.value = ''
    await projectStore.fetchProjectDetail(projectId.value)
    await Promise.all([
      loadProjectMembers(),
      loadProjectStatistics()
    ])
  } catch (err: any) {
    error.value = true
    errorMessage.value = err.message || '加载项目详情失败'
  } finally {
    loading.value = false
  }
}

const loadProjectMembers = async () => {
  try {
    await projectStore.fetchProjectMembers(projectId.value)
  } catch (err) {
    console.error('Load project members failed:', err)
  }
}

const fetchMembers = loadProjectMembers

const loadProjectStatistics = async () => {
  try {
    statisticsLoading.value = true
    await projectStore.fetchProjectStatistics(projectId.value)
  } catch (err) {
    console.error('Load project statistics failed:', err)
  } finally {
    statisticsLoading.value = false
  }
}

const handleEdit = () => {
  formModalVisible.value = true
}

const handleMenuClick = ({ key }: { key: string }) => {
  switch (key) {
    case 'archive': handleArchive(); break
    case 'restore': handleRestore(); break
    case 'delete': handleDelete(); break
  }
}

const handleArchive = () => {
  Modal.confirm({
    title: '确认归档',
    content: '确定要归档这个项目吗?归档后可以恢复。',
    onOk: async () => {
      const result = await projectStore.archiveProjectById(projectId.value)
      if (result.success) {
        message.success('项目已归档')
        await loadProjectDetail()
      } else {
        message.error(result.error)
      }
    }
  })
}

const handleRestore = async () => {
  const result = await projectStore.restoreProjectById(projectId.value)
  if (result.success) {
    message.success('项目已恢复')
    await loadProjectDetail()
  } else {
    message.error(result.error)
  }
}

const handleDelete = () => {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个项目吗?此操作不可恢复!',
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      const result = await projectStore.deleteProjectById(projectId.value)
      if (result.success) {
        message.success('项目删除成功')
        router.push('/projects')
      } else {
        message.error(result.error)
      }
    }
  })
}

const handleFormSuccess = () => {
  formModalVisible.value = false
  loadProjectDetail()
}

const handleCreateTask = () => {
  message.info('创建任务功能待实现')
}

const handleTaskClick = (task: Task) => {
  message.info(`查看任务: ${task.title}`)
}

watch(() => route.params.id, (newId) => {
  if (newId) {
    loadProjectDetail()
  }
})

onMounted(() => {
  loadProjectDetail()
})
</script>

<style lang="scss" scoped>
.project-detail {
  padding: var(--space-6);
  min-height: calc(100vh - 64px);

  &__breadcrumb {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin-bottom: var(--space-5);
    padding: var(--space-3) var(--space-4);
    background: var(--surface);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-md);
    font-size: var(--font-size-sm);

    .breadcrumb-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: var(--text-tertiary);
      transition: color 0.2s ease;

      &:hover {
        color: var(--accent-primary);
      }
    }

    .breadcrumb-separator {
      color: var(--text-muted);
    }

    .breadcrumb-current {
      color: var(--text-secondary);
      font-weight: var(--font-weight-medium);
    }
  }

  &__loading {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-bottom: var(--space-5);
    padding: var(--space-5);
    background: var(--surface);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-lg);

    &-left {
      display: flex;
      align-items: center;
      gap: var(--space-4);
      flex-wrap: wrap;
    }

    &-info {
      flex: 1;
    }

    &-actions {
      display: flex;
      gap: var(--space-3);
    }
  }

  &__icon {
    width: 56px;
    height: 56px;
    border-radius: var(--radius-lg);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 28px;
    flex-shrink: 0;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.25);
  }

  &__title {
    margin: 0;
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
    font-family: var(--font-display);
    letter-spacing: -0.01em;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: 4px;
  }

  &__progress-bar {
    margin-bottom: var(--space-5);
    padding: var(--space-4) var(--space-5);
    background: var(--surface);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-lg);

    .progress-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 8px;
    }

    .progress-label {
      font-size: var(--font-size-sm);
      color: var(--text-tertiary);
      font-weight: var(--font-weight-medium);
    }

    .progress-value {
      font-size: var(--font-size-sm);
      color: var(--text-primary);
      font-weight: var(--font-weight-bold);
      font-family: var(--font-mono);
    }

    .progress-track {
      height: 6px;
      background: var(--surface-container);
      border-radius: 3px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      border-radius: 3px;
      transition: width 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
  }

  &__tabs {
    background: var(--surface);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-lg);
    padding: 0 var(--space-5);

    :deep(.ant-tabs-nav) {
      margin-bottom: 0;
      border-bottom: 1px solid var(--outline-variant);

      &::before {
        border-bottom-color: var(--outline-variant);
      }
    }

    :deep(.ant-tabs-tab) {
      color: var(--text-tertiary);
      font-weight: var(--font-weight-medium);

      &:hover {
        color: var(--text-secondary);
      }
    }

    :deep(.ant-tabs-tab-active) {
      .ant-tabs-tab-btn {
        color: var(--accent-primary);
        font-weight: var(--font-weight-semibold);
      }
    }

    :deep(.ant-tabs-ink-bar) {
      background: var(--accent-primary);
    }

    :deep(.ant-tabs-content) {
      padding: var(--space-5) 0;
    }
  }
}

.meta-code {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.meta-divider {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--text-muted);
}

.meta-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  color: var(--text-secondary);

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &--0 &__dot, &--PLANNING &__dot { background: #94a3b8; }
  &--1 &__dot, &--ACTIVE &__dot { background: #22d3ee; }
  &--2 &__dot, &--COMPLETED &__dot { background: #34d399; }
  &--3 &__dot, &--ARCHIVED &__dot { background: #fbbf24; }
  &--4 &__dot, &--PAUSED &__dot { background: #f87171; }
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background: var(--accent-primary);
  color: #0f0f12;
  border: none;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    opacity: 0.9;
    transform: translateY(-1px);
  }
}

.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background: var(--surface-container);
  color: var(--text-secondary);
  border: 1px solid var(--outline-variant);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--outline-variant);
    color: var(--text-primary);
  }
}
</style>
