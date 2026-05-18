<template>
  <div
    class="project-card"
    :class="{ 'project-card--hover': hoverable }"
    @click="handleClick"
  >
    <!-- Cover Gradient Header -->
    <div class="project-card__cover" :style="coverStyle">
      <div class="project-card__cover-overlay" />
      <div class="project-card__cover-content">
        <div class="project-card__icon" :style="{ backgroundColor: project.color || '#22d3ee' }">
          <FolderOutlined />
        </div>
        <a-dropdown :trigger="['click']" @click.stop>
          <button class="project-card__menu-btn">
            <MoreOutlined />
          </button>
          <template #overlay>
            <a-menu class="dark-menu" @click="handleMenuClick">
              <a-menu-item key="edit">
                <EditOutlined />
                编辑
              </a-menu-item>
              <a-menu-item v-if="!isArchived" key="archive">
                <InboxOutlined />
                归档
              </a-menu-item>
              <a-menu-item v-if="isArchived" key="restore">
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

    <!-- Card Body -->
    <div class="project-card__body">
      <!-- Title & Code -->
      <div class="project-card__header-text">
        <h3 class="project-card__name" :title="project.name">{{ project.name }}</h3>
        <span class="project-card__code">{{ project.code }}</span>
      </div>

      <!-- Description -->
      <p class="project-card__description">{{ project.description || '暂无描述' }}</p>

      <!-- Tags -->
      <div class="project-card__tags">
        <span class="project-card__tag" :class="`project-card__tag--status-${project.status}`">
          <span class="project-card__tag-dot" />
          {{ statusText }}
        </span>
        <span v-if="project.priority !== undefined" class="project-card__tag" :class="`project-card__tag--priority-${project.priority}`">
          {{ priorityText }}
        </span>
      </div>

      <!-- Progress Ring + Stats -->
      <div class="project-card__progress-row">
        <div class="project-card__progress-ring">
          <svg viewBox="0 0 44 44" class="progress-ring__svg">
            <circle
              class="progress-ring__bg"
              cx="22" cy="22" r="18"
            />
            <circle
              class="progress-ring__fill"
              cx="22" cy="22" r="18"
              :style="ringStyle"
            />
          </svg>
          <span class="progress-ring__value">{{ project.progress }}%</span>
        </div>
        <div class="project-card__stats">
          <div class="project-card__stat">
            <TeamOutlined />
            <span>{{ project.memberCount || 0 }}</span>
          </div>
          <div class="project-card__stat">
            <CheckCircleOutlined />
            <span>{{ project.taskCount || 0 }}</span>
          </div>
          <div class="project-card__stat">
            <FileTextOutlined />
            <span>{{ project.documentCount || 0 }}</span>
          </div>
        </div>
      </div>

      <!-- Footer: Avatar Stack + Time -->
      <div class="project-card__footer">
        <div class="project-card__avatars">
          <div
            v-for="i in Math.min(memberCount, 4)"
            :key="i"
            class="project-card__avatar"
            :style="{ backgroundColor: avatarColors[(i - 1) % avatarColors.length] }"
          >
            {{ getAvatarLetter(i) }}
          </div>
          <div v-if="memberCount > 4" class="project-card__avatar project-card__avatar--more">
            +{{ memberCount - 4 }}
          </div>
        </div>
        <div class="project-card__time">
          <ClockCircleOutlined />
          <span>{{ timeAgo }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  FolderOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  InboxOutlined,
  RollbackOutlined,
  TeamOutlined,
  CheckCircleOutlined,
  FileTextOutlined,
  ClockCircleOutlined
} from '@ant-design/icons-vue'
import type { Project } from '@/types/project'
import { formatDistanceToNow } from 'date-fns'
import { zhCN } from 'date-fns/locale'

interface Props {
  project: Project
  hoverable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  hoverable: true
})

interface Emits {
  (e: 'click', project: Project): void
  (e: 'edit', project: Project): void
  (e: 'delete', project: Project): void
  (e: 'archive', project: Project): void
  (e: 'restore', project: Project): void
}

const emit = defineEmits<Emits>()

const avatarColors = ['#22d3ee', '#818cf8', '#34d399', '#fbbf24', '#f87171']
const avatarLetters = ['管', '张', '李', '王', '赵', '孙']

const memberCount = computed(() => props.project.memberCount || 0)
const isArchived = computed(() => {
  const s = props.project.status as number | string
  return s === 3 || s === 'ARCHIVED'
})

const coverStyle = computed(() => {
  const color = props.project.color || '#22d3ee'
  return {
    background: `linear-gradient(135deg, ${color}40 0%, ${color}15 100%)`
  }
})

const ringStyle = computed(() => {
  const progress = props.project.progress || 0
  const circumference = 2 * Math.PI * 18
  const offset = circumference - (progress / 100) * circumference
  const color = props.project.color || '#22d3ee'
  return {
    strokeDasharray: `${circumference} ${circumference}`,
    strokeDashoffset: offset,
    stroke: color
  }
})

const statusText = computed(() => {
  const map: Record<string | number, string> = {
    0: '规划中', 1: '进行中', 2: '已完成', 3: '已归档', 4: '已暂停',
    'PLANNING': '规划中', 'ACTIVE': '进行中', 'COMPLETED': '已完成',
    'ARCHIVED': '已归档', 'PAUSED': '已暂停'
  }
  return map[props.project.status] || '未知'
})

const priorityText = computed(() => {
  const map: Record<number, string> = { 0: '低', 1: '中', 2: '高', 3: '紧急' }
  return map[props.project.priority as number] || '普通'
})

const timeAgo = computed((): string => {
  try {
    return formatDistanceToNow(new Date(props.project.updatedAt || Date.now()), {
      addSuffix: true,
      locale: zhCN
    })
  } catch {
    return '-'
  }
})

function getAvatarLetter(i: number): string {
  return avatarLetters[(i - 1) % avatarLetters.length] || '?'
}

function handleClick() {
  emit('click', props.project)
}

function handleMenuClick({ key }: { key: string }) {
  switch (key) {
    case 'edit': emit('edit', props.project); break
    case 'delete': emit('delete', props.project); break
    case 'archive': emit('archive', props.project); break
    case 'restore': emit('restore', props.project); break
  }
}
</script>

<style lang="scss" scoped>
.project-card {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  overflow: hidden;
  cursor: pointer;
  transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              box-shadow 0.25s cubic-bezier(0.16, 1, 0.3, 1),
              border-color 0.2s ease;

  &--hover:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
    border-color: var(--outline-variant);

    .project-card__cover-overlay {
      opacity: 0.15;
    }
  }

  &__cover {
    position: relative;
    height: 72px;
    padding: 16px;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
  }

  &__cover-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, transparent 0%, var(--surface) 100%);
    opacity: 0.25;
    transition: opacity 0.3s ease;
  }

  &__cover-content {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    width: 100%;
  }

  &__icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 18px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
    flex-shrink: 0;
  }

  &__menu-btn {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    border: none;
    background: rgba(0, 0, 0, 0.3);
    color: var(--text-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.2s ease;
    font-size: 14px;

    &:hover {
      background: rgba(0, 0, 0, 0.5);
    }
  }

  &__body {
    padding: 0 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  &__header-text {
    margin-top: -4px;
  }

  &__name {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-display);
    letter-spacing: -0.01em;
  }

  &__code {
    font-size: var(--font-size-xs);
    color: var(--text-tertiary);
    font-family: var(--font-mono);
  }

  &__description {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    line-height: 1.5;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    min-height: 36px;
  }

  &__tags {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  &__tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-medium);
    background: var(--surface-container);
    color: var(--text-secondary);
    border: 1px solid var(--outline-variant);

    &--status-0,
    &--status-PLANNING {
      .project-card__tag-dot { background: #94a3b8; }
    }
    &--status-1,
    &--status-ACTIVE {
      .project-card__tag-dot { background: #22d3ee; }
    }
    &--status-2,
    &--status-COMPLETED {
      .project-card__tag-dot { background: #34d399; }
    }
    &--status-3,
    &--status-ARCHIVED {
      .project-card__tag-dot { background: #fbbf24; }
    }
    &--status-4,
    &--status-PAUSED {
      .project-card__tag-dot { background: #f87171; }
    }

    &--priority-3 {
      background: rgba(248, 113, 113, 0.12);
      color: #f87171;
      border-color: rgba(248, 113, 113, 0.2);
    }
    &--priority-2 {
      background: rgba(251, 191, 36, 0.12);
      color: #fbbf24;
      border-color: rgba(251, 191, 36, 0.2);
    }
    &--priority-1 {
      background: rgba(34, 211, 238, 0.12);
      color: #22d3ee;
      border-color: rgba(34, 211, 238, 0.2);
    }
  }

  &__tag-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--text-muted);
    flex-shrink: 0;
  }

  &__progress-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 0;
    border-top: 1px solid var(--outline-variant);
    border-bottom: 1px solid var(--outline-variant);
  }

  &__progress-ring {
    position: relative;
    width: 44px;
    height: 44px;
    flex-shrink: 0;
  }

  &__stats {
    display: flex;
    gap: 16px;
  }

  &__stat {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: var(--font-size-sm);
    color: var(--text-tertiary);

    :deep(.anticon) {
      font-size: 14px;
      color: var(--text-muted);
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
  }

  &__avatar {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: var(--font-weight-medium);
    color: white;
    border: 2px solid var(--surface);
    margin-left: -6px;
    flex-shrink: 0;

    &:first-child {
      margin-left: 0;
    }

    &--more {
      background: var(--surface-container);
      color: var(--text-tertiary);
      font-size: 10px;
      font-weight: var(--font-weight-semibold);
    }
  }

  &__time {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: var(--font-size-xs);
    color: var(--text-muted);

    :deep(.anticon) {
      font-size: 12px;
    }
  }
}

.progress-ring {
  &__svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  &__bg {
    fill: none;
    stroke: var(--surface-container);
    stroke-width: 3;
  }

  &__fill {
    fill: none;
    stroke-width: 3;
    stroke-linecap: round;
    transition: stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  }

  &__value {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: var(--font-weight-semibold);
    color: var(--text-secondary);
    font-family: var(--font-mono);
  }
}

:global(.dark-menu) {
  background: var(--surface-container-high) !important;
  border: 1px solid var(--outline-variant) !important;

  .ant-dropdown-menu-item {
    color: var(--text-secondary) !important;

    &:hover {
      background: var(--surface-container) !important;
    }

    .anticon {
      color: var(--text-tertiary) !important;
    }
  }

  .ant-dropdown-menu-item-danger {
    color: var(--accent-error) !important;
  }

  .ant-dropdown-menu-item-divider {
    background: var(--outline-variant) !important;
  }
}
</style>
