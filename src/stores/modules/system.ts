import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  systemApi,
  type OrganizationMember,
  type OrganizationMemberQueryParams,
  type RoleSummary,
  type RolePermissionNode,
  type PolicyItem,
  type PolicyForm,
  type AuditLogItem,
  type AuditLogDetail,
  type AuditLogQueryParams
} from '@/api/modules/system'
import type { PageResult } from '@/types/global'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'

export const useSystemStore = defineStore('system', () => {
  const loading = ref(false)

  const organizationMembers = ref<OrganizationMember[]>([])
  const roleList = ref<RoleSummary[]>([])
  const rolePermissions = ref<RolePermissionNode[]>([])
  const policyList = ref<PolicyItem[]>([])
  const auditLogs = ref<AuditLogItem[]>([])
  const currentAuditLog = ref<AuditLogDetail | null>(null)

  const memberPagination = ref({ page: 1, pageSize: 20, total: 0 })
  const auditPagination = ref({ page: 1, pageSize: 20, total: 0 })

  const memberQueryParams = ref<OrganizationMemberQueryParams>({
    page: 1,
    pageSize: 20
  })

  const auditQueryParams = ref<AuditLogQueryParams>({
    page: 1,
    pageSize: 20
  })

  function setMemberQueryParams(params: Partial<OrganizationMemberQueryParams>): void {
    memberQueryParams.value = { ...memberQueryParams.value, ...params }
  }

  function setAuditQueryParams(params: Partial<AuditLogQueryParams>): void {
    auditQueryParams.value = { ...auditQueryParams.value, ...params }
  }

  function resetMemberQueryParams(): void {
    memberQueryParams.value = { page: 1, pageSize: 20 }
  }

  function resetAuditQueryParams(): void {
    auditQueryParams.value = { page: 1, pageSize: 20 }
  }

  async function fetchOrganizationMembers(
    orgId: number,
    params?: Partial<OrganizationMemberQueryParams>
  ): Promise<Result<PageResult<OrganizationMember>, string>> {
    loading.value = true
    try {
      const merged: OrganizationMemberQueryParams = {
        ...memberQueryParams.value,
        ...params
      }
      const res = await systemApi.getOrganizationMembers(orgId, merged)
      organizationMembers.value = res.list
      memberPagination.value = {
        page: res.page,
        pageSize: res.pageSize,
        total: res.total
      }
      memberQueryParams.value = merged
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch organization members failed:', error)
      return err('获取组织成员失败')
    } finally {
      loading.value = false
    }
  }

  async function updateMemberStatus(
    orgId: number,
    userId: number,
    status: 'ENABLED' | 'DISABLED'
  ): Promise<Result<void, string>> {
    try {
      await systemApi.updateOrganizationMemberStatus(orgId, userId, status)
      organizationMembers.value = organizationMembers.value.map((member) =>
        member.id === userId ? { ...member, status } : member
      )
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Update organization member status failed:', error)
      return err('更新成员状态失败')
    }
  }

  async function fetchRoleList(): Promise<Result<RoleSummary[], string>> {
    loading.value = true
    try {
      const res = await systemApi.getRoleList()
      roleList.value = res
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch role list failed:', error)
      return err('获取角色列表失败')
    } finally {
      loading.value = false
    }
  }

  async function fetchRolePermissions(roleId: number): Promise<Result<RolePermissionNode[], string>> {
    loading.value = true
    try {
      const res = await systemApi.getRolePermissions(roleId)
      rolePermissions.value = res
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch role permissions failed:', error)
      return err('获取角色权限失败')
    } finally {
      loading.value = false
    }
  }

  async function saveRolePermissions(roleId: number, permissionCodes: string[]): Promise<Result<void, string>> {
    try {
      await systemApi.updateRolePermissions(roleId, permissionCodes)
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Save role permissions failed:', error)
      return err('保存角色权限失败')
    }
  }

  async function fetchPolicyList(): Promise<Result<PolicyItem[], string>> {
    loading.value = true
    try {
      const res = await systemApi.getPolicyList()
      policyList.value = res
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch policy list failed:', error)
      return err('获取策略列表失败')
    } finally {
      loading.value = false
    }
  }

  async function createPolicy(data: PolicyForm): Promise<Result<PolicyItem, string>> {
    try {
      const res = await systemApi.createPolicy(data)
      policyList.value = [res, ...policyList.value]
      return ok(res)
    } catch (error: unknown) {
      console.error('Create policy failed:', error)
      return err('创建策略失败')
    }
  }

  async function updatePolicy(policyId: number, data: Partial<PolicyForm>): Promise<Result<PolicyItem, string>> {
    try {
      const res = await systemApi.updatePolicy(policyId, data)
      policyList.value = policyList.value.map((item) => (item.id === policyId ? res : item))
      return ok(res)
    } catch (error: unknown) {
      console.error('Update policy failed:', error)
      return err('更新策略失败')
    }
  }

  async function updatePolicyStatus(policyId: number, enabled: boolean): Promise<Result<void, string>> {
    try {
      await systemApi.updatePolicyStatus(policyId, enabled)
      policyList.value = policyList.value.map((item) =>
        item.id === policyId ? { ...item, enabled } : item
      )
      return ok(undefined)
    } catch (error: unknown) {
      console.error('Update policy status failed:', error)
      return err('更新策略状态失败')
    }
  }

  async function fetchAuditLogs(
    params?: Partial<AuditLogQueryParams>
  ): Promise<Result<PageResult<AuditLogItem>, string>> {
    loading.value = true
    try {
      const merged: AuditLogQueryParams = {
        ...auditQueryParams.value,
        ...params
      }
      const res = await systemApi.getAuditLogs(merged)
      auditLogs.value = res.list
      auditPagination.value = {
        page: res.page,
        pageSize: res.pageSize,
        total: res.total
      }
      auditQueryParams.value = merged
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch audit logs failed:', error)
      return err('获取审计日志失败')
    } finally {
      loading.value = false
    }
  }

  async function fetchAuditLogDetail(logId: number): Promise<Result<AuditLogDetail, string>> {
    loading.value = true
    try {
      const res = await systemApi.getAuditLogDetail(logId)
      currentAuditLog.value = res
      return ok(res)
    } catch (error: unknown) {
      console.error('Fetch audit log detail failed:', error)
      return err('获取审计详情失败')
    } finally {
      loading.value = false
    }
  }

  return {
    loading,
    organizationMembers,
    roleList,
    rolePermissions,
    policyList,
    auditLogs,
    currentAuditLog,
    memberPagination,
    auditPagination,
    memberQueryParams,
    auditQueryParams,
    setMemberQueryParams,
    setAuditQueryParams,
    resetMemberQueryParams,
    resetAuditQueryParams,
    fetchOrganizationMembers,
    updateMemberStatus,
    fetchRoleList,
    fetchRolePermissions,
    saveRolePermissions,
    fetchPolicyList,
    createPolicy,
    updatePolicy,
    updatePolicyStatus,
    fetchAuditLogs,
    fetchAuditLogDetail
  }
})
