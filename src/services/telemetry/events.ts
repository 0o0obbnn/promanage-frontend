export const EventName = {
  TEAM_ACTIVE: 'team_active',
  DOCUMENT_CREATED: 'document_created',
  DOCUMENT_EDITED: 'document_edited',
  TASK_COMPLETED: 'task_completed',
  CHANGE_REQUEST_CREATED: 'change_request_created',
  SEARCH_PERFORMED: 'search_performed',
  SEARCH_CLICKED: 'search_clicked',
  TEST_CASE_REUSED: 'test_case_reused',
  NOTIFICATION_CLICKED: 'notification_clicked',
  PAGE_VIEW: 'page_view'
} as const
export type EventName = (typeof EventName)[keyof typeof EventName]

export interface TelemetryEvent {
  event_name: EventName | string
  properties: Record<string, unknown>
  occurred_at: string  // ISO-8601
}
