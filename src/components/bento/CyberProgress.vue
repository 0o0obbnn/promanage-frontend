<template>
  <div :class="['cyber-progress', `cyber-progress--${tone}`]" :style="containerStyle">
    <div v-if="showHeader" class="cyber-progress__header">
      <span class="cyber-progress__label">{{ label }}</span>
      <span class="cyber-progress__value">{{ formattedValue }}</span>
    </div>
    <div class="cyber-progress__track" :style="trackStyle">
      <div class="cyber-progress__fill" :style="fillStyle" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type CyberTone = 'primary' | 'secondary' | 'warning' | 'danger'

interface Props {
  value: number
  max?: number
  label?: string
  showHeader?: boolean
  height?: number
  tone?: CyberTone
  formatter?: (value: number, max: number) => string
}

const props = withDefaults(defineProps<Props>(), {
  max: 100,
  label: 'PROGRESS',
  showHeader: true,
  height: 2,
  tone: 'primary',
})

const clamped = computed(() => {
  const ratio = props.max > 0 ? (props.value / props.max) * 100 : 0
  return Math.min(100, Math.max(0, ratio))
})

const formattedValue = computed(() => {
  if (props.formatter) return props.formatter(props.value, props.max)
  return `${Math.round(clamped.value)}%`
})

const containerStyle = computed(() => ({
  width: '100%',
}))

const trackStyle = computed(() => ({
  height: `${props.height}px`,
}))

const fillStyle = computed(() => ({
  width: `${clamped.value}%`,
}))
</script>

<style scoped lang="scss">
.cyber-progress {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  &__label {
    color: var(--text-tertiary);
  }

  &__value {
    color: var(--text-primary);
  }

  &__track {
    position: relative;
    width: 100%;
    background: var(--color-cyber-track);
    overflow: hidden;
    border-radius: var(--radius-full);
  }

  &__fill {
    height: 100%;
    background: linear-gradient(90deg, transparent 0%, var(--accent-primary) 100%);
    box-shadow: var(--shadow-cyber-progress);
    transition: width var(--duration-slow) var(--ease-out);
    border-radius: inherit;
  }

  &--secondary &__fill {
    background: linear-gradient(90deg, transparent 0%, var(--accent-secondary) 100%);
    box-shadow: var(--shadow-glow-secondary);
  }

  &--warning &__fill {
    background: linear-gradient(90deg, transparent 0%, var(--accent-warning) 100%);
    box-shadow: 0 0 8px rgba(245, 158, 11, 0.55);
  }

  &--danger &__fill {
    background: linear-gradient(90deg, transparent 0%, var(--accent-error) 100%);
    box-shadow: 0 0 8px rgba(236, 72, 153, 0.55);
  }
}
</style>
