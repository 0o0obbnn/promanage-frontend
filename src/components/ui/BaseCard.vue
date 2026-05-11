<script setup lang="ts">
interface Props {
  hover?: boolean
  glow?: 'none' | 'primary' | 'success'
  padding?: 'none' | 'sm' | 'base' | 'lg'
}

withDefaults(defineProps<Props>(), {
  hover: true,
  glow: 'none',
  padding: 'base'
})

const paddingMap = {
  none: '0',
  sm: 'var(--space-3)',
  base: 'var(--space-5)',
  lg: 'var(--space-6)'
}
</script>

<template>
  <div
    class="base-card"
    :class="{
      'base-card--hover': hover,
      [`base-card--glow-${glow}`]: glow !== 'none'
    }"
    :style="{ padding: paddingMap[padding] }"
  >
    <slot />
  </div>
</template>

<style scoped>
.base-card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-base);
  transition: all var(--duration-fast) var(--ease-out);
}

.base-card--hover:hover {
  border-color: var(--border-default);
  transform: translateY(-1px);
}

.base-card--glow-primary {
  box-shadow: var(--shadow-sm);
}

.base-card--glow-primary:hover {
  box-shadow: var(--shadow-glow-primary);
  border-color: rgba(34, 211, 238, 0.2);
}

.base-card--glow-success:hover {
  box-shadow: var(--shadow-glow-success);
  border-color: rgba(52, 211, 153, 0.2);
}
</style>
