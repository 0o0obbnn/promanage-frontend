<template>
  <div class="coverage-ring">
    <svg class="coverage-ring__svg" viewBox="0 0 100 100">
      <circle
        class="coverage-ring__track"
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke-width="8"
      />
      <circle
        class="coverage-ring__progress"
        cx="50"
        cy="50"
        r="42"
        fill="none"
        stroke-width="8"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="offset"
        stroke-linecap="round"
      />
    </svg>
    <div class="coverage-ring__label">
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

const circumference = 2 * Math.PI * 42
const offset = computed(() => circumference - (props.value / 100) * circumference)
</script>

<style scoped lang="scss">
.coverage-ring {
  position: relative;
  width: 100px;
  height: 100px;

  &__svg {
    width: 100%;
    height: 100%;
    transform: rotate(-90deg);
  }

  &__track {
    stroke: var(--surface-container-high);
  }

  &__progress {
    stroke: var(--accent-success);
    transition: stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1);
  }

  &__label {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>
