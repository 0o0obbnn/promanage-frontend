<template>
  <div class="hermes-panel">
    <div class="hermes-panel__header">
      <div class="hermes-panel__brand">
        <ThunderboltOutlined class="hermes-panel__icon" />
        <span class="hermes-panel__title">Hermes</span>
      </div>
      <MoreOutlined class="hermes-panel__menu" />
    </div>
    <div class="hermes-panel__insights">
      <div class="hermes-panel__insight-item">
        <MonoLabel size="xs" muted>INSIGHT</MonoLabel>
        <p class="hermes-panel__insight-text">
          We see <strong>4 flaky tests</strong> — failing on slow CI environment, not flaky logic.
        </p>
      </div>
      <div class="hermes-panel__insight-item">
        <MonoLabel size="xs" muted>SUGGESTION</MonoLabel>
        <p class="hermes-panel__insight-text">
          Suggest increasing timeout to 10s.
        </p>
      </div>
    </div>
    <div class="hermes-panel__input">
      <MessageOutlined class="hermes-panel__input-icon" />
      <input
        v-model="inputValue"
        type="text"
        placeholder="Ask Hermes anything..."
        class="hermes-panel__input-field"
        @keyup.enter="handleAsk"
      />
      <SendOutlined
        class="hermes-panel__send-btn"
        :class="{ 'hermes-panel__send-btn--active': inputValue.trim() }"
        @click="handleAsk"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ThunderboltOutlined, MoreOutlined, MessageOutlined, SendOutlined } from '@ant-design/icons-vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'

const inputValue = ref('')

const handleAsk = () => {
  if (!inputValue.value.trim()) return
  // TODO: integrate with AI service
  inputValue.value = ''
}
</script>

<style scoped lang="scss">
.hermes-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__brand {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__icon {
    color: var(--accent-warning);
    font-size: 16px;
  }

  &__title {
    font-family: var(--font-headline);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }

  &__menu {
    color: var(--text-muted);
    cursor: pointer;
    font-size: 14px;
  }

  &__insights {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__insight-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__insight-text {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    line-height: 1.5;
    margin: 0;

    strong {
      color: var(--text-primary);
      font-weight: var(--font-weight-semibold);
    }
  }

  &__input {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-md);
    padding: 8px 12px;
    margin-top: auto;

    &-icon {
      color: var(--text-muted);
      font-size: 14px;
    }

    &-field {
      flex: 1;
      border: none;
      background: transparent;
      color: var(--text-primary);
      font-size: var(--font-size-sm);
      outline: none;

      &::placeholder {
        color: var(--text-muted);
      }
    }
  }

  &__send-btn {
    color: var(--text-muted);
    font-size: 14px;
    cursor: pointer;
    transition: color 0.2s ease;

    &--active {
      color: var(--primary);
    }

    &:hover {
      color: var(--primary);
    }
  }
}
</style>
