/**
 * 主题管理 Store
 * 支持 dark / light / system 三种模式
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

type ThemeMode = 'dark' | 'light' | 'system'

const THEME_STORAGE_KEY = 'promanage-theme'

function getSystemPreference(): 'dark' | 'light' {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<ThemeMode>('system')

  const isDark = computed(() => {
    if (theme.value === 'system') {
      return getSystemPreference() === 'dark'
    }
    return theme.value === 'dark'
  })

  const isLight = computed(() => !isDark.value)

  function setTheme(newTheme: ThemeMode) {
    theme.value = newTheme
    localStorage.setItem(THEME_STORAGE_KEY, newTheme)
    document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')
  }

  function toggleTheme() {
    setTheme(isDark.value ? 'light' : 'dark')
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as ThemeMode | null
    if (saved && ['dark', 'light', 'system'].includes(saved)) {
      theme.value = saved
    }
    document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light')

    // 监听系统主题变化
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    mediaQuery.addEventListener('change', () => {
      if (theme.value === 'system') {
        document.documentElement.setAttribute('data-theme', getSystemPreference())
      }
    })
  }

  return {
    theme,
    isDark,
    isLight,
    setTheme,
    toggleTheme,
    initTheme
  }
})
