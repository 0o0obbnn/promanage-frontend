/**
 * 系统管理台 API
 */
import { get, post, put } from '../request'
import type { PageResult } from '@/types/global'

export interface OrganizationMember {
  id: number
  username: string
  realName?: string
  email?: string
  roleCodes: string[]
  status: 'ENABLED' | 'DISABLED'
  lastLoginTime?: string
}

export interface OrganizationMemberQueryParams {
  page: number
  pageSize: number
  keyword?: string
  status?: 'ENABLED' | 'DISABLED'
  roleCode?: string
}

export interface RolePermissionNode {
  code: string
  name: string
  checked?: boolean
  children?: RolePermissionNode[]
}

export interface RoleSummary {
  id: number
  roleCode: string
  roleName: string
  description?: string
}

export interface PolicyItem {
  id: number
  name: string
  scope: string
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  enabled: boolean
  updatedAt: string
}

export interface PolicyForm {
  name: string
  scope: string
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  approverRoleCodes: string[]
  timeoutMinutes?: number
}

export interface AuditLogItem {
  id: number
  actorName: string
  action: string
  resourceType: string
  resourceId: string
  result: 'SUCCESS' | 'FAILED'
  traceId?: string
  createdAt: string
}

export interface AuditLogQueryParams {
  page: number
  pageSize: number
  actorName?: string
  action?: string
  resourceType?: string
  resourceId?: string
  traceId?: string
  startAt?: string
  endAt?: string
}

export interface AuditLogDetail extends AuditLogItem {
  beforeJson?: Record<string, unknown>
  afterJson?: Record<string, unknown>
  requestContext?: Record<string, unknown>
}

export function getOrganizationMembers(orgId: number, params: OrganizationMemberQueryParams) {
  return get<PageResult<OrganizationMember>>(`/api/v1/admin/organizations/${orgId}/members`, { params })
}

export function updateOrganizationMemberStatus(orgId: number, userId: number, status: 'ENABLED' | 'DISABLED') {
  return put<{ success: boolean }>(`/api/v1/admin/organizations/${orgId}/members/${userId}/status`, { status })
}

export function getRoleList() {
  return get<RoleSummary[]>('/api/v1/admin/roles')
}

export function getRolePermissions(roleId: number) {
  return get<RolePermissionNode[]>(`/api/v1/admin/roles/${roleId}/permissions`)
}

export function updateRolePermissions(roleId: number, permissionCodes: string[]) {
  return put<{ success: boolean }>(`/api/v1/admin/roles/${roleId}/permissions`, { permissionCodes })
}

export function getPolicyList() {
  return get<PolicyItem[]>('/api/v1/admin/policies')
}

export function createPolicy(data: PolicyForm) {
  return post<PolicyItem>('/api/v1/admin/policies', data)
}

export function updatePolicy(policyId: number, data: Partial<PolicyForm>) {
  return put<PolicyItem>(`/api/v1/admin/policies/${policyId}`, data)
}

export function updatePolicyStatus(policyId: number, enabled: boolean) {
  return put<{ success: boolean }>(`/api/v1/admin/policies/${policyId}/status`, { enabled })
}

export function getAuditLogs(params: AuditLogQueryParams) {
  return get<PageResult<AuditLogItem>>('/api/v1/admin/audit-logs', { params })
}

export function getAuditLogDetail(logId: number) {
  return get<AuditLogDetail>(`/api/v1/admin/audit-logs/${logId}`)
}

export const systemApi = {
  getOrganizationMembers,
  updateOrganizationMemberStatus,
  getRoleList,
  getRolePermissions,
  updateRolePermissions,
  getPolicyList,
  createPolicy,
  updatePolicy,
  updatePolicyStatus,
  getAuditLogs,
  getAuditLogDetail
}

export default systemApi
