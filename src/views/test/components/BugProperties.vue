<template>
  <div class="bug-properties">
    <div class="bug-properties__section">
      <MonoLabel size="xs" muted class="bug-properties__label">ASSIGNEE</MonoLabel>
      <div class="bug-properties__value">
        <a-avatar v-if="bug.assignee" :size="20" :src="bug.assignee.avatar">
          {{ bug.assignee.name?.charAt(0) }}
        </a-avatar>
        <span class="bug-properties__text">{{ bug.assignee?.name || 'Unassigned' }}</span>
      </div>
    </div>
    <div class="bug-properties__section">
      <MonoLabel size="xs" muted class="bug-properties__label">PROJECT</MonoLabel>
      <span class="bug-properties__text">{{ bug.projectName || '—' }}</span>
    </div>
    <div class="bug-properties__section">
      <MonoLabel size="xs" muted class="bug-properties__label">SPRINT</MonoLabel>
      <span class="bug-properties__text">Sprint 24</span>
    </div>
    <div class="bug-properties__section">
      <MonoLabel size="xs" muted class="bug-properties__label">DUE DATE</MonoLabel>
      <span class="bug-properties__text">{{ formatDate(bug.updatedAt) }}</span>
    </div>
    <div class="bug-properties__section">
      <MonoLabel size="xs" muted class="bug-properties__label">SEVERITY</MonoLabel>
      <a-tag :color="getSeverityColor(bug.severity)" size="small">
        {{ getSeverityText(bug.severity) }}
      </a-tag>
    </div>
    <div class="bug-properties__section">
      <MonoLabel size="xs" muted class="bug-properties__label">PRIORITY</MonoLabel>
      <a-tag :color="getPriorityColor(bug.priority)" size="small">
        {{ getPriorityText(bug.priority) }}
      </a-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import MonoLabel from '@/components/bento/MonoLabel.vue'
import type { Bug, BugSeverity, TestCasePriority } from '@/types/test'
import {
  getTestCasePriorityColor as getPriorityColor,
  getTestCasePriorityText as getPriorityText
} from '@/utils/display'

interface Props {
  bug: Bug
}

defineProps<Props>()

const getSeverityColor = (severity: BugSeverity) => {
  const colors = { BLOCKER: 'red', CRITICAL: 'red', MAJOR: 'orange', MINOR: 'blue', TRIVIAL: 'default' }
  return colors[severity]
}

const getSeverityText = (severity: BugSeverity) => {
  const texts = { BLOCKER: 'Blocker', CRITICAL: 'Critical', MAJOR: 'Major', MINOR: 'Minor', TRIVIAL: 'Trivial' }
  return texts[severity]
}

const formatDate = (date?: string) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
</script>

<style scoped lang="scss">
.bug-properties {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__section {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  &__value {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__text {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
}
</style>
