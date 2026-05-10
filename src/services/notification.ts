import { message, notification, Modal } from 'ant-design-vue'

/**
 * 统一通知服务
 * <p>
 * 解耦业务逻辑与UI框架的通知组件，便于未来更换UI框架或进行单元测试。
 * </p>
 */

/**
 * 显示成功消息
 */
export const showSuccess = (msg: string) => {
  message.success(msg)
}

/**
 * 显示错误消息
 */
export const showError = (msg: string) => {
  message.error(msg)
}

/**
 * 显示警告消息
 */
export const showWarning = (msg: string) => {
  message.warning(msg)
}

/**
 * 显示提示消息
 */
export const showInfo = (msg: string) => {
  message.info(msg)
}

/**
 * 显示加载中消息
 */
export const showLoading = (msg: string) => {
  return message.loading(msg)
}

/**
 * 显示通知提醒
 */
export const notify = (title: string, content: string, type: 'info' | 'success' | 'warning' | 'error' = 'info') => {
  notification[type]({
    message: title,
    description: content
  })
}

/**
 * 显示确认对话框
 */
export const confirm = (title: string, content: string, onOk: () => void, onCancel?: () => void) => {
  Modal.confirm({
    title,
    content,
    onOk,
    onCancel
  })
}
