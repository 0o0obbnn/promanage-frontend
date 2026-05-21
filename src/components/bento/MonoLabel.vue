<template>
  <span
    class="mono-label"
    :class="{
      [`mono-label--${size}`]: size,
      'mono-label--uppercase': uppercase,
      'mono-label--muted': muted,
      'mono-label--primary': primary,
      'mono-label--success': success,
      'mono-label--warning': warning,
      'mono-label--danger': danger,
    }"
  >
    <slot />
  </span>
</template>

<script setup lang="ts">
interface Props {
  size?: 'xs' | 'sm' | 'md' | 'lg'
  uppercase?: boolean
  muted?: boolean
  primary?: boolean
  success?: boolean
  warning?: boolean
  danger?: boolean
}

withDefaults(defineProps<Props>(), {
  size: 'md',
  uppercase: true,
})
</script>

<style scoped lang="scss">
.mono-label {
  font-family: var(--font-mono-label);
  font-weight: 500;
  line-height: 1;
  display: inline-block;

  &--xs {
    font-size: 9px;
    letter-spacing: 0.12em;
  }

  &--sm {
    font-size: 10px;
    letter-spacing: 0.12em;
  }

  &--md {
    font-size: 11px;
    letter-spacing: 0.12em;
  }

  &--lg {
    font-size: 12px;
    letter-spacing: 0.1em;
  }

  &--uppercase {
    text-transform: uppercase;
  }

  &--muted {
    color: var(--text-muted);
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
}
</style>
