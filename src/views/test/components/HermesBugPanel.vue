<template>
  <div class="hermes-bug-panel">
    <div class="hermes-bug-panel__header">
      <div class="hermes-bug-panel__brand">
        <ThunderboltOutlined class="hermes-bug-panel__icon" />
        <span class="hermes-bug-panel__title">Hermes Copilot</span>
      </div>
    </div>
    <div class="hermes-bug-panel__suggestions">
      <div class="hermes-bug-panel__suggestion">
        <MonoLabel size="xs" muted>ANALYSIS</MonoLabel>
        <p class="hermes-bug-panel__text">
          This bug appears to be a <strong>race condition</strong> in the concurrent save handler.
        </p>
      </div>
      <div class="hermes-bug-panel__suggestion">
        <MonoLabel size="xs" muted>SUGGESTED FIX</MonoLabel>
        <p class="hermes-bug-panel__text">
          Add optimistic locking or implement a request queue for document saves.
        </p>
      </div>
      <div class="hermes-bug-panel__suggestion">
        <MonoLabel size="xs" muted>RELATED</MonoLabel>
        <p class="hermes-bug-panel__text">
          Similar to <a>BUG-198</a> and <a>BUG-156</a> in the Document module.
        </p>
      </div>
    </div>
    <div class="hermes-bug-panel__input">
      <MessageOutlined class="hermes-bug-panel__input-icon" />
      <input
        v-model="inputValue"
        type="text"
        placeholder="Ask Hermes..."
        class="hermes-bug-panel__input-field"
        @keyup.enter="handleAsk"
      />
      <SendOutlined
        class="hermes-bug-panel__send-btn"
        :class="{ 'hermes-bug-panel__send-btn--active': inputValue.trim() }"
        @click="handleAsk"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ThunderboltOutlined, MessageOutlined, SendOutlined } from '@ant-design/icons-vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'

const inputValue = ref('')

const handleAsk = () => {
  if (!inputValue.value.trim()) return
  inputValue.value = ''
}
</script>

<style scoped lang="scss">
.hermes-bug-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__header {
    display: flex;
    align-items: center;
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

  &__suggestions {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  &__suggestion {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: var(--space-3);
    background: var(--surface-container);
    border-radius: var(--radius-md);
    border: 1px solid var(--outline-variant);
  }

  &__text {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    line-height: 1.5;
    margin: 0;

    strong {
      color: var(--text-primary);
      font-weight: var(--font-weight-semibold);
    }

    a {
      color: var(--primary);
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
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
  }

  &__input-icon {
    color: var(--text-muted);
    font-size: 14px;
  }

  &__input-field {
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
