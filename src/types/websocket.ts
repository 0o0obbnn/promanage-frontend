/**
 * WebSocket 消息类型定义
 */

/**
 * 消息类型枚举
 */
export const WebSocketMessageType = {
  NOTIFICATION: 'notification',
  TASK_UPDATE: 'task_update',
  DOCUMENT_UPDATE: 'document_update',
  CHANGE_UPDATE: 'change_update',
  COMMENT: 'comment',
  MENTION: 'mention',
  HEARTBEAT: 'heartbeat',
  SYSTEM: 'system',
  ERROR: 'error'
} as const

export type WebSocketMessageType = typeof WebSocketMessageType[keyof typeof WebSocketMessageType]

/**
 * 基础 WebSocket 消息接口
 */
export interface BaseWebSocketMessage {
  type: WebSocketMessageType
  timestamp?: string
}

/**
 * 通知消息内容
 */
export interface NotificationContent {
  id: number
  type: string
  title: string
  content: string
  relatedId?: number
  relatedType?: string
  link?: string
  sender?: {
    id: number
    name: string
    avatar?: string
  }
  createdAt: string
}

/**
 * 任务更新消息内容
 */
export interface TaskUpdateContent {
  taskId: number
  projectId: number
  taskName: string
  updateType: 'status' | 'assign' | 'progress' | 'comment' | 'attachment'
  updatedBy: {
    id: number
    name: string
    avatar?: string
  }
  oldValue?: unknown
  newValue?: unknown
  timestamp: string
}

/**
 * 文档更新消息内容
 */
export interface DocumentUpdateContent {
  documentId: number
  projectId: number
  documentName: string
  updateType: 'created' | 'updated' | 'deleted' | 'comment'
  updatedBy: {
    id: number
    name: string
    avatar?: string
  }
  version?: number
  timestamp: string
}

/**
 * 变更请求更新消息内容
 */
export interface ChangeUpdateContent {
  changeId: number
  projectId: number
  title: string
  updateType: 'created' | 'approved' | 'rejected' | 'comment'
  updatedBy: {
    id: number
    name: string
    avatar?: string
  }
  timestamp: string
}

/**
 * 评论消息内容
 */
export interface CommentContent {
  commentId: number
  entityType: 'task' | 'document' | 'change'
  entityId: number
  content: string
  author: {
    id: number
    name: string
    avatar?: string
  }
  parentCommentId?: number
  timestamp: string
}

/**
 * 提及消息内容
 */
export interface MentionContent {
  mentionId: number
  entityType: 'task' | 'document' | 'change'
  entityId: number
  mentionedBy: {
    id: number
    name: string
    avatar?: string
  }
  context: string
  timestamp: string
}

/**
 * 统一的 WebSocket 消息结构
 */
export interface WebSocketMessage<T = unknown> extends BaseWebSocketMessage {
  data: T
  title?: string // 兼容旧版
}

/**
 * 具体消息类型定义
 */
export type NotificationMessage = WebSocketMessage<NotificationContent>
export type TaskUpdateMessage = WebSocketMessage<TaskUpdateContent>
export type DocumentUpdateMessage = WebSocketMessage<DocumentUpdateContent>
export type ChangeUpdateMessage = WebSocketMessage<ChangeUpdateContent>
export type CommentMessage = WebSocketMessage<CommentContent>
export type MentionMessage = WebSocketMessage<MentionContent>
export type HeartbeatMessage = WebSocketMessage<string>
export type SystemMessage = WebSocketMessage<string>
export type ErrorMessage = WebSocketMessage<string>

/**
 * 联合类型
 */
export type TypedWebSocketMessage =
  | NotificationMessage
  | TaskUpdateMessage
  | DocumentUpdateMessage
  | ChangeUpdateMessage
  | CommentMessage
  | MentionMessage
  | HeartbeatMessage
  | SystemMessage
  | ErrorMessage
