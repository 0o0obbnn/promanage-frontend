<template>
  <aside class="kb-sidebar">
    <div class="kb-sidebar__content">
      <!-- Libraries Section -->
      <div class="kb-sidebar__section">
        <MonoLabel muted class="kb-sidebar__section-title">Libraries</MonoLabel>
        <div class="kb-sidebar__nav-list">
          <a
            v-for="cat in categories"
            :key="cat.key"
            :class="[
              'kb-sidebar__nav-item',
              { active: activeCategory === cat.key }
            ]"
            @click="handleCategoryClick(cat.key)"
          >
            <div class="kb-sidebar__nav-left">
              <component :is="cat.icon" class="kb-sidebar__nav-icon" :style="{ color: cat.color }" />
              <span class="kb-sidebar__nav-label">{{ cat.label }}</span>
            </div>
            <span
              v-if="cat.count !== undefined"
              class="kb-sidebar__nav-count"
              :style="cat.badgeStyle"
            >
              {{ cat.count }}
            </span>
          </a>
        </div>
      </div>

      <!-- Favorites Section -->
      <div class="kb-sidebar__section kb-sidebar__section--bordered">
        <MonoLabel muted class="kb-sidebar__section-title">我的收藏</MonoLabel>
        <div class="kb-sidebar__favorites">
          <div
            v-for="item in favorites"
            :key="item.id"
            class="kb-sidebar__favorite-item"
            @click="$emit('favorite-click', item.id)"
          >
            <StarFilled class="kb-sidebar__favorite-icon" />
            <span class="kb-sidebar__favorite-label">{{ item.title }}</span>
          </div>
        </div>
      </div>

      <!-- Recent Section -->
      <div class="kb-sidebar__section kb-sidebar__section--bordered">
        <MonoLabel muted class="kb-sidebar__section-title">最近浏览</MonoLabel>
        <div class="kb-sidebar__recent">
          <div
            v-for="item in recentItems"
            :key="item.id"
            class="kb-sidebar__recent-item"
            @click="$emit('recent-click', item.id)"
          >
            <span class="kb-sidebar__recent-title">{{ item.title }}</span>
            <MonoLabel size="xs" muted>{{ item.time }}</MonoLabel>
          </div>
        </div>
      </div>
    </div>

    <!-- Bottom Actions -->
    <div class="kb-sidebar__bottom">
      <button class="kb-sidebar__bottom-btn" @click="$emit('archive')">
        <FolderOpenOutlined />
        <MonoLabel size="sm">ARCHIVE_X</MonoLabel>
      </button>
      <button class="kb-sidebar__bottom-btn" @click="$emit('settings')">
        <ControlOutlined />
        <MonoLabel size="sm">SYSTEM_PREF</MonoLabel>
      </button>
    </div>
  </aside>
</template>

<script setup lang="ts">
import {
  FolderOutlined,
  FileTextOutlined,
  LayoutOutlined,
  CodeOutlined,
  CalendarOutlined,
  StarFilled,
  FolderOpenOutlined,
  ControlOutlined
} from '@ant-design/icons-vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'

interface Category {
  key: string
  label: string
  icon: any
  color: string
  count?: number
  badgeStyle?: Record<string, string>
}

interface FavoriteItem {
  id: number
  title: string
}

interface RecentItem {
  id: number
  title: string
  time: string
}

const props = defineProps<{
  activeCategory: string
}>()

const emit = defineEmits<{
  (e: 'category-change', key: string): void
  (e: 'favorite-click', id: number): void
  (e: 'recent-click', id: number): void
  (e: 'archive'): void
  (e: 'settings'): void
}>()

const handleCategoryClick = (key: string) => {
  emit('category-change', key)
}

const categories: Category[] = [
  {
    key: 'all',
    label: '全部文档',
    icon: FolderOutlined,
    color: '#a78bfa',
    count: 247
  },
  {
    key: 'prd',
    label: '产品需求 PRD',
    icon: FileTextOutlined,
    color: '#89ceff',
    count: 42,
    badgeStyle: { background: 'rgba(137, 206, 255, 0.15)', color: '#89ceff' }
  },
  {
    key: 'design',
    label: '设计文档',
    icon: LayoutOutlined,
    color: '#a78bfa',
    count: 28,
    badgeStyle: { background: 'rgba(167, 139, 250, 0.15)', color: '#a78bfa' }
  },
  {
    key: 'tech',
    label: '技术规范',
    icon: CodeOutlined,
    color: '#5de6ff',
    count: 35,
    badgeStyle: { background: 'rgba(93, 230, 255, 0.15)', color: '#5de6ff' }
  },
  {
    key: 'meeting',
    label: '会议纪要',
    icon: CalendarOutlined,
    color: '#ffb86e',
    count: 67,
    badgeStyle: { background: 'rgba(255, 184, 110, 0.15)', color: '#ffb86e' }
  }
]

const favorites: FavoriteItem[] = [
  { id: 1, title: 'Phoenix 项目主文档' },
  { id: 2, title: '2026 UI 路线图' }
]

const recentItems: RecentItem[] = [
  { id: 3, title: '支付模块接口文档', time: '2 小时前' },
  { id: 4, title: '新员工入职手册', time: '5 小时前' }
]
</script>

<style scoped lang="scss">
.kb-sidebar {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: calc(100vh - 96px - 32px);
  overflow: hidden;
  background: transparent;

  &__content {
    flex: 1;
    padding: 24px;
    overflow-y: auto;
    min-height: 0;
  }

  &__section {
    &--bordered {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid rgba(62, 72, 80, 0.3);
    }
  }

  &__section-title {
    display: block;
    margin-bottom: 12px;
  }

  &__nav-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  &__nav-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: all 0.2s ease;
    border-left: 2px solid transparent;

    &:hover {
      background: var(--surface-variant);
    }

    &.active {
      background: var(--surface-variant);
      border-left-color: #a78bfa;
    }
  }

  &__nav-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  &__nav-icon {
    font-size: 18px;
    transition: transform 0.2s ease;

    .kb-sidebar__nav-item:hover & {
      transform: translateX(2px);
    }
  }

  &__nav-label {
    font-size: 14px;
    color: var(--text-secondary);

    .kb-sidebar__nav-item.active & {
      font-weight: 500;
      color: var(--text-primary);
    }
  }

  &__nav-count {
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.12em;
    padding: 2px 6px;
    border-radius: var(--radius-sm);
    color: var(--text-muted);

    .kb-sidebar__nav-item.active & {
      background: rgba(167, 139, 250, 0.15) !important;
      color: #a78bfa !important;
    }
  }

  &__favorites {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 0 8px;
  }

  &__favorite-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--text-tertiary);
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: var(--text-primary);
    }
  }

  &__favorite-icon {
    font-size: 14px;
    color: #f59e0b;
  }

  &__favorite-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__recent {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 0 8px;
  }

  &__recent-item {
    display: flex;
    flex-direction: column;
    gap: 2px;
    cursor: pointer;

    &:hover .kb-sidebar__recent-title {
      color: var(--primary);
    }
  }

  &__recent-title {
    font-size: 12px;
    color: var(--text-tertiary);
    transition: color 0.2s ease;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__bottom {
    padding: 12px 16px;
    border-top: 1px solid var(--outline-variant);
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__bottom-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 12px;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    background: transparent;
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.12em;

    &:hover {
      color: var(--text-primary);
      background: var(--surface-variant);
    }
  }
}
</style>
