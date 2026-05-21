<template>
  <a-dropdown :trigger="['click']" placement="bottomRight">
    <button class="action-btn" :title="localeStore.locale === 'zh-CN' ? '切换语言' : 'Switch Language'">
      <GlobalOutlined class="lang-icon" />
      <span class="lang-text">{{ localeStore.locale === 'zh-CN' ? 'ZH' : 'EN' }}</span>
    </button>
    <template #overlay>
      <a-menu class="lang-menu" :selected-keys="[localeStore.locale]" @click="handleMenuClick">
        <a-menu-item key="zh-CN">
          <div class="lang-item-content">
            <span class="lang-item-label">中文 (简体)</span>
            <span class="lang-item-code">ZH-CN</span>
          </div>
        </a-menu-item>
        <a-menu-item key="en-US">
          <div class="lang-item-content">
            <span class="lang-item-label">English</span>
            <span class="lang-item-code">EN-US</span>
          </div>
        </a-menu-item>
      </a-menu>
    </template>
  </a-dropdown>
</template>

<script setup lang="ts">
import { GlobalOutlined } from '@ant-design/icons-vue'
import { useLocaleStore, type LocaleType } from '@/stores/modules/locale'

const localeStore = useLocaleStore()

const handleMenuClick = ({ key }: { key: string }) => {
  localeStore.setLocale(key as LocaleType)
}
</script>

<style lang="scss" scoped>
.action-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: 1px solid var(--outline-variant);
  border-radius: 6px;
  height: 32px;
  padding: 0 10px;
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  .lang-icon {
    font-size: 14px;
    color: var(--text-muted);
    transition: color 0.2s ease;
  }

  &:hover {
    color: var(--text-primary);
    border-color: var(--electric-blue);
    background: var(--surface-container-low);

    .lang-icon {
      color: var(--electric-blue);
    }
  }
}

.lang-menu {
  background: var(--surface) !important;
  border: 1px solid var(--outline-variant) !important;
  box-shadow: var(--shadow-md) !important;
  padding: 4px !important;
  border-radius: 8px !important;

  .lang-item-content {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    width: 100%;
  }

  :deep(.ant-dropdown-menu-item) {
    padding: 8px 12px !important;
    border-radius: 6px !important;
    color: var(--text-secondary) !important;
    font-size: 13px !important;
    transition: all 0.15s ease !important;

    .lang-item-code {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 500;
      color: var(--text-muted);
    }
  }

  :deep(.ant-dropdown-menu-item-active),
  :deep(.ant-dropdown-menu-item:hover) {
    background: var(--surface-container-low) !important;
    color: var(--text-primary) !important;

    .lang-item-code {
      color: var(--electric-blue);
    }
  }

  :deep(.ant-dropdown-menu-item-selected) {
    background: var(--accent-primary-dim) !important;
    color: var(--electric-blue) !important;

    .lang-item-code {
      color: var(--electric-blue) !important;
    }
  }
}
</style>
