<template>
  <div class="default-layout">
    <!-- Fixed Left Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <h1 class="brand-title">PROMANAGE</h1>
        <p class="brand-version">{{ t('layout.version') }}</p>
      </div>

      <nav class="sidebar-nav">
        <router-link
          v-for="(item, idx) in navItems"
          :key="item.key"
          :to="item.path"
          class="nav-item"
          :class="{ active: selectedKeys.includes(item.key) }"
        >
          <span class="nav-index">{{ String(idx + 1).padStart(2, '0') }}</span>
          <component :is="item.icon" class="nav-icon" />
          <div class="nav-label-group">
            <span class="nav-label">{{ item.label }}</span>
            <span class="nav-code">{{ item.code }}</span>
          </div>
        </router-link>
      </nav>

      <div class="sidebar-bottom">
        <button class="new-mission-btn" @click="handleNewMission">
          <PlusOutlined />
          {{ t('layout.newMission') }}
        </button>
        <div class="bottom-links">
          <router-link to="/settings" class="bottom-link">
            <SettingOutlined class="bottom-icon" />
            <div class="nav-label-group">
              <span>{{ t('layout.settings') }}</span>
              <span class="nav-code">SETTINGS</span>
            </div>
          </router-link>
        </div>
      </div>
    </aside>

    <!-- Fixed Top Header -->
    <header class="header">
      <div class="header-left">
        <span class="page-title">OPS_COMMAND</span>
        <span class="sync-indicator" :title="`Last sync ${syncTime}`">
          <span class="sync-indicator__dot"></span>
          <span class="sync-indicator__label">{{ t('layout.sync') }}</span>
          <span class="sync-indicator__ts">{{ syncTime }}</span>
        </span>
        <nav class="role-tabs" role="tablist" aria-label="Role view switcher">
          <button
            v-for="role in roleTabs"
            :key="role.key"
            type="button"
            class="role-tab"
            :class="{ 'role-tab--active': activeRole === role.key }"
            role="tab"
            :aria-selected="activeRole === role.key"
            @click="activeRole = role.key"
          >
            {{ role.label }}
          </button>
        </nav>
      </div>

      <div class="header-right">
        <div class="search-box">
          <SearchOutlined class="search-icon" />
          <input
            type="text"
            class="search-input"
            placeholder="Search systems..."
            @focus="openCommandPalette"
          />
        </div>
        <div class="header-actions">
          <LanguageToggle />
          <button class="action-btn" @click="router.push('/notifications')">
            <a-badge :count="unreadCount" :overflow-count="99" :offset="[-2, 2]">
              <BellOutlined />
            </a-badge>
          </button>
          <button class="action-btn">
            <DatabaseOutlined />
          </button>
          <a-dropdown>
            <button class="user-btn">
              <a-avatar :src="userInfo?.avatar" :size="32" class="user-avatar">
                {{ userInitials }}
              </a-avatar>
            </button>
            <template #overlay>
              <a-menu @click="handleUserMenuClick">
                <a-menu-item key="profile">
                  <UserOutlined /> {{ t('layout.userMenu.profile') }}
                </a-menu-item>
                <a-menu-item key="settings">
                  <SettingOutlined /> {{ t('layout.systemConfig') }}
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout">
                  <LogoutOutlined /> {{ t('layout.userMenu.logout') }}
                </a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </div>
      </div>
    </header>

    <!-- Content Area -->
    <main class="content">
      <router-view />
    </main>

    <!-- Command Palette -->
    <CommandPalette ref="commandPaletteRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/modules/user'
import { useI18n } from 'vue-i18n'
import CommandPalette from '@/components/common/CommandPalette.vue'
import LanguageToggle from '@/components/common/LanguageToggle.vue'
import {
  DashboardOutlined,
  RocketOutlined,
  PartitionOutlined,
  BugOutlined,
  FolderOpenOutlined,
  SwapOutlined,
  SettingOutlined,
  SearchOutlined,
  BellOutlined,
  DatabaseOutlined,
  UserOutlined,
  LogoutOutlined,
  PlusOutlined,
} from '@ant-design/icons-vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const commandPaletteRef = ref<InstanceType<typeof CommandPalette>>()
const selectedKeys = ref<string[]>([])
const activeRole = ref<'PM' | 'DEV' | 'QA'>('PM')
const unreadCount = ref(0)
const syncTime = ref(formatSyncTime(new Date()))

function formatSyncTime(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

let syncTimer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  syncTimer = setInterval(() => {
    syncTime.value = formatSyncTime(new Date())
  }, 60_000)
})
onUnmounted(() => {
  if (syncTimer) clearInterval(syncTimer)
})

const userInfo = computed(() => userStore.userInfo)
const userInitials = computed(() => {
  const name = userInfo.value?.realName || userInfo.value?.username || 'U'
  return name.slice(0, 2).toUpperCase()
})

const navItems = computed(() => [
  { key: 'dashboard', label: t('layout.navigation.dashboard'), code: 'COMMAND_DECK', icon: DashboardOutlined, path: '/dashboard' },
  { key: 'projects', label: t('layout.navigation.projects'), code: 'PROJECT_MATRIX', icon: RocketOutlined, path: '/projects' },
  { key: 'tasks', label: t('layout.navigation.tasks'), code: 'TASK_FLOW', icon: PartitionOutlined, path: '/tasks' },
  { key: 'test', label: t('layout.navigation.test'), code: 'BUG_RADAR', icon: BugOutlined, path: '/test' },
  { key: 'documents', label: t('layout.navigation.documents'), code: 'DOCUMENT_VAULT', icon: FolderOpenOutlined, path: '/documents' },
  { key: 'changes', label: t('layout.navigation.changes'), code: 'RESOURCE_BOARD', icon: SwapOutlined, path: '/changes' },
])

const roleTabs = [
  { key: 'PM' as const, label: 'PM' },
  { key: 'DEV' as const, label: 'DEV' },
  { key: 'QA' as const, label: 'QA' },
]

const openCommandPalette = () => {
  commandPaletteRef.value?.open()
}

const handleNewMission = () => {
  router.push('/projects/new')
}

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

watch(
  () => route.path,
  (path) => {
    const matched = navItems.value.find((item) => path.startsWith(item.path))
    selectedKeys.value = matched ? [matched.key] : []
  },
  { immediate: true }
)
</script>

<style lang="scss" scoped>
.default-layout {
  min-height: 100vh;
  background: var(--surface-container-lowest);
}

/* ─── Sidebar ─── */
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: 256px;
  border-right: 1px solid var(--outline-variant);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  padding: 32px 0;
  z-index: var(--z-fixed);
}

.sidebar-brand {
  padding: 0 24px;
  margin-bottom: 40px;

  .brand-title {
    font-family: var(--font-mono);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-bold);
    color: #0ea5e9;
    letter-spacing: -0.04em;
    margin: 0;
  }

  .brand-version {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--text-muted);
    margin: 4px 0 0;
  }
}

.sidebar-nav {
  flex: 1;
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-tertiary);
  text-decoration: none;
  transition: all var(--duration-fast) var(--ease-out);
  font-size: var(--font-size-sm);

  &:hover {
    color: var(--primary);
    background: var(--surface-container-high);
  }

  &.active {
    color: var(--primary);
    font-weight: var(--font-weight-bold);
    background: rgba(137, 206, 255, 0.05);
    border-right: 2px solid var(--primary);
  }

  .nav-icon {
    font-size: 20px;
    flex-shrink: 0;
  }

  .nav-index {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.1em;
    color: var(--text-muted);
    width: 18px;
    text-align: right;
    flex-shrink: 0;
  }

  &.active .nav-index {
    color: var(--primary);
  }

  .nav-label-group {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .nav-label {
    font-size: 13px;
    line-height: 1.2;
  }

  .nav-code {
    font-family: var(--font-mono-label);
    font-size: 9px;
    letter-spacing: 0.12em;
    opacity: 0.6;
    text-transform: uppercase;
  }
}

.sidebar-bottom {
  padding: 0 16px;
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.new-mission-btn {
  width: 100%;
  background: #0ea5e9;
  color: #fff;
  border: none;
  padding: 10px 16px;
  border-radius: var(--radius-lg);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: opacity var(--duration-fast);

  &:hover {
    opacity: 0.9;
  }
}

.bottom-links {
  border-top: 1px solid var(--outline-variant);
  padding-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.bottom-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border-radius: var(--radius-sm);
  color: var(--text-tertiary);
  text-decoration: none;
  font-size: var(--font-size-sm);
  transition: all var(--duration-fast);

  &:hover {
    color: #0ea5e9;
  }

  .bottom-icon {
    font-size: 18px;
  }
}

/* ─── Header ─── */
.header {
  position: fixed;
  top: 0;
  right: 0;
  left: 256px;
  height: 64px;
  border-bottom: 1px solid var(--outline-variant);
  background: var(--surface);
  backdrop-filter: blur(12px);
  z-index: var(--z-sticky);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 32px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;

  .page-title {
    font-family: var(--font-mono);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    color: #0ea5e9;
  }
}

.sync-indicator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  font-family: var(--font-mono-label);
  font-size: 10px;
  letter-spacing: 0.16em;
  color: var(--text-tertiary);
  text-transform: uppercase;

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent-success, #22c55e);
    box-shadow: 0 0 8px var(--accent-success, #22c55e);
    animation: sync-pulse 2s ease-in-out infinite;
  }

  &__label {
    color: var(--accent-success, #22c55e);
    font-weight: var(--font-weight-bold);
  }

  &__ts {
    font-family: var(--font-mono-data);
    color: var(--text-secondary);
    letter-spacing: 0.06em;
  }
}

@keyframes sync-pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.55;
    transform: scale(0.85);
  }
}

.header-nav {
  display: flex;
  align-items: center;
  gap: 24px;
}

.header-tab {
  font-family: var(--font-mono);
  font-size: var(--font-size-sm);
  color: var(--text-tertiary);
  padding-bottom: 4px;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all var(--duration-fast);

  &:hover {
    color: #0ea5e9;
  }

  &.active {
    color: #0ea5e9;
    border-bottom-color: #0ea5e9;
  }
}

.role-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
}

.role-tab {
  font-family: var(--font-mono-label);
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-muted);
  background: transparent;
  border: 1px solid transparent;
  padding: 4px 12px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: color var(--duration-fast) var(--ease-out),
    background var(--duration-fast) var(--ease-out),
    border-color var(--duration-fast) var(--ease-out),
    box-shadow var(--duration-fast) var(--ease-out);

  &:hover {
    color: var(--text-primary);
  }

  &--active {
    color: var(--primary);
    background: rgba(14, 165, 233, 0.1);
    border-color: rgba(14, 165, 233, 0.2);
    box-shadow: 0 0 12px rgba(14, 165, 233, 0.4);
    font-weight: var(--font-weight-bold);
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-box {
  position: relative;

  .search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-muted);
    font-size: 16px;
  }

  .search-input {
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-lg);
    padding: 6px 16px 6px 36px;
    font-size: var(--font-size-sm);
    width: 256px;
    color: var(--text-primary);
    outline: none;
    transition: all var(--duration-fast);

    &::placeholder {
      color: var(--text-muted);
    }

    &:focus {
      border-color: #0ea5e9;
    }
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  border-left: 1px solid var(--outline-variant);
  padding-left: 16px;
}

.action-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  color: var(--text-tertiary);
  font-size: 18px;
  cursor: pointer;
  transition: all var(--duration-fast);

  &:hover {
    color: #0ea5e9;
    background: var(--surface-container);
  }
}

.user-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 2px;
  border-radius: 50%;
  border: none;
  background: transparent;
  cursor: pointer;
  margin-left: 8px;
}

.user-avatar {
  border: 1px solid var(--outline-variant);
}

/* ─── Content ─── */
.content {
  margin-left: 256px;
  margin-top: 64px;
  padding: 32px;
  padding-bottom: 128px;
  min-height: calc(100vh - 64px);
  background: var(--surface-container-lowest);
}
</style>
