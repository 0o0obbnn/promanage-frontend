/**
 * 监控与错误报告插件
 * 封装 Sentry 等监控工具的初始化逻辑
 */
import type { App } from 'vue'

interface MonitorOptions {
  dsn?: string;
  environment?: string;
  release?: string;
}

export const monitorPlugin = {
  install(app: App, options: MonitorOptions = {}) {
    const dsn = options.dsn || import.meta.env.VITE_SENTRY_DSN
    const environment = options.environment || import.meta.env.MODE
    
    if (dsn) {
      console.log(`[Monitor] 正在初始化监控系统 (Env: ${environment})`)
      // 这里是 Sentry 初始化逻辑的占位符
      // import * as Sentry from "@sentry/vue";
      // Sentry.init({
      //   app,
      //   dsn,
      //   environment,
      //   integrations: [ ... ],
      //   tracesSampleRate: 1.0,
      // });
    } else {
      console.warn('[Monitor] 未配置 VITE_SENTRY_DSN，监控系统未启动')
    }

    // 注册全局错误处理
    app.config.errorHandler = (err, instance, info) => {
      console.error('[Global Error Handler]', err)
      console.error('[Error Info]', info)
      
      // 在这里可以进行额外的上报逻辑
      // Sentry.captureException(err);
      
      // 如果是 API 错误，通常已经在 request.ts 中处理过 UI 提示
      // 这里可以处理一些未被捕获的组件生命周期错误或渲染错误
    }

    // 暴露到全局属性中，方便在组件内调用（例如自定义上报）
    app.config.globalProperties.$monitor = {
      log: (message: string, level: 'info' | 'warn' | 'error' = 'info') => {
        console.log(`[Monitor ${level}] ${message}`)
      }
    }
  }
}

export default monitorPlugin
