<template>
  <div class="task-page">
    <div class="board-header">
      <div class="header-left">
        <h1>任务管理</h1>
        <a-space>
          <a-select
            v-model:value="currentSprintId"
            style="width: 200px"
            placeholder="选择迭代"
            @change="handleSprintChange"
          >
            <a-select-option
              v-for="sprint in sprints"
              :key="sprint.id"
              :value="sprint.id"
            >
              {{ sprint.name }}
              <a-tag
                v-if="sprint.status === 'active'"
                color="green"
                size="small"
                style="margin-left: 8px"
              >
                进行中
              </a-tag>
            </a-select-option>
          </a-select>

          <a-button class="task-btn-ghost" @click="handleManageSprints">
            <SettingOutlined /> 管理迭代
          </a-button>
        </a-space>
      </div>

      <div class="header-right">
        <a-space>
          <button class="task-btn-primary" @click="handleCreateTask()">
            <PlusOutlined />
            新建任务
          </button>

          <div class="view-toggle">
            <button
              class="view-toggle-btn"
              :class="{ active: viewMode === 'kanban' }"
              @click="viewMode = 'kanban'"
            >
              <AppstoreOutlined /> 看板
            </button>
            <button
              class="view-toggle-btn"
              :class="{ active: viewMode === 'list' }"
              @click="viewMode = 'list'"
            >
              <UnorderedListOutlined /> 列表
            </button>
            <button
              class="view-toggle-btn"
              :class="{ active: viewMode === 'gantt' }"
              @click="viewMode = 'gantt'"
            >
              <BarChartOutlined /> 甘特图
            </button>
          </div>

          <a-dropdown>
            <a-button class="task-btn-ghost">
              <FilterOutlined /> 筛选
              <DownOutlined />
            </a-button>
            <template #overlay>
              <div class="filter-panel">
                <a-form layout="vertical">
                  <a-form-item label="负责人">
                    <a-select
                      v-model:value="filterParams.assignees"
                      mode="multiple"
                      placeholder="选择负责人"
                      style="width: 240px"
                    >
                      <a-select-option
                        v-for="user in teamMembers"
                        :key="user.id"
                        :value="user.id"
                      >
                        <a-space>
                          <a-avatar :src="user.avatar" :size="20">
                            {{ user.name.charAt(0) }}
                          </a-avatar>
                          {{ user.name }}
                        </a-space>
                      </a-select-option>
                    </a-select>
                  </a-form-item>

                  <a-form-item label="优先级">
                    <a-checkbox-group v-model:value="filterParams.priorities">
                      <a-checkbox value="urgent">紧急</a-checkbox>
                      <a-checkbox value="high">高</a-checkbox>
                      <a-checkbox value="medium">中</a-checkbox>
                      <a-checkbox value="low">低</a-checkbox>
                    </a-checkbox-group>
                  </a-form-item>

                  <a-form-item label="标签">
                    <a-select
                      v-model:value="filterParams.tags"
                      mode="tags"
                      placeholder="输入标签"
                      style="width: 240px"
                    />
                  </a-form-item>

                  <a-form-item>
                    <a-space>
                      <button class="task-btn-primary" @click="handleApplyFilters">
                        应用筛选
                      </button>
                      <button class="task-btn-ghost" @click="handleResetFilters">
                        重置
                      </button>
                    </a-space>
                  </a-form-item>
                </a-form>
              </div>
            </template>
          </a-dropdown>

          <a-select v-model:value="groupBy" style="width: 120px" @change="handleGroupByChange">
            <a-select-option value="status">按状态</a-select-option>
            <a-select-option value="assignee">按负责人</a-select-option>
            <a-select-option value="priority">按优先级</a-select-option>
            <a-select-option value="label">按标签</a-select-option>
          </a-select>
        </a-space>
      </div>
    </div>

    <div class="board-stats">
      <a-row :gutter="16">
        <a-col :span="6">
          <div class="stat-card">
            <div class="stat-card__icon" style="background: rgba(34, 211, 238, 0.12); color: #22d3ee;">
              <CheckSquareOutlined />
            </div>
            <div class="stat-card__info">
              <span class="stat-card__value">{{ stats?.total || 0 }}</span>
              <span class="stat-card__label">总任务数</span>
            </div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="stat-card">
            <div class="stat-card__icon" style="background: rgba(52, 211, 153, 0.12); color: #34d399;">
              <CheckCircleFilled />
            </div>
            <div class="stat-card__info">
              <span class="stat-card__value" style="color: #34d399;">{{ stats?.completed || 0 }}</span>
              <span class="stat-card__label">已完成</span>
            </div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="stat-card">
            <div class="stat-card__icon" style="background: rgba(129, 140, 248, 0.12); color: #818cf8;">
              <SyncOutlined />
            </div>
            <div class="stat-card__info">
              <span class="stat-card__value" style="color: #818cf8;">{{ stats?.inProgress || 0 }}</span>
              <span class="stat-card__label">进行中</span>
            </div>
          </div>
        </a-col>
        <a-col :span="6">
          <div class="stat-card">
            <div class="stat-card__icon" style="background: rgba(251, 191, 36, 0.12); color: #fbbf24;">
              <RiseOutlined />
            </div>
            <div class="stat-card__info">
              <span class="stat-card__value" style="color: #fbbf24;">{{ stats?.completionRate || 0 }}%</span>
              <span class="stat-card__label">完成率</span>
            </div>
          </div>
        </a-col>
      </a-row>
    </div>

    <div class="board-content">
      <a-spin :spinning="loading">
        <KanbanView
          v-if="viewMode === 'kanban'"
          @open-task="handleOpenTask"
          @add-task="handleCreateTask"
        />

        <ListView
          v-else-if="viewMode === 'list'"
          @open-task="handleOpenTask"
          @delete="handleDeleteTask"
        />

        <GanttView
          v-else-if="viewMode === 'gantt'"
          @task-click="handleGanttTaskClick"
        />
      </a-spin>
    </div>

    <TaskDetailDrawer
      v-model:open="detailVisible"
      :task-id="selectedTaskId"
      @edit="handleEditTask"
      @delete="handleDeleteTask"
      @close="handleCloseDetail"
    />

    <TaskFormModal
      v-model:open="formVisible"
      :task="editingTask"
      :default-status="defaultStatus"
      @success="handleFormSuccess"
      @cancel="handleFormCancel"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useTaskStore } from '@/stores/modules/task'
import type { Task, TaskStatus, GanttTask } from '@/types/task'
import KanbanView from './components/KanbanView.vue'
import ListView from './components/ListView.vue'
import GanttView from './components/GanttView.vue'
import TaskDetailDrawer from './components/TaskDetailDrawer.vue'
import TaskFormModal from './components/TaskFormModal.vue'
import {
  PlusOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  BarChartOutlined,
  FilterOutlined,
  DownOutlined,
  SettingOutlined,
  CheckSquareOutlined,
  CheckCircleFilled,
  SyncOutlined,
  RiseOutlined
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'

const taskStore = useTaskStore()

const viewMode = computed({
  get: () => taskStore.viewMode,
  set: (value) => taskStore.setViewMode(value)
})

const groupBy = computed({
  get: () => taskStore.groupBy,
  set: (value) => taskStore.setGroupBy(value)
})

const loading = computed(() => taskStore.loading)
const sprints = computed(() => taskStore.sprints)
const stats = computed(() => taskStore.stats)
const filterParams = computed(() => taskStore.filterParams)

const currentSprintId = ref<number>()
const selectedTaskId = ref<number>()
const detailVisible = ref(false)
const formVisible = ref(false)
const editingTask = ref<Task | null>(null)
const defaultStatus = ref<TaskStatus>()

// Mock team members
const teamMembers = ref([
  { id: 1, name: '张三', avatar: '' },
  { id: 2, name: '李四', avatar: '' },
  { id: 3, name: '王五', avatar: '' }
])

onMounted(async () => {
  taskStore.restoreViewMode()
  await Promise.all([
    taskStore.fetchTasks(),
    taskStore.fetchSprints(),
    taskStore.fetchStats(),
    taskStore.fetchTags()
  ])
  const activeSprint = taskStore.activeSprint
  if (activeSprint) {
    currentSprintId.value = activeSprint.id
  }
})

const handleSprintChange = async (sprintId: number) => {
  taskStore.setQueryParams({ sprintId })
  await taskStore.fetchTasks()
  await taskStore.fetchStats(undefined, sprintId)
}

const handleManageSprints = () => {
  message.info('管理迭代功能开发中')
}

const handleGroupByChange = () => {}

const handleApplyFilters = async () => {
  await taskStore.applyFilters()
}

const handleResetFilters = async () => {
  taskStore.resetFilterParams()
  taskStore.resetQueryParams()
  await taskStore.fetchTasks()
}

const handleCreateTask = (status?: TaskStatus) => {
  editingTask.value = null
  defaultStatus.value = status
  formVisible.value = true
}

const handleOpenTask = (task: Task) => {
  selectedTaskId.value = task.id
  detailVisible.value = true
}

const handleGanttTaskClick = (task: GanttTask) => {
  selectedTaskId.value = task.id
  detailVisible.value = true
}

const handleEditTask = (task: Task) => {
  editingTask.value = task
  formVisible.value = true
  detailVisible.value = false
}

const handleDeleteTask = (task: Task) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除任务"${task.title}"吗？`,
    onOk: async () => {
      const result = await taskStore.deleteTask(task.id)
      if (result.success) {
        message.success('任务删除成功')
        detailVisible.value = false
      } else {
        message.error(result.error)
      }
    }
  })
}

const handleCloseDetail = () => {
  detailVisible.value = false
  selectedTaskId.value = undefined
}

const handleFormSuccess = async () => {
  await taskStore.fetchTasks()
  await taskStore.fetchStats()
  editingTask.value = null
}

const handleFormCancel = () => {
  editingTask.value = null
}
</script>

<style scoped lang="scss">
.task-page {
  padding: var(--space-6);
  min-height: calc(100vh - 64px);

  .board-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-5);

    h1 {
      margin: 0;
      font-size: var(--font-size-2xl);
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      font-family: var(--font-display);
      letter-spacing: -0.02em;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }
  }

  .board-stats {
    margin-bottom: var(--space-5);
  }

  .board-content {
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-lg);
    padding: var(--space-4);
    min-height: 500px;
  }

  .filter-panel {
    padding: 16px;
    width: 300px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }
}

.stat-card {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-4);
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  transition: border-color 0.2s ease;

  &:hover {
    border-color: var(--border-default);
  }

  &__icon {
    width: 44px;
    height: 44px;
    border-radius: var(--radius-md);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__value {
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
    font-family: var(--font-mono);
    line-height: 1.2;
  }

  &__label {
    font-size: var(--font-size-xs);
    color: var(--text-tertiary);
    font-weight: var(--font-weight-medium);
  }
}

.view-toggle {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-md);
}

.view-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--radius-sm);
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: var(--text-secondary);
  }

  &.active {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
}

.task-btn-primary {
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

.task-btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: var(--radius-md);
  background: var(--bg-secondary);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--border-default);
    color: var(--text-primary);
  }
}
</style>
