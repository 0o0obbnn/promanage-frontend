/**
 * ProManage - 主应用入口
 */
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { setupRouterGuards } from './router/guards'
import pinia from './stores'

// Ant Design Vue
import Ant from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

// 全局样式
import '@/assets/styles/global.scss'

// 国际化
import i18n from './locales'

// 懒加载指令
import { setupLazyLoad } from './directives/lazyLoad'
// 安全输入指令
import { setupSafeInput } from './directives/safeInput'

// 创建应用实例
const app = createApp(App)

// 配置路由守卫
setupRouterGuards(router)

// 挂载插件
app.use(router)
app.use(pinia)
app.use(Ant)
app.use(i18n)

// 注册懒加载指令
setupLazyLoad(app)
// 注册安全输入指令
setupSafeInput(app)

// 注册性能优化插件
import performancePlugin from './plugins/performance'
app.use(performancePlugin)

// 注册监控与错误报告插件
import monitorPlugin from './plugins/monitor'
app.use(monitorPlugin)

// 注册 Service Worker
import { registerServiceWorker } from './utils/serviceWorker'

// 只在生产环境注册 Service Worker
if (import.meta.env.PROD) {
  registerServiceWorker()
}

// 生产环境禁用console
if (import.meta.env.PROD) {
  console.log = () => {}
  console.debug = () => {}
  console.info = () => {}
  // 保留 console.warn 和 console.error 用于错误追踪
}

// 初始化北极星埋点 SDK
import { telemetry } from '@/services/telemetry'
telemetry.init({ endpoint: import.meta.env.VITE_TELEMETRY_ENDPOINT ?? '/api/events/batch' })

// 挂载应用
app.mount('#app')

