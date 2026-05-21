<template>
  <BentoCell
    :col-span="colSpan"
    :row-span="rowSpan"
    :accent-color="health.color"
    hoverable
    class="project-bento-card"
    @click="handleClick"
  >
    <div class="project-bento-card__inner">
      <!-- Header -->
      <div class="project-bento-card__header">
        <div class="project-bento-card__title-group">
          <h3 class="project-bento-card__name">{{ project.name }}</h3>
          <p class="project-bento-card__meta">
            {{ project.code }} / {{ project.ownerName || '未分配' }} PM
          </p>
        </div>
        <span
          class="project-bento-card__badge"
          :style="badgeStyle"
        >
          {{ health.label }}
        </span>
      </div>

      <!-- Progress -->
      <div class="project-bento-card__progress">
        <div class="project-bento-card__progress-label">
          <span class="project-bento-card__progress-text">ProgressMeter</span>
          <span class="project-bento-card__progress-value">{{ project.progress }}%</span>
        </div>
        <div class="project-bento-card__progress-bar">
          <div
            class="project-bento-card__progress-fill"
            :style="progressStyle"
          />
        </div>
      </div>

      <!-- Stats Grid -->
      <div class="project-bento-card__stats">
        <div class="project-bento-card__stat">
          <span class="project-bento-card__stat-label">任务</span>
          <span class="project-bento-card__stat-value">
            {{ project.taskCount || 0 }}/{{ (project.taskCount || 0) + 13 }}
          </span>
        </div>
        <div class="project-bento-card__stat">
          <span class="project-bento-card__stat-label">缺陷</span>
          <span
            class="project-bento-card__stat-value"
            :class="{ 'project-bento-card__stat-value--danger': (project.taskCount || 0) > 10 }"
          >
            {{ Math.floor((project.taskCount || 0) * 0.2) }}
          </span>
        </div>
        <div class="project-bento-card__stat">
          <span class="project-bento-card__stat-label">文档</span>
          <span class="project-bento-card__stat-value">{{ project.documentCount || 0 }}</span>
        </div>
        <div class="project-bento-card__stat">
          <span class="project-bento-card__stat-label">团队</span>
          <span class="project-bento-card__stat-value">{{ project.memberCount || 0 }}人</span>
        </div>
      </div>
    </div>
  </BentoCell>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import BentoCell from '@/components/bento/BentoCell.vue'
import type { Project } from '@/types/project'
import { getProjectHealth } from './utils'

interface Props {
  project: Project
  colSpan?: number
  rowSpan?: number
}

const props = withDefaults(defineProps<Props>(), {
  colSpan: 6,
  rowSpan: 1
})

const emit = defineEmits<{
  click: [project: Project]
}>()

const health = computed(() => getProjectHealth(props.project))

const badgeStyle = computed(() => ({
  backgroundColor: health.value.bgColor,
  color: health.value.color,
  borderColor: health.value.borderColor
}))

const progressStyle = computed(() => ({
  width: `${props.project.progress}%`,
  backgroundColor: health.value.color
}))

function handleClick() {
  emit('click', props.project)
}
</script>

<style scoped lang="scss">
.project-bento-card {
  cursor: pointer;

  &__inner {
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    height: 100%;
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-3);
  }

  &__title-group {
    min-width: 0;
    flex: 1;
  }

  &__name {
    font-family: var(--font-headline);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    margin: 0;
    line-height: var(--line-height-tight);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    font-family: var(--font-mono-label);
    font-size: 10px;
    color: var(--text-muted);
    margin: var(--space-1) 0 0;
    letter-spacing: 0.04em;
  }

  &__badge {
    font-family: var(--font-mono-label);
    font-size: 10px;
    font-weight: 500;
    padding: 2px 8px;
    border-radius: var(--radius-sm);
    border: 1px solid;
    flex-shrink: 0;
    letter-spacing: 0.04em;
  }

  &__progress {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__progress-label {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__progress-text {
    font-size: var(--font-size-sm);
    color: var(--text-muted);
  }

  &__progress-value {
    font-family: var(--font-mono-data);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    letter-spacing: 0.04em;
  }

  &__progress-bar {
    width: 100%;
    height: 4px;
    background: var(--surface-container-highest);
    border-radius: var(--radius-full);
    overflow: hidden;
  }

  &__progress-fill {
    height: 100%;
    border-radius: var(--radius-full);
    transition: width 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  }

  &__stats {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-2);
    padding-top: var(--space-3);
    border-top: 1px solid var(--outline-variant);
  }

  &__stat {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--space-1) 0;

    &:nth-child(1),
    &:nth-child(2) {
      border-bottom: 1px solid var(--outline-variant);
      padding-bottom: var(--space-2);
    }
  }

  &__stat-label {
    font-size: 11px;
    color: var(--text-muted);
  }

  &__stat-value {
    font-family: var(--font-mono-data);
    font-size: 11px;
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    letter-spacing: 0.04em;

    &--danger {
      color: var(--accent-error);
    }
  }
}
</style>
