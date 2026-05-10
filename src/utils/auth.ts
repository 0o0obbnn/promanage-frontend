/**
 * 认证工具函数
 */
import { SecureStorage } from './storage'

/**
 * Token存储键
 */
export const TOKEN_KEY = 'token'
export const REFRESH_TOKEN_KEY = 'refreshToken'
export const USER_INFO_KEY = 'userInfo'

/**
 * 获取Token
 */
export function getToken(): string | null {
  return SecureStorage.getItem(TOKEN_KEY, false) // Token不加密，由后端验证
}

/**
 * 设置Token
 */
export function setToken(token: string): void {
  SecureStorage.setItem(TOKEN_KEY, token, false)
}

/**
 * 移除Token
 */
export function removeToken(): void {
  SecureStorage.removeItem(TOKEN_KEY)
}

/**
 * 获取RefreshToken
 */
export function getRefreshToken(): string | null {
  return SecureStorage.getItem(REFRESH_TOKEN_KEY, false)
}

/**
 * 设置RefreshToken
 */
export function setRefreshToken(refreshToken: string): void {
  SecureStorage.setItem(REFRESH_TOKEN_KEY, refreshToken, false)
}

/**
 * 移除RefreshToken
 */
export function removeRefreshToken(): void {
  SecureStorage.removeItem(REFRESH_TOKEN_KEY)
}

/**
 * 清除所有认证信息
 */
export function clearAuth(): void {
  SecureStorage.removeItem(TOKEN_KEY)
  SecureStorage.removeItem(REFRESH_TOKEN_KEY)
  SecureStorage.removeItem(USER_INFO_KEY)
}

/**
 * 解析JWT Token
 */
interface JwtPayload extends Record<string, unknown> {
  exp?: number
}

export function parseJWT(token: string): JwtPayload | null {
  try {
    if (!token || typeof token !== 'string') return null
    const base64Url = token.split('.')[1]
    if (!base64Url) return null
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
    const paddedBase64 = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, '=')
    const nodeBuffer = (globalThis as { Buffer?: { from: (input: string, encoding: string) => { toString: (encoding: string) => string } } }).Buffer
    let decodedPayload = typeof atob === 'function'
      ? atob(paddedBase64)
      : nodeBuffer!.from(paddedBase64, 'base64').toString('binary')
    if (!decodedPayload && nodeBuffer) {
      decodedPayload = nodeBuffer.from(paddedBase64, 'base64').toString('binary')
    }
    const jsonPayload = decodeURIComponent(
      decodedPayload
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    return JSON.parse(jsonPayload) as JwtPayload
  } catch (error) {
    console.error('Failed to parse JWT:', error)
    return null
  }
}

/**
 * 检查Token是否过期
 * @param token JWT token
 * @param bufferTime 提前刷新时间（秒），默认5分钟
 */
export function isTokenExpired(token: string, bufferTime: number = 300): boolean {
  const payload = parseJWT(token)
  if (!payload || !payload.exp) {
    return true
  }

  const currentTime = Math.floor(Date.now() / 1000)
  // 如果距离过期时间小于bufferTime秒，认为token即将过期
  return payload.exp - currentTime <= bufferTime
}

/**
 * 检查Token是否即将过期（5分钟内）
 */
export function isTokenExpiringSoon(token: string): boolean {
  return isTokenExpired(token, 300) // 5分钟
}

/**
 * 获取Token剩余有效时间（秒）
 */
export function getTokenRemainingTime(token: string): number {
  const payload = parseJWT(token)
  if (!payload || !payload.exp) {
    return 0
  }

  const currentTime = Math.floor(Date.now() / 1000)
  return Math.max(0, payload.exp - currentTime)
}

/**
 * 检查是否有有效的Token
 */
export function hasValidToken(): boolean {
  const token = getToken()
  if (!token) {
    return false
  }

  return !isTokenExpired(token, 0)
}
