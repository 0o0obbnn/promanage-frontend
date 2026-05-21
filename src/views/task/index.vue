<template>
  <div class="task-page">
    <!-- Header Bento Cell -->
    <header class="task-header">
      <div class="task-header__left">
        <div class="task-header__project">
          <button class="project-dropdown" @click="toggleProjectDropdown">
            <span class="project-dropdown__name">🔥 凤凰 (Phoenix)</span>
            <DownOutlined class="project-dropdown__icon" />
          </button>
          <MonoLabel size="xs" muted>PROJECT · ID#PHX-2026</MonoLabel>
        </div>
      </div>

      <div class="task-header__center">
        <h2 class="task-header__sprint-title">冲刺 #14 任务看板</h2>
        <MonoLabel size="xs" muted>SPRINT_14 · DAY 7 OF 14 · {{ stats?.total || 0 }} TASKS</MonoLabel>
      </div>

      <div class="task-header__right">
        <!-- Filter Chips -->
        <div class="filter-chips">
          <button class="filter-chip">
            <UserOutlined /> 负责人
          </button>
          <button class="filter-chip">
            <TagOutlined /> 标签
          </button>
          <button class="filter-chip">
            <CheckCircleOutlined /> 已完成
          </button>
        </div>

        <!-- View Switcher -->
        <div class="view-switcher">
          <button
            class="view-switcher__btn"
            :class="{ active: viewMode === 'list' }"
            @click="viewMode = 'list'"
          >
            <UnorderedListOutlined />
          </button>
          <button
            class="view-switcher__btn"
            :class="{ active: viewMode === 'kanban' }"
            @click="viewMode = 'kanban'"
          >
            <AppstoreOutlined />
          </button>
          <button
            class="view-switcher__btn"
            :class="{ active: viewMode === 'gantt' }"
            @click="viewMode = 'gantt'"
          >
            <BarChartOutlined />
          </button>
        </div>

        <!-- Hermes Copilot -->
        <button class="copilot-btn" @click="handleCopilotClick">
          <div class="copilot-btn__pulse" />
          <RobotFilled class="copilot-btn__icon" />
        </button>
      </div>
    </header>

    <!-- Sprint Selector Bar -->
    <div class="sprint-bar">
      <div class="sprint-bar__left">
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
        <button class="sprint-bar__btn" @click="handleManageSprints">
          <SettingOutlined /> 管理迭代
        </button>
      </div>
      <div class="sprint-bar__right">
        <button class="sprint-bar__create" @click="handleCreateTask()">
          <PlusOutlined /> 新建任务
        </button>
      </div>
    </div>

    <!-- Kanban Body -->
    <div class="board-body">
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

    <!-- Footer Telemetry -->
    <footer class="task-footer">
      <div class="task-footer__left">
        <div class="telemetry-item">
          <MonoLabel size="xs" muted>SYNC STATUS</MonoLabel>
          <span class="telemetry-item__value telemetry-item__value--live">
            <span class="live-dot" /> LIVE
          </span>
        </div>
        <div class="telemetry-divider" />
        <div class="telemetry-item">
          <MonoLabel size="xs" muted>LOAD AVG</MonoLabel>
          <span class="telemetry-item__value">0.42 / 1.00</span>
        </div>
        <div class="telemetry-divider" />
        <div class="telemetry-item">
          <MonoLabel size="xs" muted>SESSION</MonoLabel>
          <span class="telemetry-item__value">PHX-AUTH-2026-X09</span>
        </div>
      </div>
      <div class="task-footer__right">
        <ThunderboltOutlined />
        <MonoLabel size="xs" muted>QUANTUM ENGINE 2.0</MonoLabel>
      </div>
    </footer>

    <!-- Modals -->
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
import { ref } from 'vue'
import KanbanView from './components/KanbanView.vue'
import ListView from './components/ListView.vue'
import GanttView from './components/GanttView.vue'
import TaskDetailDrawer from './components/TaskDetailDrawer.vue'
import TaskFormModal from './components/TaskFormModal.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import {
  PlusOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  BarChartOutlined,
  SettingOutlined,
  DownOutlined,
  UserOutlined,
  TagOutlined,
  CheckCircleOutlined,
  RobotFilled,
  ThunderboltOutlined
} from '@ant-design/icons-vue'
import { useTaskView } from '@/composables/useTaskView'
import { message } from 'ant-design-vue'

const {
  viewMode,
  loading,
  sprints,
  stats,
  currentSprintId,
  selectedTaskId,
  detailVisible,
  formVisible,
  editingTask,
  defaultStatus,
  handleSprintChange,
  handleManageSprints,
  handleCreateTask,
  handleOpenTask,
  handleGanttTaskClick,
  handleEditTask,
  handleDeleteTask,
  handleCloseDetail,
  handleFormSuccess,
  handleFormCancel
} = useTaskView()

const showProjectDropdown = ref(false)

const toggleProjectDropdown = () => {
  showProjectDropdown.value = !showProjectDropdown.value
}

const handleCopilotClick = () => {
  message.info('Hermes Copilot 功能开发中')
}
</script>

<style scoped lang="scss">
.task-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 64px);
  background: var(--surface-container-lowest);
  overflow: hidden;
}

// ─── Header ───
.task-header {
  height: 96px;
  border-bottom: 1px solid rgba(62, 72, 80, 0.3);
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-6);
  flex-shrink: 0;
  z-index: 10;

  &__left {
    display: flex;
    align-items: center;
    flex: 1;
  }

  &__project {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  &__center {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex: 1;
  }

  &__right {
    display: flex;
    align-items: center;
    gap: var(--space-5);
    flex: 1;
    justify-content: flex-end;
  }

  &__sprint-title {
    font-family: var(--font-headline);
    font-size: var(--font-size-xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    margin: 0;
    letter-spacing: -0.01em;
  }
}

.project-dropdown {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: transparent;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
  padding: 0;
  font-family: var(--font-headline);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);

  &__name {
    transition: color 0.2s ease;
  }

  &:hover &__name {
    color: var(--primary);
  }

  &__icon {
    font-size: 14px;
    transition: transform 0.2s ease;
  }

  &:hover &__icon {
    transform: translateY(2px);
  }
}

// ─── Filter Chips ───
.filter-chips {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.filter-chip {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-3);
  background: var(--surface-container);
  border: 1px solid rgba(62, 72, 80, 0.3);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: rgba(137, 206, 255, 0.5);
    color: var(--text-primary);
  }
}

// ─── View Switcher ───
.view-switcher {
  display: flex;
  background: var(--surface-container-lowest);
  padding: 2px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(62, 72, 80, 0.3);

  &__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px 10px;
    border-radius: var(--radius-xs);
    background: transparent;
    border: none;
    color: var(--text-muted);
    font-size: 14px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      color: var(--text-secondary);
    }

    &.active {
      background: var(--surface);
      color: var(--primary);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    }
  }
}

// ─── Copilot Button ───
.copilot-btn {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--secondary), var(--primary-container));
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 0 20px rgba(137, 206, 255, 0.2);
  transition: transform 0.2s ease;

  &:active {
    transform: scale(0.9);
  }

  &__pulse {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: rgba(137, 206, 255, 0.2);
    animation: pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  &__icon {
    position: relative;
    z-index: 1;
    font-size: 18px;
    color: var(--on-primary-container);
  }
}

@keyframes pulse-ring {
  0% {
    transform: scale(0.95);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.05);
    opacity: 0.2;
  }
  100% {
    transform: scale(0.95);
    opacity: 0.5;
  }
}

// ─── Sprint Bar ───
.sprint-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-6);
  border-bottom: 1px solid rgba(62, 72, 80, 0.2);
  flex-shrink: 0;

  &__left {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__right {
    display: flex;
    align-items: center;
  }

  &__btn {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    background: transparent;
    border: 1px solid rgba(62, 72, 80, 0.3);
    border-radius: var(--radius-sm);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: var(--outline);
      color: var(--text-primary);
    }
  }

  &__create {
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
}

// ─── Board Body ───
.board-body {
  flex: 1;
  overflow: hidden;
  padding: var(--space-4);

  :deep(.ant-spin-nested-loading) {
    height: 100%;
  }

  :deep(.ant-spin-container) {
    height: 100%;
  }
}

// ─── Footer Telemetry ───
.task-footer {
  height: 40px;
  border-top: 1px solid rgba(62, 72, 80, 0.2);
  background: var(--surface-container-lowest);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-6);
  flex-shrink: 0;

  &__left {
    display: flex;
    align-items: center;
    gap: var(--space-6);
  }

  &__right {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    color: var(--text-muted);
  }
}

.telemetry-item {
  display: flex;
  align-items: center;
  gap: var(--space-2);

  &__value {
    font-family: var(--font-mono-data);
    font-size: 11px;
    color: var(--text-secondary);
    font-weight: var(--font-weight-semibold);

    &--live {
      color: var(--accent-success);
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }
  }
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent-success);
}

.telemetry-divider {
  height: 16px;
  width: 1px;
  background: rgba(62, 72, 80, 0.3);
}
</style>
