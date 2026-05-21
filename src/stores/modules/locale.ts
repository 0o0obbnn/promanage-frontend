import { defineStore } from 'pinia'
import { ref } from 'vue'

export type LocaleType = 'zh-CN' | 'en-US'
const LOCALE_STORAGE_KEY = 'promanage-locale'

export const useLocaleStore = defineStore('locale', () => {
  const locale = ref<LocaleType>('zh-CN')

  function setLocale(newLocale: LocaleType) {
    locale.value = newLocale
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale)
  }

  function initLocale() {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY) as LocaleType | null
    if (saved && ['zh-CN', 'en-US'].includes(saved)) {
      locale.value = saved
    } else {
      // system language fallback
      const navLang = navigator.language
      locale.value = navLang.startsWith('zh') ? 'zh-CN' : 'en-US'
    }
  }

  return {
    locale,
    setLocale,
    initLocale
  }
})
