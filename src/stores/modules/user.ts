/**
 * 用户状态管理
 * 已修复: 无限权限请求循环问题
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'
import type { UserInfo } from '@/types/global'
import * as authApi from '@/api/modules/auth'
import { getToken, setToken, getRefreshToken, setRefreshToken, clearAuth } from '@/utils/auth'
import { SecureStorage } from '@/utils/storage'

export const useUserStore = defineStore('user', () => {
  // State
  const userInfo = ref<UserInfo | null>(null)
  const token = ref<string>('')
  const refreshToken = ref<string>('')
  const userPermissions = ref<string[]>([])

  // Getters
  const isLoggedIn = computed(() => !!token.value)
  const userName = computed(() => userInfo.value?.realName || userInfo.value?.username || '')
  const userRole = computed(() => userInfo.value?.roles?.[0]?.roleCode || '')
  const userRoles = computed(() => userInfo.value?.roles || [])
  const permissions = computed(() => {
    if (userPermissions.value.length > 0) {
      return userPermissions.value
    }
    
    if (!userInfo.value?.roles || userInfo.value.roles.length === 0) {
      return []
    }
    
    const rolePermissions: string[] = []
    userInfo.value.roles.forEach(role => {
      if (role.roleCode === 'ROLE_SUPER_ADMIN') {
        rolePermissions.push(
          'document:view', 'document:list', 'document:create', 
          'document:update', 'document:delete', 'document:publish',
          'document:archive', 'document:view_versions', 'document:create_version'
        )
        rolePermissions.push(
          'project:view', 'project:list', 'project:create',
          'project:update', 'project:delete', 'project:archive',
          'user:view', 'user:list', 'user:create',
          'user:update', 'user:delete', 'profile:view',
          'profile:update', 'profile:change_password', 'profile:upload_avatar',
          'role:view', 'role:list', 'role:create',
          'role:update', 'role:delete', 'role:assign_permission',
          'permission:view', 'permission:list', 'permission:create',
          'permission:update', 'permission:delete',
          'system:view_logs', 'system:monitor', 'system:clear_cache',
          'system:config', 'user:reset_password', 'user:assign_role',
          'project:add_member', 'project:remove_member', 'project:view_members'
        )
      }
      else if (role.roleCode === 'ROLE_PROJECT_MANAGER') {
        rolePermissions.push(
          'document:view', 'document:list', 'document:create', 
          'document:update', 'document:delete', 'document:publish',
          'document:archive', 'document:view_versions', 'document:create_version',
          'project:view', 'project:list', 'project:create',
          'project:update', 'project:archive',
          'project:add_member', 'project:remove_member', 'project:view_members',
          'profile:view', 'profile:update', 'profile:change_password',
          'profile:upload_avatar'
        )
      }
      else if (role.roleCode === 'ROLE_DEVELOPER') {
        rolePermissions.push(
          'document:view', 'document:list', 'document:create', 
          'document:update', 'document:view_versions', 'document:create_version',
          'project:view', 'project:list', 'project:view_members',
          'profile:view', 'profile:update', 'profile:change_password',
          'profile:upload_avatar'
        )
      }
    })
    
    return rolePermissions
  })

  const hasPermission = (permission: string): boolean => {
    if (userInfo.value?.roles?.some(role => role.roleCode === 'ROLE_SUPER_ADMIN')) {
      return true
    }
    return permissions.value.includes(permission)
  }

  const login = async (username: string, password: string, rememberMe: boolean = false): Promise<Result<any, string>> => {
    try {
      const response = await authApi.login({
        username,
        password,
        rememberMe
      })

      token.value = response.token
      refreshToken.value = response.refreshToken
      userInfo.value = response.userInfo

      setToken(response.token)
      setRefreshToken(response.refreshToken)
      SecureStorage.setItem('userInfo', JSON.stringify(response.userInfo))

      await fetchUserPermissions()

      return ok(response)
    } catch (error: any) {
      console.error('Login failed:', error)
      return err(error?.message || '登录失败')
    }
  }

  const logout = async (): Promise<Result<void, string>> => {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      token.value = ''
      refreshToken.value = ''
      userInfo.value = null
      userPermissions.value = []
      clearAuth()
    }
    return ok(undefined)
  }

  const fetchUserInfo = async (): Promise<Result<UserInfo, string>> => {
    try {
      const user = await authApi.getCurrentUser()
      userInfo.value = user
      SecureStorage.setItem('userInfo', JSON.stringify(user))
      await fetchUserPermissions()
      return ok(user)
    } catch (error: any) {
      console.error('Fetch user info failed:', error)
      return err(error?.message || '获取用户信息失败')
    }
  }

  const fetchUserPermissions = async (): Promise<Result<string[], string>> => {
    try {
      const perms = await authApi.getUserPermissions()
      userPermissions.value = perms
      return ok(perms)
    } catch (error: any) {
      console.error('Fetch user permissions failed:', error)
      return err(error?.message || '获取用户权限失败')
    }
  }

  const restoreFromLocalStorage = (): void => {
    const storedToken = getToken()
    const storedRefreshToken = getRefreshToken()
    const storedUserInfo = SecureStorage.getItem('userInfo')

    if (storedToken) {
      token.value = storedToken
    }
    if (storedRefreshToken) {
      refreshToken.value = storedRefreshToken
    }
    if (storedUserInfo) {
      try {
        userInfo.value = JSON.parse(storedUserInfo)
      } catch (error) {
        console.error('Parse user info failed:', error)
      }
    }
  }

  return {
    userInfo,
    token,
    refreshToken,
    userPermissions,
    isLoggedIn,
    userName,
    userRole,
    userRoles,
    permissions,
    hasPermission,
    login,
    logout,
    fetchUserInfo,
    fetchUserPermissions,
    restoreFromLocalStorage
  }
})
