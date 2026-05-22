import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSystemStore } from '../system'
import * as systemApiModule from '@/api/modules/system'
import type { PageResult } from '@/types/global'
import type {
  OrganizationMember,
  RoleSummary,
  AuditLogItem,
  AuditLogDetail
} from '@/api/modules/system'

vi.mock('@/api/modules/system', () => ({
  systemApi: {
    getOrganizationMembers: vi.fn(),
    updateOrganizationMemberStatus: vi.fn(),
    getRoleList: vi.fn(),
    getRolePermissions: vi.fn(),
    updateRolePermissions: vi.fn(),
    getPolicyList: vi.fn(),
    createPolicy: vi.fn(),
    updatePolicy: vi.fn(),
    updatePolicyStatus: vi.fn(),
    getAuditLogs: vi.fn(),
    getAuditLogDetail: vi.fn()
  }
}))

describe('useSystemStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('fetches role list and updates store state', async () => {
    const roleList: RoleSummary[] = [
      { id: 1, roleCode: 'ROLE_SUPER_ADMIN', roleName: '超级管理员' }
    ]
    vi.mocked(systemApiModule.systemApi.getRoleList).mockResolvedValue(roleList)

    const store = useSystemStore()
    const result = await store.fetchRoleList()

    expect(result.success).toBe(true)
    expect(store.roleList).toEqual(roleList)
    expect(systemApiModule.systemApi.getRoleList).toHaveBeenCalledTimes(1)
  })

  it('fetches organization members and updates pagination', async () => {
    const members: OrganizationMember[] = [
      { id: 1, username: 'alice', roleCodes: ['ROLE_PROJECT_MANAGER'], status: 'ENABLED' }
    ]
    const response: PageResult<OrganizationMember> = {
      list: members,
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1
    }
    vi.mocked(systemApiModule.systemApi.getOrganizationMembers).mockResolvedValue(response)

    const store = useSystemStore()
    const result = await store.fetchOrganizationMembers(1001, { page: 1, pageSize: 20 })

    expect(result.success).toBe(true)
    expect(store.organizationMembers).toEqual(members)
    expect(store.memberPagination.total).toBe(1)
    expect(systemApiModule.systemApi.getOrganizationMembers).toHaveBeenCalledWith(1001, {
      page: 1,
      pageSize: 20
    })
  })

  it('updates local member status after updateMemberStatus success', async () => {
    vi.mocked(systemApiModule.systemApi.updateOrganizationMemberStatus).mockResolvedValue({ success: true })

    const store = useSystemStore()
    store.organizationMembers = [
      { id: 1, username: 'alice', roleCodes: ['ROLE_PROJECT_MANAGER'], status: 'ENABLED' },
      { id: 2, username: 'bob', roleCodes: ['ROLE_DEVELOPER'], status: 'ENABLED' }
    ]

    const result = await store.updateMemberStatus(1001, 2, 'DISABLED')

    expect(result.success).toBe(true)
    expect(store.organizationMembers.find((item) => item.id === 2)?.status).toBe('DISABLED')
    expect(systemApiModule.systemApi.updateOrganizationMemberStatus).toHaveBeenCalledWith(1001, 2, 'DISABLED')
  })

  it('fetches audit logs and detail', async () => {
    const logs: AuditLogItem[] = [
      {
        id: 11,
        actorName: 'admin',
        action: 'role.update',
        resourceType: 'role',
        resourceId: '1',
        result: 'SUCCESS',
        createdAt: '2026-05-22T09:00:00Z'
      }
    ]
    const listResponse: PageResult<AuditLogItem> = {
      list: logs,
      total: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1
    }
    const detailResponse: AuditLogDetail = {
      ...logs[0],
      beforeJson: { permissions: ['project:view'] },
      afterJson: { permissions: ['project:view', 'project:update'] }
    }

    vi.mocked(systemApiModule.systemApi.getAuditLogs).mockResolvedValue(listResponse)
    vi.mocked(systemApiModule.systemApi.getAuditLogDetail).mockResolvedValue(detailResponse)

    const store = useSystemStore()
    const listResult = await store.fetchAuditLogs({ page: 1, pageSize: 20 })
    const detailResult = await store.fetchAuditLogDetail(11)

    expect(listResult.success).toBe(true)
    expect(detailResult.success).toBe(true)
    expect(store.auditLogs).toEqual(logs)
    expect(store.currentAuditLog?.id).toBe(11)
    expect(systemApiModule.systemApi.getAuditLogs).toHaveBeenCalledWith({ page: 1, pageSize: 20 })
    expect(systemApiModule.systemApi.getAuditLogDetail).toHaveBeenCalledWith(11)
  })
})
