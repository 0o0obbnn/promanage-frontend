/**
 * WebSocket message type definitions
 */

/**
 * Base WebSocket message interface
 */
export interface BaseWebSocketMessage {
  type: string
  timestamp?: string
}

/**
 * Notification message content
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
 * Task update message content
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
 * Document update message content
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
 * Change request update message content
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
 * Comment message content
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
 * Mention message content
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
 * Complete WebSocket message with typed content
 */
export interface WebSocketMessage<T = unknown> extends BaseWebSocketMessage {
  content?: T
  title?: string
  relatedId?: number
  relatedType?: string
}

/**
 * Specific message types
 */
export interface NotificationMessage extends WebSocketMessage<NotificationContent> {
  type: 'notification'
}

export interface TaskUpdateMessage extends WebSocketMessage<TaskUpdateContent> {
  type: 'task_update'
}

export interface DocumentUpdateMessage extends WebSocketMessage<DocumentUpdateContent> {
  type: 'document_update'
}

export interface ChangeUpdateMessage extends WebSocketMessage<ChangeUpdateContent> {
  type: 'change_update'
}

export interface CommentMessage extends WebSocketMessage<CommentContent> {
  type: 'comment'
}

export interface MentionMessage extends WebSocketMessage<MentionContent> {
  type: 'mention'
}

export interface HeartbeatMessage extends BaseWebSocketMessage {
  type: 'heartbeat'
}

export interface SystemMessage extends WebSocketMessage<string> {
  type: 'system'
}

export interface ErrorMessage extends WebSocketMessage<string> {
  type: 'error'
}

/**
 * Union type for all message types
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
