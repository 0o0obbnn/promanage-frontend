<template>
  <div class="unit-number-label" :class="[`unit-number-label--${size}`]">
    <span class="unit-number-label__index">{{ formattedIndex }}</span>
    <span v-if="code" class="unit-number-label__code">{{ code }}</span>
    <span v-if="caption" class="unit-number-label__caption">{{ caption }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type UnitSize = 'sm' | 'md' | 'lg'

interface Props {
  index: number | string
  code?: string
  caption?: string
  size?: UnitSize
  pad?: number
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  pad: 2,
})

const formattedIndex = computed(() => {
  if (typeof props.index === 'string') return props.index
  return String(props.index).padStart(props.pad, '0')
})
</script>

<style scoped lang="scss">
.unit-number-label {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-family: var(--font-mono-label);
  line-height: 1.1;

  &__index {
    font-family: var(--font-display);
    color: var(--text-tertiary);
    opacity: 0.3;
    letter-spacing: 0.05em;
  }

  &__code {
    color: var(--primary);
    font-weight: var(--font-weight-bold);
    letter-spacing: 0.04em;
  }

  &__caption {
    color: var(--text-tertiary);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    opacity: 0.6;
  }

  &--sm {
    .unit-number-label__index { font-size: 16px; }
    .unit-number-label__code { font-size: 14px; }
  }

  &--md {
    .unit-number-label__index { font-size: 22px; }
    .unit-number-label__code { font-size: 18px; }
  }

  &--lg {
    .unit-number-label__index { font-size: 36px; }
    .unit-number-label__code { font-size: 24px; }
  }
}
</style>
