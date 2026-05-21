<template>
  <div class="kanban-board">
    <div class="kanban-container">
      <div
        v-for="column in displayColumns"
        :key="column.id"
        class="kanban-column"
        :class="{ 'kanban-column--done': column.status === TaskStatusValue.DONE }"
        @drop="handleDrop($event, column.status)"
        @dragover.prevent
        @dragenter.prevent
      >
        <!-- Column Header -->
        <div class="column-header" :class="`column-header--${column.id}`">
          <div class="column-header__accent" />
          <div class="column-header__content">
            <div class="column-title">
              <span class="column-dot" :style="{ backgroundColor: column.color }" />
              <span class="column-name">{{ column.title }}</span>
            </div>
            <span class="column-count">{{ column.tasks.length }}</span>
          </div>
        </div>

        <!-- Column Content -->
        <div class="column-content custom-scrollbar">
          <TransitionGroup name="task-list">
            <div
              v-for="task in column.tasks"
              :key="task.id"
              class="task-card"
              :class="{
                'task-card--done': task.status === TaskStatusValue.DONE,
                'task-card--active': task.status === TaskStatusValue.IN_PROGRESS
              }"
              draggable="true"
              @dragstart="handleDragStart($event, task)"
              @dragend="handleDragEnd"
              @click="handleOpenTask(task)"
            >
              <!-- Top accent bar -->
              <div class="task-card__accent-bar" :style="{ backgroundColor: getTaskAccentColor(task) }" />

              <!-- Task header -->
              <div class="task-card__header">
                <span class="task-card__id" :style="{ color: getTaskAccentColor(task) }">
                  {{ formatTaskId(task.id) }}
                </span>
                <DragIndicatorIcon class="task-card__drag" />
              </div>

              <!-- Task title -->
              <h4 class="task-card__title">{{ task.title }}</h4>

              <!-- Progress bar for in-progress tasks -->
              <div v-if="task.status === TaskStatusValue.IN_PROGRESS && task.progress > 0" class="task-card__progress">
                <div class="task-card__progress-header">
                  <MonoLabel size="xs" muted>PROGRESS</MonoLabel>
                  <span class="task-card__progress-value">{{ task.progress }}%</span>
                </div>
                <div class="task-card__progress-bar">
                  <div
                    class="task-card__progress-fill"
                    :style="{ width: `${task.progress}%` }"
                  />
                </div>
              </div>

              <!-- PR badge for testing tasks -->
              <div v-if="task.status === TaskStatusValue.TESTING" class="task-card__pr-badge">
                <span class="pr-tag">PR #{{ getPrNumber(task.id) }} Pending</span>
              </div>

              <!-- Task footer -->
              <div class="task-card__footer">
                <div class="task-card__avatars">
                  <template v-if="task.assignee">
                    <a-avatar
                      :src="task.assignee.avatar"
                      :size="24"
                      class="task-card__avatar"
                      :class="{ 'task-card__avatar--grayscale': task.status === TaskStatusValue.DONE }"
                    >
                      {{ task.assignee.name.charAt(0) }}
                    </a-avatar>
                  </template>
                  <template v-if="task.participants && task.participants.length > 0">
                    <a-avatar
                      v-for="p in task.participants.slice(0, 2)"
                      :key="p.id"
                      :src="p.avatar"
                      :size="24"
                      class="task-card__avatar task-card__avatar--stacked"
                      :class="{ 'task-card__avatar--grayscale': task.status === TaskStatusValue.DONE }"
                    >
                      {{ p.name.charAt(0) }}
                    </a-avatar>
                    <div
                      v-if="task.participants.length > 2"
                      class="task-card__avatar task-card__avatar--more"
                    >
                      +{{ task.participants.length - 2 }}
                    </div>
                  </template>
                </div>
                <span class="task-card__priority" :class="`task-card__priority--${task.priority}`">
                  {{ getPriorityLabel(task.priority) }}
                </span>
              </div>
            </div>
          </TransitionGroup>

          <!-- Add task button -->
          <button class="add-task-btn" @click="handleAddTask(column.status)">
            <PlusOutlined /> 添加任务
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { message } from 'ant-design-vue'
import { useTaskStore } from '@/stores/modules/task'
import type { Task, TaskStatus } from '@/types/task'
import { TaskStatus as TaskStatusEnum, TaskPriority } from '@/types/task'
import {
  PlusOutlined
} from '@ant-design/icons-vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import DragIndicatorIcon from './DragIndicatorIcon.vue'

const emit = defineEmits<{
  openTask: [task: Task]
  addTask: [status: TaskStatus]
}>()

const taskStore = useTaskStore()

const TaskStatusValue = {
  TODO: 'todo' as TaskStatus,
  IN_PROGRESS: 'in_progress' as TaskStatus,
  TESTING: 'testing' as TaskStatus,
  DONE: 'done' as TaskStatus
}

// Map store columns to display columns with Bento Editorial naming
const displayColumns = computed(() => {
  const columns = taskStore.kanbanColumns
  const titleMap: Record<string, string> = {
    todo: 'BACKLOG',
    in_progress: 'IN PROGRESS',
    testing: 'IN REVIEW',
    done: 'DONE'
  }
  const colorMap: Record<string, string> = {
    todo: '#88929b',
    in_progress: '#5de6ff',
    testing: '#22c55e',
    done: '#3e4850'
  }
  return columns.map(col => ({
    ...col,
    title: `${titleMap[col.id] || col.title} · ${col.tasks.length} TASKS`,
    color: colorMap[col.id] || col.color
  }))
})

const handleDragStart = (event: DragEvent, task: Task) => {
  taskStore.handleDragStart(task)
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', task.id.toString())
  }
}

const handleDragEnd = () => {
  taskStore.handleDragEnd()
}

const handleDrop = async (event: DragEvent, status: TaskStatus) => {
  event.preventDefault()
  const result = await taskStore.handleDrop(status)
  if (!result.success) {
    message.error(result.error)
  }
}

const handleOpenTask = (task: Task) => {
  emit('openTask', task)
}

const handleAddTask = (status: TaskStatus) => {
  emit('addTask', status)
}

const formatTaskId = (id: number) => {
  return `#T-${id.toString().padStart(3, '0')}`
}

const getPrNumber = (taskId: number) => {
  return 800 + (taskId % 100)
}

const getTaskAccentColor = (task: Task): string => {
  const priorityColors: Record<string, string> = {
    urgent: '#ec4899',
    high: '#f59e0b',
    medium: '#a78bfa',
    low: '#22d3ee'
  }
  return priorityColors[task.priority] || '#a78bfa'
}

const getPriorityLabel = (priority: TaskPriority): string => {
  const labels: Record<string, string> = {
    urgent: 'P0 Critical',
    high: 'P1 High',
    medium: 'P2 Medium',
    low: 'P3 Low'
  }
  return labels[priority] || priority
}
</script>

<style scoped lang="scss">
.kanban-board {
  height: 100%;
}

.kanban-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-4);
  height: 100%;
  min-width: 1200px;
}

.kanban-column {
  display: flex;
  flex-direction: column;
  background: rgba(27, 32, 36, 0.3);
  border: 1px solid rgba(62, 72, 80, 0.1);
  border-radius: var(--radius-lg);
  height: 100%;
  overflow: hidden;

  &--done {
    opacity: 0.85;
  }
}

.column-header {
  position: relative;
  flex-shrink: 0;
  overflow: hidden;

  &__accent {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    box-shadow: 0 0 10px rgba(93, 230, 255, 0.4);
    opacity: 0;

    .column-header--in_progress & {
      background: var(--secondary);
      opacity: 1;
    }
  }

  &__content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid rgba(62, 72, 80, 0.2);
    margin-bottom: var(--space-4);
  }
}

.column-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.column-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.column-name {
  font-family: var(--font-mono-label);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-primary);
}

.column-count {
  padding: 2px 8px;
  background: var(--surface-container-high);
  color: var(--text-tertiary);
  border-radius: var(--radius-sm);
  font-family: var(--font-mono-data);
  font-size: 10px;
  font-weight: var(--font-weight-bold);
}

.column-content {
  flex: 1;
  overflow-y: auto;
  padding: 0 var(--space-2) var(--space-8);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

// Custom scrollbar
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: var(--outline-variant);
  border-radius: 10px;
}

.task-card {
  position: relative;
  background: var(--surface);
  border: 1px solid rgba(62, 72, 80, 0.3);
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.04), inset 0 -1px 0 0 rgba(0, 0, 0, 0.2);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 14px 36px -14px rgba(0, 0, 0, 0.55), inset 0 1px 0 0 rgba(255, 255, 255, 0.04);
    border-color: rgba(62, 72, 80, 0.5);
  }

  &:active {
    transform: scale(0.98);
    transition: transform 0.1s ease;
  }

  &--done {
    background: var(--surface-container);
    border-color: rgba(62, 72, 80, 0.2);

    .task-card__title {
      color: var(--text-tertiary);
      text-decoration: line-through;
    }

    .task-card__id {
      text-decoration: line-through;
    }
  }

  &--active {
    background: var(--surface-hover);
    border-color: rgba(93, 230, 255, 0.3);
  }

  &__accent-bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: var(--space-2);
  }

  &__id {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.06em;
    font-weight: var(--font-weight-medium);
  }

  &__drag {
    font-size: 14px;
    color: var(--text-muted);
    cursor: grab;

    &:hover {
      color: var(--text-secondary);
    }
  }

  &__title {
    font-family: var(--font-headline);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--text-primary);
    line-height: 1.5;
    margin: 0 0 var(--space-4);
  }

  &__progress {
    margin-bottom: var(--space-3);

    &-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-1);
    }

    &-value {
      font-family: var(--font-mono-data);
      font-size: 10px;
      color: var(--secondary);
      font-weight: var(--font-weight-semibold);
    }

    &-bar {
      width: 100%;
      height: 4px;
      background: var(--surface-container);
      border-radius: var(--radius-full);
      overflow: hidden;
    }

    &-fill {
      height: 100%;
      background: var(--secondary);
      border-radius: var(--radius-full);
      transition: width 0.3s ease;
    }
  }

  &__pr-badge {
    margin-bottom: var(--space-3);

    .pr-tag {
      display: inline-block;
      padding: 2px 8px;
      background: rgba(137, 206, 255, 0.1);
      color: var(--primary);
      font-size: 8px;
      font-weight: var(--font-weight-bold);
      text-transform: uppercase;
      border-radius: var(--radius-sm);
      border: 1px solid rgba(137, 206, 255, 0.2);
    }
  }

  &__footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__avatars {
    display: flex;
    align-items: center;

    :deep(.ant-avatar) {
      border: 2px solid var(--surface);
    }
  }

  &__avatar {
    margin-right: -6px;
    font-size: 10px;

    &--stacked {
      margin-left: -6px;
    }

    &--more {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--surface-container);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      font-weight: var(--font-weight-bold);
      color: var(--text-secondary);
      border: 2px solid var(--surface);
      margin-left: -6px;
    }

    &--grayscale {
      filter: grayscale(100%);
    }
  }

  &__priority {
    padding: 2px 8px;
    border-radius: var(--radius-sm);
    font-size: 9px;
    font-weight: var(--font-weight-bold);
    text-transform: uppercase;

    &--urgent {
      background: rgba(236, 72, 153, 0.1);
      color: var(--accent-danger);
    }

    &--high {
      background: rgba(245, 158, 11, 0.1);
      color: var(--accent-warning);
    }

    &--medium {
      background: rgba(167, 139, 250, 0.1);
      color: var(--accent-info);
    }

    &--low {
      background: rgba(34, 211, 238, 0.1);
      color: var(--secondary);
    }
  }
}

.add-task-btn {
  width: 100%;
  height: 48px;
  border: 1px dashed rgba(62, 72, 80, 0.3);
  border-radius: var(--radius-lg);
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-mono-label);
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);

  &:hover {
    border-color: var(--outline);
    color: var(--text-secondary);
    background: var(--surface-hover);
  }
}

// Transition animations
.task-list-move {
  transition: transform 0.3s ease;
}

.task-list-enter-active,
.task-list-leave-active {
  transition: all 0.3s ease;
}

.task-list-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.task-list-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
