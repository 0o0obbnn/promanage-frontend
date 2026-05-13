<template>
  <div class="kanban-board">
    <div class="kanban-container">
      <div
        v-for="column in kanbanColumns"
        :key="column.id"
        class="kanban-column"
        @drop="handleDrop($event, column.status)"
        @dragover.prevent
        @dragenter.prevent
      >
        <div class="column-header">
          <div class="column-title">
            <span class="column-dot" :style="{ backgroundColor: column.color }" />
            <span class="column-name">{{ column.title }}</span>
            <span class="column-count">{{ column.tasks.length }}</span>
          </div>

          <a-dropdown>
            <button class="column-menu-btn">
              <MoreOutlined />
            </button>
            <template #overlay>
              <a-menu class="dark-menu">
                <a-menu-item @click="handleAddTask(column.status)">
                  <PlusOutlined /> 添加任务
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>

        <div class="column-content">
          <TransitionGroup name="task-list">
            <div
              v-for="task in column.tasks"
              :key="task.id"
              class="task-card"
              draggable="true"
              @dragstart="handleDragStart($event, task)"
              @dragend="handleDragEnd"
              @click="handleOpenTask(task)"
            >
              <div class="task-header">
                <div class="task-title">
                  <a-checkbox
                    v-model:checked="task.completed"
                    @click.stop
                    @change="handleTaskComplete(task)"
                  />
                  <span>{{ task.title }}</span>
                </div>

                <span
                  v-if="String(task.priority).toUpperCase() === 'URGENT'"
                  class="priority-pill priority-pill--urgent"
                >
                  紧急
                </span>
                <span
                  v-else-if="String(task.priority).toUpperCase() === 'HIGH'"
                  class="priority-pill priority-pill--high"
                >
                  高
                </span>
              </div>

              <div v-if="task.description" class="task-description">
                {{ truncateText(task.description, 80) }}
              </div>

              <div v-if="task.tags && task.tags.length > 0" class="task-tags">
                <span
                  v-for="tag in task.tags.slice(0, 3)"
                  :key="tag"
                  class="task-tag"
                >
                  {{ tag }}
                </span>
              </div>

              <div class="task-footer">
                <div class="task-meta-group">
                  <span v-if="task.subtaskCount > 0" class="task-meta">
                    <CheckSquareOutlined />
                    {{ task.completedSubtasks }}/{{ task.subtaskCount }}
                  </span>

                  <span v-if="task.attachmentCount > 0" class="task-meta">
                    <PaperClipOutlined />
                    {{ task.attachmentCount }}
                  </span>

                  <span v-if="task.commentCount > 0" class="task-meta">
                    <CommentOutlined />
                    {{ task.commentCount }}
                  </span>

                  <span
                    v-if="task.dueDate"
                    class="task-meta"
                    :class="{ 'overdue': isOverdue(task.dueDate) }"
                  >
                    <ClockCircleOutlined />
                    {{ formatDueDate(task.dueDate) }}
                  </span>
                </div>

                <div
                  v-if="task.assignee"
                  class="task-assignee"
                  :title="task.assignee.name"
                >
                  {{ task.assignee.name.charAt(0) }}
                </div>
              </div>
            </div>
          </TransitionGroup>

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
import {
  MoreOutlined,
  PlusOutlined,
  CheckSquareOutlined,
  PaperClipOutlined,
  CommentOutlined,
  ClockCircleOutlined
} from '@ant-design/icons-vue'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

const emit = defineEmits<{
  openTask: [task: Task]
  addTask: [status: TaskStatus]
}>()

const taskStore = useTaskStore()

const TaskStatusValue = {
  DONE: 'done' as TaskStatus
}

const kanbanColumns = computed(() => taskStore.kanbanColumns)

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

const handleTaskComplete = async (task: Task) => {
  const newStatus = task.completed ? TaskStatusValue.DONE : task.status
  const result = await taskStore.updateTaskStatus(task.id, newStatus)
  if (!result.success) {
    message.error(result.error)
  }
}

const truncateText = (text: string, maxLength: number) => {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

const isOverdue = (dueDate: string) => {
  return dayjs(dueDate).isBefore(dayjs())
}

const formatDueDate = (dueDate: string) => {
  return dayjs(dueDate).fromNow()
}
</script>

<style scoped lang="scss">
.kanban-board {
  .kanban-container {
    display: flex;
    gap: 16px;
    overflow-x: auto;
    padding-bottom: 16px;

    .kanban-column {
      flex: 0 0 300px;
      background: var(--bg-primary);
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-lg);
      max-height: calc(100vh - 400px);
      display: flex;
      flex-direction: column;

      .column-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 16px;
        border-bottom: 1px solid var(--border-subtle);
        background: var(--bg-secondary);
        border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      }

      .column-title {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      .column-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .column-name {
        font-weight: var(--font-weight-semibold);
        font-size: var(--font-size-sm);
        color: var(--text-primary);
      }

      .column-count {
        font-size: var(--font-size-xs);
        color: var(--text-muted);
        background: var(--bg-tertiary);
        padding: 1px 8px;
        border-radius: 10px;
        font-family: var(--font-mono);
      }

      .column-menu-btn {
        width: 24px;
        height: 24px;
        border-radius: var(--radius-sm);
        background: transparent;
        border: none;
        color: var(--text-tertiary);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          background: var(--bg-tertiary);
          color: var(--text-secondary);
        }
      }

      .column-content {
        flex: 1;
        overflow-y: auto;
        padding: 12px;

        .task-card {
          background: var(--bg-secondary);
          border-radius: var(--radius-md);
          padding: 12px;
          margin-bottom: 8px;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
          border: 1px solid var(--border-subtle);

          &:hover {
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
            transform: translateY(-2px);
            border-color: var(--border-default);
          }

          .task-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 8px;

            .task-title {
              display: flex;
              align-items: flex-start;
              gap: 8px;
              flex: 1;
              font-weight: var(--font-weight-medium);
              font-size: var(--font-size-sm);
              line-height: 1.5;
              color: var(--text-primary);
            }
          }

          .task-description {
            color: var(--text-tertiary);
            font-size: var(--font-size-xs);
            margin-bottom: 8px;
            line-height: 1.5;
          }

          .task-tags {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
            margin-bottom: 8px;

            .task-tag {
              font-size: var(--font-size-xs);
              padding: 2px 8px;
              border-radius: 4px;
              background: var(--bg-tertiary);
              color: var(--text-tertiary);
              border: 1px solid var(--border-subtle);
            }
          }

          .task-footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: var(--font-size-xs);
            color: var(--text-muted);
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid var(--border-subtle);

            .task-meta-group {
              display: flex;
              gap: 12px;
            }

            .task-meta {
              display: inline-flex;
              align-items: center;
              gap: 4px;

              :deep(.anticon) {
                font-size: 12px;
              }

              &.overdue {
                color: var(--accent-error);
              }
            }

            .task-assignee {
              width: 24px;
              height: 24px;
              border-radius: 50%;
              background: var(--accent-primary);
              color: #0f0f12;
              display: flex;
              align-items: center;
              justify-content: center;
              font-size: 11px;
              font-weight: var(--font-weight-bold);
              flex-shrink: 0;
            }
          }
        }

        .add-task-btn {
          margin-top: 8px;
          width: 100%;
          padding: 8px;
          border-radius: var(--radius-md);
          background: transparent;
          border: 1px dashed var(--border-subtle);
          color: var(--text-tertiary);
          font-size: var(--font-size-sm);
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;

          &:hover {
            border-color: var(--border-default);
            color: var(--text-secondary);
            background: var(--bg-tertiary);
          }
        }
      }
    }
  }
}

.priority-pill {
  font-size: var(--font-size-xs);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: var(--font-weight-medium);
  flex-shrink: 0;

  &--urgent {
    background: rgba(248, 113, 113, 0.12);
    color: #f87171;
  }

  &--high {
    background: rgba(251, 191, 36, 0.12);
    color: #fbbf24;
  }
}

.task-list-move {
  transition: transform 0.3s;
}

.task-list-enter-active,
.task-list-leave-active {
  transition: all 0.3s;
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
