<template>
  <a-layout class="default-layout">
    <!-- 侧边栏 -->
    <a-layout-sider
      v-model:collapsed="collapsed"
      :width="220"
      :collapsed-width="64"
      :trigger="null"
      collapsible
      class="sidebar"
    >
      <div class="logo">
        <div class="logo-icon">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="url(#logo-gradient)" />
            <path d="M10 16L14 20L22 12" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
            <defs>
              <linearGradient id="logo-gradient" x1="0" y1="0" x2="32" y2="32">
                <stop stop-color="#22d3ee" />
                <stop offset="1" stop-color="#818cf8" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <span v-show="!collapsed" class="logo-text">ProManage</span>
      </div>

      <div class="menu-wrapper">
        <a-menu
          v-model:selected-keys="selectedKeys"
          mode="inline"
          :items="menuItems"
          @click="handleMenuClick"
        />
      </div>

      <div v-show="!collapsed" class="sidebar-footer">
        <div class="version">v2.0</div>
      </div>

      <!-- 侧边栏折叠触发器 -->
      <div class="sider-trigger" @click="toggleCollapsed">
        <DoubleLeftOutlined v-if="!collapsed" />
        <DoubleRightOutlined v-else />
      </div>
    </a-layout-sider>

    <!-- 主内容区 -->
    <a-layout :class="{ 'layout-collapsed': collapsed }">
      <!-- 头部 -->
      <a-layout-header class="header">
        <div class="header-left">
          <button class="command-palette-trigger" @click="openCommandPalette">
            <SearchOutlined />
            <span>搜索</span>
            <kbd>⌘K</kbd>
          </button>
        </div>

        <div class="header-right">
          <ThemeToggle />

          <!-- 通知中心 -->
          <a-badge :count="unreadCount" :overflow-count="99" :offset="[-2, 2]">
            <button class="header-btn" @click="router.push('/notifications')">
              <BellOutlined />
            </button>
          </a-badge>

          <!-- 用户菜单 -->
          <a-dropdown>
            <button class="user-info">
              <a-avatar :src="userInfo?.avatar" :size="28" />
              <span v-if="!collapsed" class="user-name">{{ userInfo?.realName || userInfo?.username }}</span>
              <DownOutlined style="font-size: 10px; color: var(--text-muted)" />
            </button>
            <template #overlay>
              <a-menu @click="handleUserMenuClick">
                <a-menu-item key="profile">
                  <UserOutlined /> 个人中心
                </a-menu-item>
                <a-menu-item key="settings">
                  <SettingOutlined /> 系统设置
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout">
                  <LogoutOutlined /> 退出登录
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </a-layout-header>

      <!-- 内容区 -->
      <a-layout-content class="content">
        <router-view />
      </a-layout-content>

      <!-- 底部 -->
      <a-layout-footer class="footer">
        ProManage v2.0 · 精密项目管理系统
      </a-layout-footer>
    </a-layout>

    <!-- 命令面板 -->
    <CommandPalette ref="commandPaletteRef" />
  </a-layout>
</template>

<script setup lang="ts">
import { ref, computed, watch, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import ThemeToggle from '@/components/ui/ThemeToggle.vue'
import CommandPalette from '@/components/common/CommandPalette.vue'
import {
  SearchOutlined,
  DoubleLeftOutlined,
  DoubleRightOutlined,
  DashboardOutlined,
  FolderOutlined,
  FileTextOutlined,
  CheckSquareOutlined,
  SwapOutlined,
  ExperimentOutlined,
  BellOutlined,
  DownOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  IdcardOutlined,
  ThunderboltOutlined
} from '@ant-design/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 侧边栏折叠状态
const collapsed = ref(false)
const selectedKeys = ref<string[]>([])

// 命令面板引用
const commandPaletteRef = ref<InstanceType<typeof CommandPalette>>()

// 用户信息
const userInfo = computed(() => userStore.userInfo)

// 未读通知数
const unreadCount = ref(0)

// 菜单配置 - 补全所有导航项
const menuItems = [
  {
    key: 'dashboard',
    label: '工作台',
    icon: () => h(DashboardOutlined),
    path: '/dashboard'
  },
  {
    key: 'projects',
    label: '项目管理',
    icon: () => h(FolderOutlined),
    path: '/projects'
  },
  {
    key: 'tasks',
    label: '任务管理',
    icon: () => h(CheckSquareOutlined),
    path: '/tasks'
  },
  {
    key: 'documents',
    label: '文档管理',
    icon: () => h(FileTextOutlined),
    path: '/documents'
  },
  {
    key: 'test',
    label: '测试管理',
    icon: () => h(ExperimentOutlined),
    path: '/test'
  },
  {
    key: 'changes',
    label: '变更管理',
    icon: () => h(SwapOutlined),
    path: '/changes'
  },
  {
    key: 'hermes',
    label: 'Hermes 智能体',
    icon: () => h(ThunderboltOutlined),
    path: '/hermes'
  },
  { type: 'divider' as const, key: 'divider-settings' },
  {
    key: 'profile',
    label: '个人资料',
    icon: () => h(IdcardOutlined),
    path: '/profile'
  },
  {
    key: 'settings',
    label: '系统设置',
    icon: () => h(SettingOutlined),
    path: '/settings'
  }
]

// 切换侧边栏
const toggleCollapsed = () => {
  collapsed.value = !collapsed.value
}

// 打开命令面板
const openCommandPalette = () => {
  commandPaletteRef.value?.open()
}

// 菜单点击
const handleMenuClick = ({ key }: { key: string }) => {
  const menuItem = menuItems.find((item) => item.key === key)
  if (menuItem?.path) {
    router.push(menuItem.path)
  }
}

// 用户菜单点击
const handleUserMenuClick = async ({ key }: { key: string }) => {
  if (key === 'logout') {
    await userStore.logout()
    router.push('/login')
  } else if (key === 'profile') {
    router.push('/profile')
  } else if (key === 'settings') {
    router.push('/settings')
  }
}

// 监听路由变化，更新选中的菜单项
watch(
  () => route.path,
  (path) => {
    const matchedMenuItem = menuItems.find((item) => 'path' in item && item.path && path.startsWith(item.path))
    if (matchedMenuItem) {
      selectedKeys.value = [matchedMenuItem.key]
    }
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.default-layout {
  min-height: 100vh;
  background: var(--bg-primary);

  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    height: 100vh;
    overflow-y: auto;
    background: var(--bg-secondary);
    border-right: 1px solid var(--border-subtle);
    z-index: var(--z-fixed);
    display: flex;
    flex-direction: column;

    :deep(.ant-layout-sider-children) {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .logo {
      height: var(--header-height);
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: 0 var(--space-5);
      border-bottom: 1px solid var(--border-subtle);
      flex-shrink: 0;

      .logo-icon {
        width: 28px;
        height: 28px;
        flex-shrink: 0;

        svg {
          width: 100%;
          height: 100%;
        }
      }

      .logo-text {
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
        letter-spacing: -0.03em;
        transition: opacity var(--duration-fast) var(--ease-out);
        white-space: nowrap;
      }
    }

    .menu-wrapper {
      flex: 1;
      padding: var(--space-3) var(--space-2);
      overflow-y: auto;
    }

    .sidebar-footer {
      padding: var(--space-4) var(--space-5);
      border-top: 1px solid var(--border-subtle);
      flex-shrink: 0;

      .version {
        font-size: var(--font-size-xs);
        color: var(--text-muted);
        font-family: var(--font-mono);
      }
    }

    .sider-trigger {
      position: fixed;
      top: 50%;
      left: calc(var(--sidebar-width) - 12px);
      transform: translateY(-50%);
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: var(--bg-secondary);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
      font-size: 12px;
      cursor: pointer;
      z-index: var(--z-fixed);
      box-shadow: var(--shadow-sm);
      transition: all var(--duration-fast) var(--ease-out);

      &:hover {
        background: var(--bg-tertiary);
        color: var(--text-primary);
        border-color: var(--border-default);
      }
    }

    &.ant-layout-sider-collapsed .sider-trigger {
      left: calc(var(--sidebar-collapsed-width) - 12px);
    }
  }

  .layout-collapsed .header,
  :deep(.ant-layout-sider-collapsed) ~ .ant-layout .header {
    left: var(--sidebar-collapsed-width);
  }

  .layout-collapsed .content,
  .layout-collapsed .footer,
  :deep(.ant-layout-sider-collapsed) ~ .ant-layout .content,
  :deep(.ant-layout-sider-collapsed) ~ .ant-layout .footer {
    margin-left: var(--sidebar-collapsed-width);
  }

  .content,
  .footer {
    margin-left: var(--sidebar-width);
    transition: margin-left var(--duration-base) var(--ease-out);
  }

  .header {
    position: fixed;
    top: 0;
    right: 0;
    left: var(--sidebar-width);
    transition: left var(--duration-base) var(--ease-out);
    z-index: var(--z-sticky);
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border-subtle);
    padding: 0 var(--space-5);
    display: flex;
    justify-content: space-between;
    align-items: center;
    height: var(--header-height);
    line-height: 1;
    backdrop-filter: blur(12px);

    .header-left {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      flex: 1;
      min-width: 0;

      .command-palette-trigger {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-2) var(--space-3);
        border-radius: var(--radius-sm);
        border: 1px solid var(--border-default);
        background: var(--bg-primary);
        color: var(--text-muted);
        font-size: var(--font-size-sm);
        cursor: pointer;
        transition: all var(--duration-fast) var(--ease-out);
        flex: 1;
        max-width: 400px;

        &:hover {
          border-color: var(--text-muted);
          color: var(--text-secondary);
        }

        kbd {
          font-family: var(--font-mono);
          font-size: 10px;
          padding: 1px 5px;
          border-radius: 3px;
          background: var(--bg-tertiary);
          color: var(--text-muted);
          border: 1px solid var(--border-default);
          margin-left: auto;
        }
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: var(--space-3);

      .header-btn {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: var(--radius-sm);
        border: none;
        background: transparent;
        color: var(--text-tertiary);
        font-size: 16px;
        cursor: pointer;
        transition: all var(--duration-fast) var(--ease-out);

        &:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }
      }

      .user-info {
        display: flex;
        align-items: center;
        gap: var(--space-2);
        padding: var(--space-1) var(--space-2) var(--space-1) var(--space-1);
        border-radius: var(--radius-base);
        border: none;
        background: transparent;
        cursor: pointer;
        transition: all var(--duration-fast) var(--ease-out);

        &:hover {
          background: var(--bg-tertiary);
        }

        .user-name {
          color: var(--text-secondary);
          font-size: var(--font-size-sm);
          max-width: 100px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }

  .content {
    margin-top: var(--header-height);
    padding: var(--space-6);
    min-height: calc(100vh - var(--header-height));
  }

  .footer {
    text-align: center;
    color: var(--text-muted);
    background: transparent;
    border-top: 1px solid var(--border-subtle);
    padding: var(--space-4);
    font-size: var(--font-size-xs);
  }
}
</style>
