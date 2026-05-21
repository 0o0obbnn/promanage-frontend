<template>
  <span
    class="metric-value"
    :class="{
      [`metric-value--${size}`]: size,
      'metric-value--primary': primary,
      'metric-value--success': success,
      'metric-value--warning': warning,
      'metric-value--danger': danger,
      'metric-value--secondary': secondary,
    }"
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
interface Props {
  size?: 'sm' | 'md' | 'lg' | 'xl'
  primary?: boolean
  success?: boolean
  warning?: boolean
  danger?: boolean
  secondary?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 'lg',
})
</script>

<style scoped lang="scss">
.metric-value {
  font-family: var(--font-headline);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.01em;
  display: inline-block;
  color: var(--text-primary);

  &--sm {
    font-size: 24px;
  }

  &--md {
    font-size: 28px;
  }

  &--lg {
    font-size: 36px;
  }

  &--xl {
    font-size: 48px;
  }

  &--primary {
    color: var(--primary);
  }

  &--success {
    color: var(--accent-success);
  }

  &--warning {
    color: var(--accent-warning);
  }

  &--danger {
    color: var(--accent-error);
  }

  &--secondary {
    color: var(--secondary);
  }
}
</style>
