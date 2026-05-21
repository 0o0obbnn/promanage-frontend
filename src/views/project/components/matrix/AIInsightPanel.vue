<template>
  <BentoCell :col-span="4" class="ai-insight-panel">
    <div class="ai-insight-panel__inner">
      <!-- Header -->
      <div class="ai-insight-panel__header">
        <div class="ai-insight-panel__title-group">
          <div class="ai-insight-panel__icon-wrap">
            <ApiOutlined class="ai-insight-panel__icon" />
          </div>
          <h3 class="ai-insight-panel__title">HERMES_COPILOT</h3>
        </div>
        <span class="ai-insight-panel__pulse" />
      </div>

      <!-- Insights List -->
      <div class="ai-insight-panel__list">
        <div
          v-for="insight in insights"
          :key="insight.id"
          class="ai-insight-panel__item"
          :class="`ai-insight-panel__item--${insight.type}`"
        >
          <p class="ai-insight-panel__item-text">{{ insight.message }}</p>
          <a class="ai-insight-panel__item-action" @click.prevent="handleAction(insight)">
            ▸ {{ insight.actionText }}
          </a>
        </div>
      </div>
    </div>
  </BentoCell>
</template>

<script setup lang="ts">
import { ApiOutlined } from '@ant-design/icons-vue'
import BentoCell from '@/components/bento/BentoCell.vue'
import type { AIInsight } from './utils'

interface Props {
  insights: AIInsight[]
}

defineProps<Props>()

const emit = defineEmits<{
  action: [insight: AIInsight]
}>()

function handleAction(insight: AIInsight) {
  emit('action', insight)
}
</script>

<style scoped lang="scss">
.ai-insight-panel {
  border-color: rgba(137, 206, 255, 0.3);

  &__inner {
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  &__title-group {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__icon-wrap {
    width: 40px;
    height: 40px;
    background: rgba(137, 206, 255, 0.1);
    border: 1px solid rgba(137, 206, 255, 0.2);
    border-radius: var(--radius-lg);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__icon {
    font-size: 22px;
    color: var(--primary);
  }

  &__title {
    font-family: var(--font-headline);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--primary);
    margin: 0;
    letter-spacing: -0.02em;
    text-transform: uppercase;
  }

  &__pulse {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--primary);
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__item {
    padding: var(--space-3);
    background: var(--surface-container-high);
    border-radius: var(--radius-sm);
    border-left: 2px solid var(--outline);

    &--primary {
      border-left-color: var(--primary);
    }

    &--danger {
      border-left-color: var(--accent-error);
    }

    &--success {
      border-left-color: var(--accent-success);
    }
  }

  &__item-text {
    font-size: 13px;
    color: var(--text-primary);
    line-height: 1.5;
    margin: 0;
  }

  &__item-action {
    display: inline-block;
    margin-top: var(--space-2);
    font-family: var(--font-mono-label);
    font-size: 10px;
    color: var(--primary);
    cursor: pointer;
    letter-spacing: 0.04em;

    &:hover {
      text-decoration: underline;
    }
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
