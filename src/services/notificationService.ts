/**
 * Notification Service
 * Provides abstraction for user notifications, decoupling stores from UI components
 */

export const NotificationType = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
} as const

export type NotificationType = typeof NotificationType[keyof typeof NotificationType]

export interface NotificationOptions {
  content: string
  duration?: number
}

export interface INotificationService {
  success(content: string, duration?: number): void
  error(content: string, duration?: number): void
  warning(content: string, duration?: number): void
  info(content: string, duration?: number): void
}

/**
 * Default implementation using Ant Design Vue message component
 */
class AntDesignNotificationService implements INotificationService {
  private messageModule: any = null

  constructor() {
    // Lazy import to avoid circular dependencies
    this.initializeMessageModule()
  }

  private async initializeMessageModule() {
    try {
      const { message } = await import('ant-design-vue')
      this.messageModule = message
    } catch (error) {
      console.warn('Failed to load ant-design-vue message module:', error)
    }
  }

  private showMessage(type: NotificationType, content: string, duration: number = 3): void {
    if (this.messageModule) {
      this.messageModule[type](content, duration)
    } else {
      // Fallback to console if message module not loaded
      console.log(`[${type.toUpperCase()}] ${content}`)
    }
  }

  success(content: string, duration?: number): void {
    this.showMessage(NotificationType.SUCCESS, content, duration)
  }

  error(content: string, duration?: number): void {
    this.showMessage(NotificationType.ERROR, content, duration)
  }

  warning(content: string, duration?: number): void {
    this.showMessage(NotificationType.WARNING, content, duration)
  }

  info(content: string, duration?: number): void {
    this.showMessage(NotificationType.INFO, content, duration)
  }
}

/**
 * Silent implementation for testing or headless environments
 */
class SilentNotificationService implements INotificationService {
  success(content: string, duration?: number): void {
    console.log(`[SUCCESS] ${content}`)
  }

  error(content: string, duration?: number): void {
    console.error(`[ERROR] ${content}`)
  }

  warning(content: string, duration?: number): void {
    console.warn(`[WARNING] ${content}`)
  }

  info(content: string, duration?: number): void {
    console.log(`[INFO] ${content}`)
  }
}

/**
 * Global notification service instance
 */
let notificationService: INotificationService = new AntDesignNotificationService()

/**
 * Set the notification service implementation
 * Useful for testing or custom implementations
 */
export function setNotificationService(service: INotificationService): void {
  notificationService = service
}

/**
 * Get the current notification service
 */
export function getNotificationService(): INotificationService {
  return notificationService
}

/**
 * Convenience functions for showing notifications
 */
export const notification = {
  success: (content: string, duration?: number) => notificationService.success(content, duration),
  error: (content: string, duration?: number) => notificationService.error(content, duration),
  warning: (content: string, duration?: number) => notificationService.warning(content, duration),
  info: (content: string, duration?: number) => notificationService.info(content, duration)
}

/**
 * Enable silent mode (useful for testing)
 */
export function enableSilentMode(): void {
  setNotificationService(new SilentNotificationService())
}

/**
 * Reset to default Ant Design Vue implementation
 */
export function resetToDefault(): void {
  setNotificationService(new AntDesignNotificationService())
}
