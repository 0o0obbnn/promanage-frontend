<template>
  <div class="e2e-bar">
    <div class="e2e-bar__segments">
      <div
        v-for="(segment, index) in segments"
        :key="index"
        class="e2e-bar__segment"
        :class="`e2e-bar__segment--${segment.type}`"
        :style="{ width: segment.width + '%' }"
      />
    </div>
    <div class="e2e-bar__label">
      <MetricValue size="lg" success>{{ value }}%</MetricValue>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MetricValue from '@/components/bento/MetricValue.vue'

interface Props {
  value: number
}

const props = defineProps<Props>()

const segments = computed(() => {
  const count = 6
  const filled = Math.round((props.value / 100) * count)
  return Array.from({ length: count }, (_, i) => ({
    type: i < filled ? 'filled' : 'empty',
    width: 100 / count - 2
  }))
})
</script>

<style scoped lang="scss">
.e2e-bar {
  display: flex;
  align-items: center;
  gap: var(--space-4);

  &__segments {
    display: flex;
    gap: 4px;
    flex: 1;
    height: 28px;
    align-items: center;
  }

  &__segment {
    height: 100%;
    border-radius: var(--radius-sm);
    transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);

    &--filled {
      background: linear-gradient(90deg, var(--accent-success-dim), var(--accent-success));
    }

    &--empty {
      background: var(--surface-container-high);
    }
  }

  &__label {
    flex-shrink: 0;
  }
}
</style>
