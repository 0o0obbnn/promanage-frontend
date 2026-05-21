<template>
  <div class="density-map">
    <div class="density-map__grid">
      <div
        v-for="(cell, index) in gridData"
        :key="index"
        class="density-map__cell"
        :class="`density-map__cell--${cell.level}`"
        :title="cell.label"
      />
    </div>
    <div class="density-map__legend">
      <div class="density-map__legend-item">
        <div class="density-map__legend-dot density-map__legend-dot--low" />
        <MonoLabel size="xs" muted>LOW</MonoLabel>
      </div>
      <div class="density-map__legend-item">
        <div class="density-map__legend-dot density-map__legend-dot--mid" />
        <MonoLabel size="xs" muted>MID</MonoLabel>
      </div>
      <div class="density-map__legend-item">
        <div class="density-map__legend-dot density-map__legend-dot--high" />
        <MonoLabel size="xs" muted>HIGH</MonoLabel>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'

interface DensityCell {
  level: 'low' | 'mid' | 'high' | 'critical'
  label: string
}

interface Props {
  data?: DensityCell[]
}

const props = defineProps<Props>()

const gridData = computed(() => props.data ?? [
  { level: 'low', label: 'Auth Module' },
  { level: 'low', label: 'User Profile' },
  { level: 'mid', label: 'Dashboard' },
  { level: 'low', label: 'Settings' },
  { level: 'high', label: 'Checkout Flow' },
  { level: 'mid', label: 'Payment' },
  { level: 'low', label: 'Search' },
  { level: 'critical', label: 'Document Mgmt' },
  { level: 'mid', label: 'Notifications' },
  { level: 'low', label: 'API Gateway' },
  { level: 'high', label: 'Data Export' },
  { level: 'low', label: 'Reports' },
])
</script>

<style scoped lang="scss">
.density-map {
  &__grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
    margin-bottom: var(--space-3);
  }

  &__cell {
    aspect-ratio: 1;
    border-radius: var(--radius-sm);
    transition: all 0.3s ease;
    cursor: pointer;

    &:hover {
      transform: scale(1.08);
    }

    &--low {
      background: var(--surface-container-high);
      opacity: 0.5;
    }

    &--mid {
      background: var(--accent-warning-dim);
      border: 1px solid var(--accent-warning);
    }

    &--high {
      background: var(--accent-error-dim);
      border: 1px solid var(--accent-error);
    }

    &--critical {
      background: var(--accent-error);
      box-shadow: 0 0 8px var(--accent-error-dim);
    }
  }

  &__legend {
    display: flex;
    align-items: center;
    gap: var(--space-4);
    justify-content: center;
  }

  &__legend-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  &__legend-dot {
    width: 8px;
    height: 8px;
    border-radius: var(--radius-xs);

    &--low {
      background: var(--surface-container-high);
      opacity: 0.5;
    }

    &--mid {
      background: var(--accent-warning);
    }

    &--high {
      background: var(--accent-error);
    }
  }
}
</style>
