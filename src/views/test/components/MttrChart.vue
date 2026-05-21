<template>
  <div class="mttr-chart">
    <svg class="mttr-chart__svg" viewBox="0 0 300 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id="mttrGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-success)" stop-opacity="0.3" />
          <stop offset="100%" stop-color="var(--accent-success)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path
        class="mttr-chart__area"
        :d="areaPath"
        fill="url(#mttrGradient)"
      />
      <path
        class="mttr-chart__line"
        :d="linePath"
        fill="none"
        stroke="var(--accent-success)"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle
        v-for="(point, index) in points"
        :key="index"
        class="mttr-chart__point"
        :cx="point.x"
        :cy="point.y"
        r="3"
        fill="var(--accent-success)"
      />
    </svg>
    <div class="mttr-chart__x-axis">
      <MonoLabel v-for="(label, i) in xLabels" :key="i" size="xs" muted>{{ label }}</MonoLabel>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'

interface Props {
  data?: number[]
  labels?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [2.4, 2.1, 1.9, 2.2, 1.8, 1.6, 1.8],
  labels: () => ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
})

const padding = { top: 10, bottom: 5, left: 0, right: 0 }
const width = 300
const height = 100

const chartWidth = width - padding.left - padding.right
const chartHeight = height - padding.top - padding.bottom

const maxValue = computed(() => Math.max(...props.data) * 1.2)
const minValue = 0

const points = computed(() => {
  if (props.data.length === 0) return []
  const stepX = chartWidth / (props.data.length - 1)
  return props.data.map((value, index) => ({
    x: padding.left + index * stepX,
    y: padding.top + chartHeight - ((value - minValue) / (maxValue.value - minValue)) * chartHeight
  }))
})

const linePath = computed(() => {
  const pts = points.value
  if (pts.length === 0) return ''
  const first = pts[0]!
  let d = `M ${first.x} ${first.y}`
  for (let i = 1; i < pts.length; i++) {
    const pt = pts[i]!
    d += ` L ${pt.x} ${pt.y}`
  }
  return d
})

const areaPath = computed(() => {
  const pts = points.value
  if (pts.length === 0) return ''
  const first = pts[0]!
  const last = pts[pts.length - 1]!
  const bottomY = padding.top + chartHeight
  let d = `M ${first.x} ${bottomY}`
  d += ` L ${first.x} ${first.y}`
  for (let i = 1; i < pts.length; i++) {
    const pt = pts[i]!
    d += ` L ${pt.x} ${pt.y}`
  }
  d += ` L ${last.x} ${bottomY} Z`
  return d
})

const xLabels = computed(() => props.labels)
</script>

<style scoped lang="scss">
.mttr-chart {
  &__svg {
    width: 100%;
    height: 80px;
  }

  &__line {
    transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
  }

  &__point {
    transition: all 0.3s ease;
  }

  &__x-axis {
    display: flex;
    justify-content: space-between;
    margin-top: var(--space-2);
    padding: 0 2px;
  }
}
</style>
