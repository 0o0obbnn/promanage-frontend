/**
 * Agent / Hermes Copilot domain types
 */

export interface AgentContext {
  routePath: string
  routeName: string
  selectedEntityId?: string | number
  selectedEntityType?: 'project' | 'task' | 'bug' | 'user' | 'document'
  hoveredText?: string
  id?: string
  title?: string
  type?: 'PM' | 'DEV' | 'QA'
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  uiComponent?: string
  uiProps?: Record<string, unknown>
  timestamp: number
}

export interface DraftTask {
  id: string
  title: string
  assignee: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
}

export interface WhatIfScenario {
  originalDate: string
  predictedDate: string
  criticalPathChange: string
  riskLevel: 'Red' | 'Yellow' | 'Green'
}

export interface CotNode {
  id: string
  stepNumber: number
  type: 'event' | 'retrieval' | 'tool_call' | 'approval' | 'error' | 'success'
  nodeType?: 'event' | 'retrieval' | 'tool_call' | 'approval' | 'error' | 'success'
  label: string
  details?: string
  status: 'pending' | 'running' | 'success' | 'failed'
}

export interface SubAgent {
  id: string
  name: string
  role: 'QA' | 'Ops' | 'Dev'
  status: 'working' | 'idle'
  currentAction: string
  progress: number
}

export interface HermesSkill {
  id: string
  name: string
  description: string
  status: 'active' | 'inactive'
  lastRun?: string
  triggerType: 'Event' | 'Manual' | 'Cron'
}
