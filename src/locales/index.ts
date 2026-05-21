import { createI18n } from 'vue-i18n'
import zhCN from './zh-CN'
import enUS from './en-US'

const i18n = createI18n({
  legacy: false, // Required for Vue 3 Composition API compatibility
  locale: localStorage.getItem('promanage-locale') || (navigator.language.startsWith('zh') ? 'zh-CN' : 'en-US'),
  fallbackLocale: 'en-US',
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS
  }
})

export default i18n
export type AppI18n = typeof i18n
