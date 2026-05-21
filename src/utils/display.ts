/**
 * Display utility functions for mapping enum values to human-readable text and colors.
 * Centralizes label/color mappings to eliminate duplication across view composables.
 */

import type { TestCasePriority, TestCaseStatus, TestCaseType } from '@/types/test'
import type { NotificationType } from '@/types/notification'
import type { ProjectStatus, ProjectPriority } from '@/types/project'
import dayjs from 'dayjs'

// ── Test Case ──

export function getTestCasePriorityColor(priority: TestCasePriority): string {
  const colors: Record<string, string> = {
    CRITICAL: 'red',
    HIGH: 'orange',
    MEDIUM: 'blue',
    LOW: 'default'
  }
  return colors[priority] ?? 'default'
}

export function getTestCasePriorityText(priority: TestCasePriority): string {
  const texts: Record<string, string> = {
    CRITICAL: '紧急',
    HIGH: '高',
    MEDIUM: '中',
    LOW: '低'
  }
  return texts[priority] ?? priority
}

export function getTestCaseStatusColor(status: TestCaseStatus): string {
  const colors: Record<string, string> = {
    DRAFT: 'default',
    READY: 'blue',
    PASSED: 'green',
    FAILED: 'red',
    BLOCKED: 'orange',
    SKIPPED: 'purple'
  }
  return colors[status] ?? 'default'
}

export function getTestCaseStatusText(status: TestCaseStatus): string {
  const texts: Record<string, string> = {
    DRAFT: '草稿',
    READY: '就绪',
    PASSED: '通过',
    FAILED: '失败',
    BLOCKED: '阻塞',
    SKIPPED: '跳过'
  }
  return texts[status] ?? status
}

export function getTestCaseTypeText(type: TestCaseType): string {
  const texts: Record<string, string> = {
    FUNCTIONAL: '功能',
    PERFORMANCE: '性能',
    SECURITY: '安全',
    INTEGRATION: '集成',
    UNIT: '单元'
  }
  return texts[type] ?? type
}

// ── Notification ──

export function getNotificationTypeName(type: NotificationType): string {
  const nameMap: Record<string, string> = {
    SYSTEM: '系统通知',
    TASK: '任务通知',
    DOCUMENT: '文档通知',
    CHANGE: '变更通知',
    TEST: '测试通知',
    COMMENT: '评论通知',
    MENTION: '@提及',
    APPROVAL: '审批通知'
  }
  return nameMap[type] || type
}

export function getNotificationTypeColor(type: NotificationType): string {
  const colorMap: Record<string, string> = {
    SYSTEM: 'blue',
    TASK: 'green',
    DOCUMENT: 'purple',
    CHANGE: 'orange',
    TEST: 'cyan',
    COMMENT: 'magenta',
    MENTION: 'gold',
    APPROVAL: 'geekblue'
  }
  return colorMap[type] || 'default'
}

// ── Project ──

export function getProjectStatusText(status: ProjectStatus | string | number): string {
  const textMap: Record<string | number, string> = {
    0: '规划中',
    1: '进行中',
    2: '已完成',
    3: '已归档',
    4: '已暂停'
  }
  return textMap[status] || '未知'
}

export function getProjectPriorityText(priority: ProjectPriority | number): string {
  const textMap: Record<number, string> = {
    0: '低',
    1: '中',
    2: '高',
    3: '紧急'
  }
  return textMap[priority as number] || '普通'
}

// ── Common ──

export function formatDateTime(date: string, template = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(date).format(template)
}
