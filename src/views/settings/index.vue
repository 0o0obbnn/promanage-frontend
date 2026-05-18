<template>
  <div class="settings-page">
    <h1 class="page-title">系统设置</h1>

    <a-row :gutter="[24, 24]">
      <a-col :xs="24" :lg="16">
        <BaseCard padding="lg" class="settings-section">
          <h3>外观</h3>
          <div class="setting-item">
            <div class="setting-label">
              <span>主题模式</span>
              <span class="setting-desc">选择您偏好的界面主题</span>
            </div>
            <a-segmented
              v-model:value="themeMode"
              :options="[
                { label: '跟随系统', value: 'system' },
                { label: '深色', value: 'dark' },
                { label: '浅色', value: 'light' }
              ]"
              @change="onThemeChange"
            />
          </div>
        </BaseCard>

        <BaseCard padding="lg" class="settings-section">
          <h3>通知</h3>
          <div class="setting-item">
            <div class="setting-label">
              <span>桌面通知</span>
              <span class="setting-desc">接收重要事件的浏览器通知</span>
            </div>
            <a-switch v-model:checked="settings.desktopNotifications" />
          </div>
          <div class="setting-item">
            <div class="setting-label">
              <span>邮件通知</span>
              <span class="setting-desc">接收每日摘要和关键更新邮件</span>
            </div>
            <a-switch v-model:checked="settings.emailNotifications" />
          </div>
        </BaseCard>

        <BaseCard padding="lg" class="settings-section">
          <h3>快捷键</h3>
          <div class="shortcuts-list">
            <div v-for="shortcut in shortcuts" :key="shortcut.key" class="shortcut-item">
              <span>{{ shortcut.name }}</span>
              <kbd>{{ shortcut.key }}</kbd>
            </div>
          </div>
        </BaseCard>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import { useThemeStore } from '@/stores/modules/theme'

const themeStore = useThemeStore()
const themeMode = ref(themeStore.theme)

const settings = reactive({
  desktopNotifications: true,
  emailNotifications: false
})

const shortcuts = [
  { name: '打开命令面板', key: '⌘ K' },
  { name: '工作台', key: 'G D' },
  { name: '项目管理', key: 'G P' },
  { name: '任务管理', key: 'G T' },
  { name: '通知中心', key: 'G N' },
  { name: '个人资料', key: 'G U' },
  { name: '系统设置', key: 'G S' }
]

function onThemeChange(value: string) {
  themeStore.setTheme(value as 'dark' | 'light' | 'system')
}
</script>

<style scoped>
.settings-page {
  max-width: 900px;
  margin: 0 auto;
}

.page-title {
  font-size: var(--font-size-3xl);
  margin-bottom: var(--space-8);
  font-family: var(--font-display);
  color: var(--text-primary);
  letter-spacing: -0.02em;
}

.settings-section {
  margin-bottom: var(--space-6);
}

.settings-section h3 {
  font-size: var(--font-size-lg);
  margin-bottom: var(--space-5);
  color: var(--text-primary);
  font-family: var(--font-display);
  font-weight: var(--font-weight-semibold);
  letter-spacing: -0.01em;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) 0;
  border-bottom: 1px solid var(--outline-variant);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

.setting-label span:first-child {
  color: var(--text-primary);
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-base);
}

.setting-desc {
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
  line-height: var(--line-height-base);
}

.shortcuts-list {
  display: flex;
  flex-direction: column;
}

.shortcut-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  color: var(--text-secondary);
  font-size: var(--font-size-base);
  transition: background var(--duration-fast) var(--ease-out);
}

.shortcut-item:hover {
  background: var(--surface-container);
}

.shortcut-item kbd {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  background: var(--surface-container);
  color: var(--text-secondary);
  border: 1px solid var(--outline-variant);
  min-width: 52px;
  text-align: center;
  letter-spacing: 0.05em;
}

:deep(.ant-segmented) {
  background: var(--surface-container);
  border-radius: var(--radius-base);
  padding: 2px;
}

:deep(.ant-segmented-item) {
  color: var(--text-tertiary);
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  padding: 4px 16px;
}

:deep(.ant-segmented-item-selected) {
  background: var(--surface);
  color: var(--text-primary);
  box-shadow: var(--shadow-xs);
}

:deep(.ant-switch-checked) {
  background: var(--accent-primary);
}
</style>
