# 状态管理规范 (State Management Guide)

本项目采用 **Pinia** 作为全局状态管理方案。为了保持状态的清晰、可维护以及避免内存泄漏，特制定本规范。

## 1. Store 的划分原则

Store 不应该被当做全局变量随意使用。只在以下情况考虑将状态放入 Store：
- 跨页面/跨路由共享的业务数据（如用户信息、权限字典、全局配置）。
- 需要持久化到本地存储的数据。
- 复杂组件树中，避免过度 Props 传递 (Prop Drilling) 的共享状态。

**模块划分:**
- `useUserStore`: 用户信息、登录状态、Token 管理。
- `useAppStore`: 全局应用级状态（侧边栏折叠、主题配置、当前打开的模态框全局状态）。
- `useProjectStore`: 项目详情页中需要共享的项目上下文信息。
- `useNotificationStore`: 全局通知与 WebSocket 推送消息的集中管理。

## 2. Store 的编写规范

推荐使用 **Setup Store** 的语法（函数式风格），它与 Vue 的 Composition API 更加契合。

```typescript
// src/stores/modules/user.ts
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { UserInfo } from '@/types'

export const useUserStore = defineStore('user', () => {
  // State
  const userInfo = ref<UserInfo | null>(null)
  const token = ref<string>('')

  // Getters
  const isLoggedIn = computed(() => !!token.value)
  const userRoles = computed(() => userInfo.value?.roles || [])

  // Actions
  function setToken(newToken: string) {
    token.value = newToken
    // 同步到本地存储（注意：应遵循安全规范，考虑使用 Cookie 或加密存储）
  }

  async function fetchUserInfo() {
    // 调用 API 并更新 userInfo
  }

  function clearAuth() {
    userInfo.value = null
    token.value = ''
  }

  return { userInfo, token, isLoggedIn, userRoles, setToken, fetchUserInfo, clearAuth }
})
```

## 3. 持久化 (Persistence)

默认情况下，刷新页面会导致 Store 状态重置。对于需要持久化的数据，我们使用 `pinia-plugin-persistedstate`。

**安全警告：**
- 不要在 LocalStorage/SessionStorage 中明文存储高度敏感的业务数据。
- 认证相关的 Token 推荐配合 HttpOnly Cookie 使用，或者在持久化时进行 AES 加密（见 `src/utils/crypto.ts`）。

## 4. 状态重置与清理

在用户退出登录 (`logout`) 或 Token 失效被强制踢出时，**必须**清空所有包含敏感业务数据的 Store。

可以编写一个全局的 `resetAllStores` 工具函数：

```typescript
// src/stores/index.ts
import { useUserStore } from './modules/user'
import { useProjectStore } from './modules/project'

export function clearApplicationState() {
  const userStore = useUserStore()
  const projectStore = useProjectStore()
  
  userStore.clearAuth()
  projectStore.$reset() // 如果是 Setup Store 需要手动实现 clear 方法，或者借用插件支持 $reset
}
```

## 5. 避免 Store 互相引用的死循环

在 Store 之间互相调用时，一定要在具体的 action 内部实例化被调用的 Store，而不要在文件顶部导入实例化，避免造成循环依赖 (Circular Dependency)。
