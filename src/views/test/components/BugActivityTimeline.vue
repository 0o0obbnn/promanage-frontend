<template>
  <div class="activity-timeline">
    <div
      v-for="(item, index) in activities"
      :key="index"
      class="activity-item"
    >
      <div class="activity-item__dot" :class="`activity-item__dot--${item.type}`" />
      <div class="activity-item__content">
        <p class="activity-item__text">{{ item.text }}</p>
        <span class="activity-item__time">{{ item.time }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Activity {
  type: 'create' | 'update' | 'comment' | 'status'
  text: string
  time: string
}

interface Props {
  activities?: Activity[]
}

const props = withDefaults(defineProps<Props>(), {
  activities: () => [
    { type: 'create', text: 'Bug created by Yibin Liu', time: '2 hours ago' },
    { type: 'status', text: 'Status changed to In Progress', time: '1 hour ago' },
    { type: 'comment', text: 'Added comment: "Need to investigate root cause"', time: '45 min ago' },
    { type: 'update', text: 'Updated assignee to Dev Team', time: '30 min ago' }
  ]
})
</script>

<style scoped lang="scss">
.activity-timeline {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    left: 5px;
    top: 8px;
    bottom: 8px;
    width: 1px;
    background: var(--outline-variant);
  }
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  position: relative;

  &__dot {
    width: 11px;
    height: 11px;
    border-radius: var(--radius-full);
    border: 2px solid var(--surface);
    flex-shrink: 0;
    margin-top: 3px;
    z-index: 1;

    &--create {
      background: var(--accent-success);
    }

    &--update {
      background: var(--primary);
    }

    &--comment {
      background: var(--accent-warning);
    }

    &--status {
      background: var(--accent-error);
    }
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__text {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    margin: 0;
    line-height: 1.4;
  }

  &__time {
    font-size: 11px;
    color: var(--text-muted);
    font-family: var(--font-mono-data);
  }
}
</style>
