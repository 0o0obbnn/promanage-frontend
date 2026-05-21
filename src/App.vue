<script setup lang="ts">
import { onMounted, watch, computed } from 'vue'
import { ConfigProvider, theme as antTheme } from 'ant-design-vue'
import { useUserStore } from '@/stores/modules/user'
import { useThemeStore } from '@/stores/modules/theme'
import { useLocaleStore } from '@/stores/modules/locale'
import { useI18n } from 'vue-i18n'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import enUS from 'ant-design-vue/es/locale/en_US'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'
import 'dayjs/locale/en'

const userStore = useUserStore()
const themeStore = useThemeStore()
const localeStore = useLocaleStore()
const { locale: i18nLocale } = useI18n()

const antAlgorithm = computed(() => {
  return themeStore.isDark ? [antTheme.darkAlgorithm] : [antTheme.defaultAlgorithm]
})

const antToken = computed(() => ({
  colorPrimary: themeStore.isDark ? '#22d3ee' : '#0891b2',
  colorSuccess: themeStore.isDark ? '#34d399' : '#059669',
  colorWarning: themeStore.isDark ? '#fbbf24' : '#d97706',
  colorError: themeStore.isDark ? '#f87171' : '#dc2626',
  colorInfo: themeStore.isDark ? '#818cf8' : '#4f46e5',
  borderRadius: 8,
  fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
  fontSize: 14,
}))

const antLocale = computed(() => {
  if (localeStore.locale === 'en-US') {
    dayjs.locale('en')
    return enUS
  } else {
    dayjs.locale('zh-cn')
    return zhCN
  }
})

// Sync Pinia locale state with vue-i18n
watch(
  () => localeStore.locale,
  (newLocale) => {
    i18nLocale.value = newLocale
  },
  { immediate: true }
)

// 应用主题 class 到 body
watch(
  () => themeStore.theme,
  (newTheme) => {
    document.documentElement.setAttribute('data-theme', newTheme)
  },
  { immediate: true }
)

// 应用初始化
onMounted(() => {
  userStore.restoreFromLocalStorage()
  themeStore.initTheme()
  localeStore.initLocale()
})
</script>

<template>
  <ConfigProvider :theme="{ algorithm: antAlgorithm, token: antToken }" :locale="antLocale">
    <router-view v-slot="{ Component }">
      <transition name="page-slide" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </ConfigProvider>
</template>

<style scoped>
/* App 级别样式 */
</style>
