<template>
  <header class="kb-header">
    <div class="kb-header__left">
      <span class="kb-header__brand">PROMANAGE // KB</span>
      <nav class="kb-header__nav">
        <a
          v-for="item in navItems"
          :key="item.key"
          :class="['kb-header__nav-item', { active: activeNav === item.key }]"
          @click="activeNav = item.key"
        >
          {{ item.label }}
        </a>
      </nav>
    </div>
    <div class="kb-header__right">
      <span class="kb-header__icon-btn">
        <BellOutlined />
      </span>
      <span class="kb-header__icon-btn">
        <SettingOutlined />
      </span>
      <div class="kb-header__avatar">
        <img
          src="https://api.dicebear.com/7.x/avataaars/svg?seed=admin"
          alt="avatar"
        />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { BellOutlined, SettingOutlined } from '@ant-design/icons-vue'

const activeNav = ref('activity')

const navItems = [
  { key: 'repository', label: 'Repository' },
  { key: 'activity', label: 'Activity' },
  { key: 'intelligence', label: 'Intelligence' }
]
</script>

<style scoped lang="scss">
.kb-header {
  position: fixed;
  top: 0;
  z-index: 50;
  width: 100%;
  height: 64px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  border-bottom: 1px solid var(--outline-variant);
  background: var(--surface-container-high);

  &__left {
    display: flex;
    align-items: center;
    gap: 32px;
  }

  &__brand {
    font-family: var(--font-headline);
    font-size: 22px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--primary);
  }

  &__nav {
    display: none;

    @media (min-width: 768px) {
      display: flex;
      gap: 24px;
    }
  }

  &__nav-item {
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--text-tertiary);
    padding-bottom: 8px;
    border-bottom: 2px solid transparent;
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: var(--text-primary);
    }

    &.active {
      color: var(--primary);
      border-bottom-color: var(--primary);
    }
  }

  &__right {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__icon-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: var(--radius-lg);
    color: var(--text-tertiary);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--surface-variant);
      color: var(--text-primary);
    }
  }

  &__avatar {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-full);
    overflow: hidden;
    border: 1px solid var(--outline-variant);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}
</style>
