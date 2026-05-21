<template>
  <section class="telemetry-strip">
    <div class="telemetry-strip__header">
      <div class="telemetry-strip__title">
        <MonoLabel primary :size="labelSize">
          {{ label }}
        </MonoLabel>
        <div v-if="live" class="telemetry-strip__live">
          <span class="telemetry-strip__pulse" />
          <MonoLabel muted :size="'xs'">Live Telemetry Active</MonoLabel>
        </div>
      </div>
      <div class="telemetry-strip__actions">
        <slot name="actions" />
      </div>
    </div>
    <div class="telemetry-strip__metrics">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import MonoLabel from './MonoLabel.vue'

interface Props {
  label: string
  live?: boolean
  labelSize?: 'xs' | 'sm' | 'md' | 'lg'
}

withDefaults(defineProps<Props>(), {
  live: true,
  labelSize: 'md',
})
</script>

<style scoped lang="scss">
.telemetry-strip {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: var(--space-6);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: var(--space-5);
  }

  &__title {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  &__live {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-1);
  }

  &__pulse {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-success);
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  &__metrics {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: var(--space-4);
  }

  &__actions {
    display: flex;
    gap: var(--space-2);
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
