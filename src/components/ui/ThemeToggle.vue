<script setup lang="ts">
import { useThemeStore } from '@/stores/modules/theme'

const themeStore = useThemeStore()
</script>

<template>
  <button
    class="theme-toggle"
    :title="themeStore.isDark ? '切换浅色模式' : '切换深色模式'"
    @click="themeStore.toggleTheme"
  >
    <span v-if="themeStore.isDark" class="icon">☀</span>
    <span v-else class="icon">☾</span>
  </button>
</template>

<style scoped>
.theme-toggle {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-base);
  border: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
  color: var(--text-tertiary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all var(--duration-fast) var(--ease-out);
}

.theme-toggle:hover {
  background: var(--bg-tertiary);
  color: var(--text-primary);
  border-color: var(--border-default);
}
</style>
