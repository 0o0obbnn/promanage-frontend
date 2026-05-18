<template>
  <header class="qa-header">
    <div class="qa-header__left">
      <div class="brand">
        <span class="brand__name">PROMANAGE</span>
        <span class="brand__divider" />
        <span class="brand__subtitle">QA DECK</span>
      </div>
      <nav class="role-nav">
        <button
          v-for="role in roles"
          :key="role.value"
          class="role-nav__btn"
          :class="{ 'role-nav__btn--active': activeRole === role.value }"
          @click="$emit('switch-role', role.value)"
        >
          {{ role.label }}
        </button>
      </nav>
    </div>
    <div class="qa-header__right">
      <div class="search-box">
        <SearchOutlined class="search-box__icon" />
        <input
          type="text"
          placeholder="Global Search..."
          class="search-box__input"
          :value="searchQuery"
          @input="$emit('update:search-query', ($event.target as HTMLInputElement).value)"
          @keyup.enter="$emit('search')"
        />
      </div>
      <button class="icon-btn">
        <BellOutlined />
      </button>
      <div class="avatar">
        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Yibin" alt="User" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { SearchOutlined, BellOutlined } from '@ant-design/icons-vue'

interface Role {
  label: string
  value: string
}

interface Props {
  activeRole: string
  searchQuery: string
}

withDefaults(defineProps<Props>(), {
  activeRole: 'qa'
})

defineEmits<{
  'switch-role': [role: string]
  'update:search-query': [value: string]
  'search': []
}>()

const roles: Role[] = [
  { label: 'PM', value: 'pm' },
  { label: 'DEV', value: 'dev' },
  { label: 'QA', value: 'qa' }
]
</script>

<style scoped lang="scss">
.qa-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-5);
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);
  gap: var(--space-4);

  &__left {
    display: flex;
    align-items: center;
    gap: var(--space-6);
  }

  &__right {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono-label);
  font-size: 11px;
  letter-spacing: 0.08em;

  &__name {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }

  &__divider {
    width: 1px;
    height: 12px;
    background: var(--outline-variant);
  }

  &__subtitle {
    color: var(--text-muted);
  }
}

.role-nav {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  background: var(--surface-container);
  border-radius: var(--radius-sm);
  padding: 2px;

  &__btn {
    padding: 4px 14px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.06em;
    border-radius: var(--radius-xs);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      color: var(--text-secondary);
    }

    &--active {
      background: var(--surface);
      color: var(--primary);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
  }
}

.search-box {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  padding: 6px 12px;
  min-width: 220px;
  transition: border-color 0.2s ease;

  &:focus-within {
    border-color: var(--primary);
  }

  &__icon {
    color: var(--text-muted);
    font-size: 14px;
  }

  &__input {
    border: none;
    background: transparent;
    color: var(--text-primary);
    font-size: var(--font-size-sm);
    outline: none;
    width: 100%;

    &::placeholder {
      color: var(--text-muted);
    }
  }
}

.icon-btn {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--outline-variant);
  background: var(--surface-container);
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--outline-variant);
    color: var(--text-primary);
  }
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-full);
  overflow: hidden;
  border: 2px solid var(--outline-variant);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
