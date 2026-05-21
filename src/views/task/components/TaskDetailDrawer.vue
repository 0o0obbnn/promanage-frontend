<template>
  <a-drawer
    v-model:open="visible"
    :width="1200"
    :body-style="{ padding: 0, background: 'var(--surface-container-lowest)' }"
    :header-style="{ display: 'none' }"
    :closable="false"
    @close="handleClose"
  >
    <template v-if="task">
      <div class="task-detail">
        <!-- Header Banner -->
        <header class="header-banner">
          <button type="button" class="header-banner__back" :aria-label="'返回'" @click="handleClose">
            <ArrowLeftOutlined />
          </button>
          <div class="header-banner__title-group">
            <span class="header-banner__label">任务 / {{ formatTaskId(task.id) }} ·</span>
            <span class="header-banner__title">{{ task.title }}</span>
          </div>
          <div class="header-banner__priority" :class="`header-banner__priority--${task.priority}`">
            <span class="header-banner__priority-dot" />
            <span class="header-banner__priority-label">{{ getPriorityText(task.priority as string) }}</span>
          </div>
          <div class="header-banner__status" :class="`header-banner__status--${task.status}`">
            {{ getStatusText(task.status as string) }}
          </div>
          <div class="header-banner__actions">
            <button type="button" class="icon-btn" aria-label="编辑" @click="handleEdit">
              <EditOutlined />
            </button>
            <button type="button" class="icon-btn" aria-label="复制" @click="handleCopy">
              <CopyOutlined />
            </button>
            <button type="button" class="icon-btn icon-btn--danger" aria-label="删除" @click="handleDelete">
              <DeleteOutlined />
            </button>
            <button type="button" class="icon-btn" aria-label="关闭" @click="handleClose">
              <CloseOutlined />
            </button>
          </div>
        </header>

        <!-- Main Bento Grid -->
        <div class="bento-grid">
          <!-- Left Column -->
          <div class="bento-col bento-col--left">
            <!-- Description Cell -->
            <BentoCell :col-span="12" variant="card" :hoverable="false" class="bento-cell-wrap">
              <div class="block block--description">
                <h1 class="block__display-title">{{ task.title }}</h1>
                <div class="block__authors">
                  <template v-if="task.reporter">
                    <span class="block__author-meta">
                      Created by
                      <span class="block__author-name">@{{ task.reporter.name }}</span>
                    </span>
                  </template>
                  <div v-if="participantsToShow.length > 0" class="avatar-stack">
                    <a-avatar
                      v-for="p in participantsToShow"
                      :key="p.id"
                      :src="p.avatar"
                      :size="24"
                      class="avatar-stack__avatar"
                    >
                      {{ p.name.charAt(0) }}
                    </a-avatar>
                    <div v-if="participantsRemainder > 0" class="avatar-stack__more">
                      +{{ participantsRemainder }}
                    </div>
                  </div>
                </div>
                <div v-if="task.description" class="block__description" v-html="sanitizeHtml(task.description)" />
                <div v-else class="block__description-empty">暂无描述</div>

                <a-progress
                  class="block__progress"
                  :percent="task.progress"
                  :stroke-color="getProgressColor(task.progress)"
                  :show-info="true"
                />
              </div>
            </BentoCell>

            <!-- Subtasks Cell -->
            <BentoCell :col-span="12" variant="card" :hoverable="false" class="bento-cell-wrap">
              <div class="block block--subtasks">
                <div class="block__header">
                  <div class="block__header-meta">
                    <MonoLabel size="sm" muted>
                      SUBTASKS · {{ task.completedSubtasks }}/{{ task.subtaskCount }} COMPLETED
                    </MonoLabel>
                    <div class="subtasks-progress">
                      <div
                        class="subtasks-progress__fill"
                        :style="{ width: `${subtasksRatio}%` }"
                      />
                    </div>
                  </div>
                  <button type="button" class="link-btn" @click="focusNewSubtaskInput">+ 添加子任务</button>
                </div>
                <div class="subtask-list">
                  <div
                    v-for="item in subtasks"
                    :key="item.id"
                    class="subtask-row"
                    :class="{ 'subtask-row--done': item.completed }"
                  >
                    <a-checkbox :checked="item.completed" @change="handleSubTaskToggle(item)" />
                    <span class="subtask-row__title">{{ item.title }}</span>
                    <div class="subtask-row__meta">
                      <span v-if="item.assignee" class="subtask-row__assignee">
                        <a-avatar :src="item.assignee.avatar" :size="20">
                          {{ item.assignee.name.charAt(0) }}
                        </a-avatar>
                      </span>
                      <button type="button" class="icon-btn icon-btn--ghost" aria-label="删除子任务" @click="handleDeleteSubTask(item)">
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                </div>
                <div class="subtask-input-row">
                  <a-input
                    ref="newSubtaskInputRef"
                    v-model:value="newSubTaskTitle"
                    placeholder="添加子任务..."
                    @press-enter="handleAddSubTask"
                  >
                    <template #suffix>
                      <a-button type="link" size="small" :disabled="!newSubTaskTitle.trim()" @click="handleAddSubTask">
                        添加
                      </a-button>
                    </template>
                  </a-input>
                </div>
              </div>
            </BentoCell>

            <!-- Activity Feed Cell -->
            <BentoCell :col-span="12" variant="card" :hoverable="false" class="bento-cell-wrap">
              <div class="block block--activity">
                <div class="block__header">
                  <MonoLabel size="sm" muted>
                    ACTIVITY_FEED · {{ activityCount }} EVENTS
                  </MonoLabel>
                  <div class="activity-tabs" role="tablist">
                    <button
                      v-for="tab in activityTabs"
                      :key="tab.key"
                      type="button"
                      role="tab"
                      :aria-selected="activityTab === tab.key"
                      class="activity-tab"
                      :class="{ 'activity-tab--active': activityTab === tab.key, 'activity-tab--ai': tab.key === 'ai' }"
                      @click="activityTab = tab.key"
                    >
                      {{ tab.label }}
                    </button>
                  </div>
                </div>

                <div class="activity-timeline">
                  <div
                    v-for="entry in filteredActivity"
                    :key="entry.id"
                    class="activity-entry"
                    :class="`activity-entry--${entry.kind}`"
                  >
                    <div class="activity-entry__dot" />
                    <div class="activity-entry__body">
                      <template v-if="entry.kind === 'comment'">
                        <div class="activity-entry__head">
                          <span class="activity-entry__author">@{{ entry.user.name }}</span>
                          <span class="activity-entry__time">{{ formatRelative(entry.createdAt) }}</span>
                        </div>
                        <p class="activity-entry__text">{{ entry.text }}</p>
                      </template>
                      <template v-else-if="entry.kind === 'ai'">
                        <div class="activity-entry__head">
                          <span class="activity-entry__ai-tag">
                            <RobotFilled /> Hermes Copilot Summary
                          </span>
                        </div>
                        <p class="activity-entry__text activity-entry__text--ai">{{ entry.text }}</p>
                      </template>
                      <template v-else>
                        <div class="activity-entry__change">
                          <span class="activity-entry__author">@{{ entry.user.name }}</span>
                          <span class="activity-entry__verb">{{ entry.text }}</span>
                          <span class="activity-entry__time">{{ formatRelative(entry.createdAt) }}</span>
                        </div>
                      </template>
                    </div>
                  </div>
                  <div v-if="filteredActivity.length === 0" class="activity-empty">
                    暂无活动
                  </div>
                </div>

                <div class="comment-composer">
                  <a-textarea
                    v-model:value="newComment"
                    :rows="2"
                    placeholder="@提及成员，使用 / 插入快捷指令..."
                    class="comment-composer__input"
                  />
                  <div class="comment-composer__actions">
                    <div class="comment-composer__toolbar">
                      <button type="button" class="icon-btn icon-btn--ghost" aria-label="插入图片">
                        <PictureOutlined />
                      </button>
                      <button type="button" class="icon-btn icon-btn--ghost" aria-label="附加文件">
                        <PaperClipOutlined />
                      </button>
                    </div>
                    <a-button
                      type="primary"
                      :disabled="!newComment.trim()"
                      class="comment-composer__send"
                      @click="handleAddComment"
                    >
                      发送
                    </a-button>
                  </div>
                </div>
              </div>
            </BentoCell>
          </div>

          <!-- Right Column -->
          <div class="bento-col bento-col--right">
            <!-- Properties Cell -->
            <BentoCell :col-span="12" variant="card" :hoverable="false" class="bento-cell-wrap">
              <div class="block block--properties">
                <MonoLabel size="sm" muted>PROPERTIES</MonoLabel>
                <div class="prop-list">
                  <div class="prop-row">
                    <span class="prop-row__label">执行人 Assignee</span>
                    <div v-if="task.assignee" class="prop-row__value prop-row__value--user">
                      <a-avatar :src="task.assignee.avatar" :size="20">
                        {{ task.assignee.name.charAt(0) }}
                      </a-avatar>
                      <span>{{ task.assignee.name }}</span>
                    </div>
                    <span v-else class="prop-row__value prop-row__value--muted">未分配</span>
                  </div>
                  <div v-if="task.projectName" class="prop-row">
                    <span class="prop-row__label">项目 Project</span>
                    <span class="prop-row__value prop-row__value--primary">{{ task.projectName }}</span>
                  </div>
                  <div v-if="task.sprintName" class="prop-row">
                    <span class="prop-row__label">迭代 Sprint</span>
                    <span class="prop-row__value prop-row__value--mono">{{ task.sprintName }}</span>
                  </div>
                  <div class="prop-row">
                    <span class="prop-row__label">截止日期 Due Date</span>
                    <span
                      class="prop-row__value prop-row__value--mono"
                      :class="{ 'prop-row__value--overdue': task.dueDate && isOverdue(task.dueDate) }"
                    >
                      {{ task.dueDate ? formatDate(task.dueDate) : '-' }}
                    </span>
                  </div>
                  <div v-if="task.estimatedHours || task.actualHours" class="prop-row">
                    <span class="prop-row__label">工时 Hours</span>
                    <span class="prop-row__value prop-row__value--mono">
                      {{ task.actualHours || 0 }}h / {{ task.estimatedHours || 0 }}h
                    </span>
                  </div>
                </div>
                <div v-if="task.tags && task.tags.length > 0" class="prop-tags">
                  <span v-for="tag in task.tags" :key="tag" class="prop-tag">{{ tag }}</span>
                </div>
              </div>
            </BentoCell>

            <!-- Linked Issues Cell -->
            <BentoCell :col-span="12" variant="card" :hoverable="false" class="bento-cell-wrap">
              <div class="block block--linked">
                <MonoLabel size="sm" muted>LINKED_ISSUES</MonoLabel>
                <div v-if="linkedIssues.length > 0" class="linked-list">
                  <a
                    v-for="issue in linkedIssues"
                    :key="issue.id"
                    class="linked-row"
                  >
                    <span
                      class="linked-row__dot"
                      :style="{ background: issue.dotColor }"
                    />
                    <span class="linked-row__title">{{ issue.label }}</span>
                    <RightOutlined class="linked-row__icon" />
                  </a>
                </div>
                <div v-else class="block__empty">暂无关联事项</div>
              </div>
            </BentoCell>

            <!-- Attachments Cell -->
            <BentoCell :col-span="12" variant="card" :hoverable="false" class="bento-cell-wrap">
              <div class="block block--attachments">
                <div class="block__header">
                  <MonoLabel size="sm" muted>
                    ATTACHMENTS · {{ task.attachmentCount }}
                  </MonoLabel>
                  <a-upload
                    v-model:file-list="fileList"
                    :before-upload="handleBeforeUpload"
                    :custom-request="handleUploadAttachment"
                    :show-upload-list="false"
                    multiple
                  >
                    <button type="button" class="link-btn">
                      <UploadOutlined /> 上传
                    </button>
                  </a-upload>
                </div>
                <div v-if="task.attachments && task.attachments.length > 0" class="attachments-grid">
                  <div
                    v-for="attachment in task.attachments"
                    :key="attachment.id"
                    class="attachment-card"
                  >
                    <component
                      :is="getAttachmentIcon(attachment).component"
                      class="attachment-card__icon"
                      :style="{ color: getAttachmentIcon(attachment).color }"
                    />
                    <div class="attachment-card__meta">
                      <p class="attachment-card__name">{{ attachment.name }}</p>
                      <p class="attachment-card__size">{{ formatFileSize(attachment.size) }}</p>
                    </div>
                  </div>
                </div>
                <div v-else class="block__empty">暂无附件</div>
              </div>
            </BentoCell>

            <!-- Hermes Copilot Cell -->
            <BentoCell :col-span="12" variant="card" :hoverable="false" class="bento-cell-wrap hermes-cell">
              <div class="hermes-cell__stripe" />
              <div class="block block--hermes">
                <div class="block__header">
                  <div class="hermes-title">
                    <RobotFilled class="hermes-title__icon" />
                    <MonoLabel size="sm">HERMES COPILOT</MonoLabel>
                  </div>
                  <div class="hermes-status">
                    <span class="hermes-status__dot" />
                    <span class="hermes-status__label">Analyzing</span>
                  </div>
                </div>
                <div class="hermes-chips">
                  <div
                    v-for="chip in hermesSuggestions"
                    :key="chip.key"
                    class="hermes-chip"
                    :class="{ 'hermes-chip--primary': chip.primary }"
                  >
                    <span class="hermes-chip__label">{{ chip.label }}</span>
                    <span class="hermes-chip__value">{{ chip.value }}</span>
                  </div>
                </div>
                <button type="button" class="hermes-cell__cta" @click="handleHermesExpand">
                  展开 AI 工作台
                </button>
              </div>
            </BentoCell>
          </div>
        </div>
      </div>
    </template>
  </a-drawer>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useTaskStore } from '@/stores/modules/task'
import type { Task, SubTask, TaskActivity, TaskAttachment } from '@/types/task'
import type { UploadProps } from 'ant-design-vue'

interface InputRef {
  focus: () => void
}
import {
  EditOutlined,
  CopyOutlined,
  DeleteOutlined,
  CloseOutlined,
  ArrowLeftOutlined,
  RightOutlined,
  UploadOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileImageOutlined,
  FileZipOutlined,
  LinkOutlined,
  PictureOutlined,
  PaperClipOutlined,
  RobotFilled,
} from '@ant-design/icons-vue'
import { message, Modal } from 'ant-design-vue'
import { sanitizeHtml } from '@/utils/security'
import BentoCell from '@/components/bento/BentoCell.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import dayjs from 'dayjs'

interface Props {
  taskId?: number
  open?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  edit: [task: Task]
  delete: [task: Task]
  close: []
}>()

const taskStore = useTaskStore()

const visible = computed({
  get: () => props.open || false,
  set: (value) => emit('update:open', value),
})

const task = computed(() => taskStore.currentTask)
const subtasks = computed(() => taskStore.subtasks)
const comments = computed(() => taskStore.comments)

const newSubTaskTitle = ref('')
const newComment = ref('')
const fileList = ref<UploadProps['fileList']>([])
const newSubtaskInputRef = ref<InputRef | null>(null)

type ActivityTab = 'all' | 'comment' | 'change' | 'ai'

const activityTabs: { key: ActivityTab; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'comment', label: '评论' },
  { key: 'change', label: '更改' },
  { key: 'ai', label: 'AI 摘要' },
]

const activityTab = ref<ActivityTab>('all')

watch(
  () => props.taskId,
  async (taskId) => {
    if (taskId) {
      await taskStore.fetchTaskDetail(taskId)
      await Promise.all([taskStore.fetchSubTasks(taskId), taskStore.fetchComments(taskId)])
    }
  },
  { immediate: true }
)

const participantsToShow = computed(() => {
  const list = task.value?.participants || []
  return list.slice(0, 3)
})

const participantsRemainder = computed(() => {
  const total = task.value?.participants?.length ?? 0
  return Math.max(0, total - participantsToShow.value.length)
})

const subtasksRatio = computed(() => {
  const total = task.value?.subtaskCount ?? 0
  if (total === 0) return 0
  return Math.round(((task.value?.completedSubtasks ?? 0) / total) * 100)
})

type ActivityEntry =
  | { id: string; kind: 'comment'; user: { name: string }; text: string; createdAt: string }
  | { id: string; kind: 'change'; user: { name: string }; text: string; createdAt: string }
  | { id: string; kind: 'ai'; user: { name: string }; text: string; createdAt: string }

const combinedActivity = computed<ActivityEntry[]>(() => {
  const commentEntries: ActivityEntry[] = comments.value.map((c) => ({
    id: `comment-${c.id}`,
    kind: 'comment' as const,
    user: { name: c.user.name },
    text: c.content,
    createdAt: c.createdAt,
  }))
  const activityEntries: ActivityEntry[] = (task.value?.activities || []).map((a: TaskActivity) => ({
    id: `activity-${a.id}`,
    kind: 'change' as const,
    user: { name: a.user.name },
    text: a.description,
    createdAt: a.createdAt,
  }))
  return [...commentEntries, ...activityEntries].sort((a, b) =>
    dayjs(b.createdAt).valueOf() - dayjs(a.createdAt).valueOf()
  )
})

const filteredActivity = computed<ActivityEntry[]>(() => {
  if (activityTab.value === 'all') return combinedActivity.value
  if (activityTab.value === 'ai') return combinedActivity.value.filter((e) => e.kind === 'ai')
  if (activityTab.value === 'comment') return combinedActivity.value.filter((e) => e.kind === 'comment')
  if (activityTab.value === 'change') return combinedActivity.value.filter((e) => e.kind === 'change')
  return combinedActivity.value
})

const activityCount = computed(() => combinedActivity.value.length)

// TODO: linked issues should come from API; using mock until backend is wired
const linkedIssues = computed(() => [
  { id: 'B-89', label: '#B-89 升级加密算法到 AES-256', dotColor: 'var(--accent-success)' },
  { id: 'T-198', label: '#T-198 SSO 登录接口联调', dotColor: 'var(--primary-container)' },
  { id: 'R-12', label: '#R-12 更新用户开发文档', dotColor: 'var(--outline)' },
])

// TODO: replace with real HERMES suggestions once API is ready
const hermesSuggestions = [
  { key: 'similar', label: 'SIMILAR_RESOLVED', value: 'T-182 (92%)', primary: true },
  { key: 'suggestion', label: 'SUGGESTION', value: 'Add Zod Validation' },
  { key: 'effort', label: 'EFFORT_ESTIMATE', value: 'Medium (3 Days)' },
]

const handleClose = () => {
  emit('close')
  emit('update:open', false)
}

const handleEdit = () => {
  if (task.value) emit('edit', task.value)
}

const handleCopy = async () => {
  if (!task.value) return
  const result = await taskStore.createTask({
    title: task.value.title + ' (副本)',
    description: task.value.description,
    status: task.value.status,
    priority: task.value.priority,
    projectId: task.value.projectId,
    sprintId: task.value.sprintId,
    tags: task.value.tags,
  })
  if (result.success) message.success('任务复制成功')
  else message.error(result.error)
}

const handleDelete = () => {
  if (!task.value) return
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个任务吗？',
    onOk: async () => {
      const result = await taskStore.deleteTask(task.value!.id)
      if (result.success) {
        message.success('任务删除成功')
        emit('delete', task.value!)
        handleClose()
      } else {
        message.error(result.error)
      }
    },
  })
}

const handleSubTaskToggle = async (subtask: SubTask) => {
  const result = await taskStore.toggleSubTaskComplete(subtask.id, !subtask.completed)
  if (result.success && props.taskId) {
    await taskStore.fetchTaskDetail(props.taskId)
  } else if (!result.success) {
    message.error(result.error)
  }
}

const focusNewSubtaskInput = () => {
  nextTick(() => newSubtaskInputRef.value?.focus())
}

const handleAddSubTask = async () => {
  if (!newSubTaskTitle.value.trim() || !props.taskId) return
  const result = await taskStore.createSubTask(props.taskId, { title: newSubTaskTitle.value.trim() })
  if (result.success) {
    newSubTaskTitle.value = ''
    await taskStore.fetchTaskDetail(props.taskId)
  } else {
    message.error(result.error)
  }
}

const handleDeleteSubTask = async (subtask: SubTask) => {
  Modal.confirm({
    title: '确认删除',
    content: '确定要删除这个子任务吗？',
    onOk: async () => {
      const result = await taskStore.deleteSubTask(subtask.id)
      if (result.success && props.taskId) await taskStore.fetchTaskDetail(props.taskId)
      else if (!result.success) message.error(result.error)
    },
  })
}

const handleBeforeUpload: UploadProps['beforeUpload'] = () => false

const handleUploadAttachment = async () => {
  // TODO: hook into real upload endpoint
  message.info('上传附件功能开发中')
}

const handleAddComment = async () => {
  if (!newComment.value.trim() || !props.taskId) return
  await taskStore.addComment(props.taskId, newComment.value.trim())
  newComment.value = ''
}

const handleHermesExpand = () => {
  message.info('Hermes AI 工作台开发中')
}

const formatTaskId = (id: number) => `#T-${id.toString().padStart(3, '0')}`

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    todo: '待处理',
    in_progress: '进行中',
    testing: '测试中',
    done: '已完成',
  }
  return texts[status] || status
}

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    urgent: 'P0 关键',
    high: 'P1 高',
    medium: 'P2 中',
    low: 'P3 低',
  }
  return texts[priority] || priority
}

const getProgressColor = (progress: number) => {
  if (progress === 100) return 'var(--accent-success)'
  if (progress >= 60) return 'var(--secondary)'
  if (progress >= 30) return 'var(--accent-warning)'
  return 'var(--accent-error)'
}

const getAttachmentIcon = (attachment: TaskAttachment) => {
  const ext = attachment.name.split('.').pop()?.toLowerCase() || ''
  if (['pdf'].includes(ext)) return { component: FilePdfOutlined, color: 'var(--accent-error)' }
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) {
    return { component: FileImageOutlined, color: 'var(--secondary)' }
  }
  if (['zip', '7z', 'rar', 'tar', 'gz'].includes(ext)) {
    return { component: FileZipOutlined, color: 'var(--accent-warning)' }
  }
  if (attachment.type === 'link' || /^https?:/.test(attachment.url)) {
    return { component: LinkOutlined, color: 'var(--primary)' }
  }
  return { component: FileOutlined, color: 'var(--text-tertiary)' }
}

const isOverdue = (dueDate: string) => dayjs(dueDate).isBefore(dayjs())

const formatDate = (date: string) => dayjs(date).format('YYYY-MM-DD')

const formatRelative = (date: string) => {
  const d = dayjs(date)
  const diffH = dayjs().diff(d, 'hour')
  if (diffH < 1) return '刚刚'
  if (diffH < 24) return `${diffH} 小时前`
  if (diffH < 48) return '昨天'
  return d.format('MM-DD HH:mm')
}

const formatFileSize = (size: number) => {
  if (size < 1024) return size + ' B'
  if (size < 1024 * 1024) return (size / 1024).toFixed(1) + ' KB'
  return (size / (1024 * 1024)).toFixed(1) + ' MB'
}
</script>

<style scoped lang="scss">
.task-detail {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--surface-container-lowest);
  color: var(--text-secondary);
}

/* ─── Header Banner ─── */
.header-banner {
  position: sticky;
  top: 0;
  z-index: 10;
  height: 64px;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0 var(--space-5);
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);

  &__back {
    background: transparent;
    border: none;
    color: var(--text-tertiary);
    cursor: pointer;
    font-size: 16px;
    padding: 6px 8px;
    border-radius: var(--radius-sm);

    &:hover {
      color: var(--text-primary);
      background: var(--surface-container-high);
    }
  }

  &__title-group {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex: 1;
    min-width: 0;
  }

  &__label {
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--outline);
  }

  &__title {
    font-family: var(--font-headline);
    font-size: var(--font-size-base);
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__priority {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: 4px 10px;
    border-radius: var(--radius-sm);
    border: 1px solid;
    font-family: var(--font-mono-label);
    font-size: 10px;
    font-weight: var(--font-weight-bold);
    letter-spacing: 0.06em;
    text-transform: uppercase;

    &-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }

    &--urgent {
      color: var(--accent-error);
      border-color: var(--accent-error);
    }

    &--high {
      color: var(--accent-warning);
      border-color: var(--accent-warning);
    }

    &--medium {
      color: var(--accent-info);
      border-color: var(--accent-info);
    }

    &--low {
      color: var(--secondary);
      border-color: var(--secondary);
    }
  }

  &__status {
    padding: 4px 10px;
    border-radius: var(--radius-sm);
    font-family: var(--font-mono-label);
    font-size: 10px;
    font-weight: var(--font-weight-bold);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    border: 1px solid transparent;

    &--in_progress {
      color: var(--secondary);
      background: rgba(93, 230, 255, 0.1);
      border-color: rgba(93, 230, 255, 0.2);
    }

    &--testing {
      color: var(--accent-warning);
      background: rgba(245, 158, 11, 0.1);
      border-color: rgba(245, 158, 11, 0.2);
    }

    &--done {
      color: var(--accent-success);
      background: rgba(34, 197, 94, 0.1);
      border-color: rgba(34, 197, 94, 0.2);
    }

    &--todo {
      color: var(--text-muted);
      background: var(--surface-container);
      border-color: var(--outline-variant);
    }
  }

  &__actions {
    display: flex;
    gap: 4px;
  }
}

.icon-btn {
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  cursor: pointer;
  font-size: 14px;
  transition: color var(--duration-fast), background var(--duration-fast);

  &:hover {
    color: var(--text-primary);
    background: var(--surface-container-high);
  }

  &--danger:hover {
    color: var(--accent-error);
  }

  &--ghost {
    width: 24px;
    height: 24px;
    font-size: 12px;
    opacity: 0.6;
  }

  &--ghost:hover {
    opacity: 1;
  }
}

/* ─── Bento Grid ─── */
.bento-grid {
  flex: 1;
  display: grid;
  grid-template-columns: 8fr 4fr;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
}

.bento-col {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  min-width: 0;
}

.bento-cell-wrap {
  width: 100%;
}

.block {
  padding: var(--space-5);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--space-3);
  }

  &__header-meta {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__display-title {
    font-family: var(--font-display);
    font-size: var(--font-size-3xl);
    color: var(--text-primary);
    letter-spacing: -0.02em;
    line-height: 1.15;
    margin: 0;
  }

  &__authors {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  &__author-meta {
    font-size: 12px;
    color: var(--outline);
  }

  &__author-name {
    color: var(--text-primary);
  }

  &__description {
    font-size: var(--font-size-base);
    line-height: 1.6;
    color: var(--text-secondary);

    :deep(code) {
      padding: 2px 6px;
      background: var(--surface-container);
      color: var(--primary);
      border-radius: var(--radius-xs);
      font-family: var(--font-mono-label);
      font-size: 12px;
    }
  }

  &__description-empty,
  &__empty {
    font-size: 12px;
    color: var(--text-muted);
    padding: var(--space-2) 0;
  }

  &__progress {
    width: 100%;
  }
}

/* Avatar stack */
.avatar-stack {
  display: flex;
  align-items: center;

  &__avatar {
    border: 2px solid var(--surface) !important;
    margin-right: -6px;
  }

  &__more {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    background: var(--surface-container);
    border: 2px solid var(--surface);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    color: var(--text-tertiary);
    margin-left: -2px;
  }
}

/* Subtasks */
.subtasks-progress {
  width: 220px;
  height: 6px;
  background: var(--surface-container-highest);
  border-radius: var(--radius-full);
  overflow: hidden;

  &__fill {
    height: 100%;
    background: var(--accent-success);
    box-shadow: 0 0 6px rgba(34, 197, 94, 0.4);
    transition: width var(--duration-slow) var(--ease-out);
  }
}

.link-btn {
  background: transparent;
  border: none;
  color: var(--primary);
  font-size: 12px;
  font-weight: var(--font-weight-bold);
  cursor: pointer;
  padding: 0;

  &:hover {
    text-decoration: underline;
  }
}

.subtask-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.subtask-row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-sm);
  transition: background var(--duration-fast);

  &:hover {
    background: var(--surface-container-low);
  }

  &__title {
    flex: 1;
    color: var(--text-primary);
    font-size: var(--font-size-sm);
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &--done {
    .subtask-row__title {
      color: var(--outline);
      text-decoration: line-through;
    }
  }
}

.subtask-input-row {
  margin-top: var(--space-2);
}

/* Activity */
.activity-tabs {
  display: flex;
  background: var(--surface-container);
  padding: 2px;
  border-radius: var(--radius-sm);
}

.activity-tab {
  padding: 4px 10px;
  font-family: var(--font-mono-label);
  font-size: 10px;
  font-weight: var(--font-weight-bold);
  color: var(--outline);
  background: transparent;
  border: none;
  cursor: pointer;
  border-radius: var(--radius-xs);
  letter-spacing: 0.04em;
  transition: all var(--duration-fast);

  &:hover {
    color: var(--text-primary);
  }

  &--active {
    background: var(--surface-container-highest);
    color: var(--text-primary);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  }

  &--ai {
    color: var(--secondary);

    &.activity-tab--active {
      color: var(--secondary);
    }
  }
}

.activity-timeline {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-5);
  padding-left: var(--space-6);
  margin-left: 4px;
  border-left: 1px solid var(--outline-variant);
}

.activity-entry {
  position: relative;

  &__dot {
    position: absolute;
    left: calc(var(--space-6) * -1 - 8px);
    top: 4px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--surface);
    border: 2px solid var(--outline);
  }

  &--comment &__dot {
    border-color: var(--primary-container);
  }

  &--ai &__dot {
    border-color: var(--secondary);
    background: var(--secondary);
    animation: pulse-ring 2s infinite;
  }

  &__body {
    background: var(--surface-container-low);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-md);
    padding: var(--space-3);
  }

  &--ai &__body {
    background: rgba(93, 230, 255, 0.05);
    border-left: 2px solid var(--secondary);
  }

  &__head {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-bottom: var(--space-1);
  }

  &__author {
    font-size: 12px;
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
  }

  &__time {
    font-family: var(--font-mono-label);
    font-size: 10px;
    color: var(--outline);
  }

  &__ai-tag {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font-size: 12px;
    font-weight: var(--font-weight-bold);
    color: var(--secondary);
  }

  &__text {
    font-size: 13px;
    color: var(--text-secondary);
    line-height: 1.5;
    margin: 0;

    &--ai {
      font-style: italic;
    }
  }

  &__change {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    font-size: 12px;
    color: var(--outline);
  }

  &__verb {
    color: var(--outline);
  }
}

@keyframes pulse-ring {
  0% { box-shadow: 0 0 0 0 rgba(34, 211, 238, 0.4); }
  70% { box-shadow: 0 0 0 8px rgba(34, 211, 238, 0); }
  100% { box-shadow: 0 0 0 0 rgba(34, 211, 238, 0); }
}

.activity-empty {
  padding: var(--space-3);
  font-size: 12px;
  color: var(--outline);
}

/* Comment composer */
.comment-composer {
  margin-top: var(--space-4);
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__input :deep(textarea) {
    background: transparent !important;
    border: none !important;
    color: var(--text-primary) !important;
    padding: 0 !important;
    resize: none;
  }

  &__actions {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__toolbar {
    display: flex;
    gap: var(--space-1);
  }

  &__send {
    background: var(--accent-success) !important;
    border-color: var(--accent-success) !important;
    color: var(--surface-container-lowest) !important;
    font-weight: var(--font-weight-bold);
  }
}

/* Properties */
.prop-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.prop-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--space-3);

  &__label {
    font-size: 12px;
    color: var(--outline);
  }

  &__value {
    font-size: var(--font-size-sm);
    color: var(--text-primary);
    text-align: right;

    &--user {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
    }

    &--primary {
      color: var(--primary);
      font-weight: var(--font-weight-medium);
    }

    &--mono {
      font-family: var(--font-mono-data);
      letter-spacing: 0.04em;
    }

    &--muted {
      color: var(--text-muted);
    }

    &--overdue {
      color: var(--accent-warning);
    }
  }
}

.prop-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--outline-variant);
}

.prop-tag {
  padding: 2px 8px;
  font-family: var(--font-mono-label);
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--outline);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-sm);
}

/* Linked issues */
.linked-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.linked-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) 0;
  cursor: pointer;
  color: var(--text-primary);
  font-size: 12px;
  transition: color var(--duration-fast);

  &:hover {
    color: var(--primary);
  }

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &__title {
    flex: 1;
  }

  &__icon {
    color: var(--outline);
    font-size: 14px;
  }
}

/* Attachments */
.attachments-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-2);
}

.attachment-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-2);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  transition: background var(--duration-fast);

  &:hover {
    background: var(--surface-container-high);
  }

  &__icon {
    font-size: 18px;
  }

  &__meta {
    overflow: hidden;
  }

  &__name {
    font-size: 11px;
    color: var(--text-primary);
    margin: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__size {
    font-family: var(--font-mono-label);
    font-size: 9px;
    color: var(--outline);
    margin: 0;
  }
}

/* Hermes Cell */
.hermes-cell {
  position: relative;

  &__stripe {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(90deg, var(--secondary), var(--accent-error));
    z-index: 2;
  }

  &__cta {
    width: 100%;
    background: var(--primary);
    color: var(--on-primary);
    font-weight: var(--font-weight-bold);
    border: none;
    padding: 10px 16px;
    border-radius: var(--radius-md);
    cursor: pointer;
    font-size: 12px;
    transition: box-shadow var(--duration-fast);

    &:hover {
      box-shadow: 0 0 15px rgba(137, 206, 255, 0.4);
    }
  }
}

.hermes-title {
  display: flex;
  align-items: center;
  gap: var(--space-2);

  &__icon {
    color: var(--secondary);
    font-size: 16px;
  }
}

.hermes-status {
  display: flex;
  align-items: center;
  gap: var(--space-1);

  &__dot {
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: var(--secondary);
    animation: pulse-ring 2s infinite;
  }

  &__label {
    font-family: var(--font-mono-label);
    font-size: 10px;
    font-weight: var(--font-weight-bold);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--secondary);
  }
}

.hermes-chips {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.hermes-chip {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--outline-variant);
  background: var(--surface-container);
  border-radius: var(--radius-sm);
  font-size: 10px;
  cursor: pointer;
  transition: background var(--duration-fast);

  &:hover {
    background: var(--surface-container-high);
  }

  &__label {
    font-family: var(--font-mono-label);
    font-weight: var(--font-weight-bold);
    letter-spacing: 0.06em;
    color: var(--text-primary);
  }

  &__value {
    color: var(--outline);
  }

  &--primary {
    border-color: rgba(34, 211, 238, 0.2);
    background: rgba(34, 211, 238, 0.05);

    .hermes-chip__label {
      color: var(--secondary);
    }
  }
}

/* Responsive */
@media (max-width: 1024px) {
  .bento-grid {
    grid-template-columns: 1fr;
  }
}
</style>
