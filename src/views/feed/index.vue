<template>
  <div class="feed-view-container page-slide-enter-active">
    <!-- Top Tactical Deck -->
    <div class="tactical-deck">
      <div class="deck-left">
        <h2 class="doc-title">SYSTEM_FEED_TIMELINE</h2>
        <span class="cyber-badge">EVENT_TELEMETRY_V2</span>
      </div>
      <div class="deck-right">
        <!-- Feed Type Quick Filters -->
        <div class="feed-filter-tabs">
          <button
            v-for="tab in filterTabs"
            :key="tab.key"
            type="button"
            class="filter-tab"
            :class="{ 'filter-tab--active': activeType === tab.key }"
            @click="handleTypeChange(tab.key)"
          >
            <component :is="tab.icon" class="tab-icon" />
            <span class="tab-label">{{ tab.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Main Content Area -->
    <div class="feed-layout-container">
      <div class="timeline-wrapper glass-card">
        <a-spin :spinning="loading">
          <div v-if="feedItems.length === 0 && !loading" class="empty-state">
            <a-empty description="NO_FEED_EVENTS_RECORDED" />
          </div>

          <div v-else class="cyber-timeline">
            <!-- Timeline vertical line -->
            <div class="timeline-line"></div>

            <div
              v-for="item in feedItems"
              :key="item.id"
              class="timeline-item-container"
            >
              <!-- Timeline node dot -->
              <div class="timeline-node" :class="item.type">
                <div class="node-pulse"></div>
              </div>

              <!-- Timeline event card -->
              <div class="timeline-card glowing-border" @click="navigateTo(item.entityUrl)">
                <div class="card-header-row">
                  <div class="user-info">
                    <a-avatar class="user-avatar" :size="24">
                      {{ item.creator.name.slice(0, 2).toUpperCase() }}
                    </a-avatar>
                    <span class="user-name">{{ item.creator.name }}</span>
                    <span class="action-label">{{ item.action }}</span>
                    <span class="entity-title">{{ item.title }}</span>
                  </div>
                  <div class="card-meta">
                    <span class="type-badge" :class="item.type">{{ getTypeLabel(item.type) }}</span>
                    <span class="time-label">{{ formatTime(item.createdAt) }}</span>
                  </div>
                </div>

                <div v-if="item.content" class="card-body-content">
                  <p class="content-text">{{ item.content }}</p>
                </div>

                <div class="card-footer-row">
                  <span class="entity-id-badge">REF_ID: #{{ item.entityId }}</span>
                  <a-button type="link" size="small" class="btn-goto">
                    OPEN_RECORD ↗
                  </a-button>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="total > pageSize" class="pagination-wrapper">
            <a-pagination
              v-model:current="currentPage"
              v-model:page-size="pageSize"
              :total="total"
              show-less-items
              class="cyber-pagination"
              @change="handlePageChange"
            />
          </div>
        </a-spin>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  BellOutlined,
  ProjectOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined
} from '@ant-design/icons-vue'
import { useFeedStore } from '@/stores/modules/feed'
import type { FeedType } from '@/api/modules/feed'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

const router = useRouter()
const feedStore = useFeedStore()

// State
const activeType = ref<FeedType | 'all'>('all')
const currentPage = ref(1)
const pageSize = ref(10)

const feedItems = computed(() => feedStore.feedItems)
const total = computed(() => feedStore.total)
const loading = computed(() => feedStore.loading)

// Filter tabs definition
const filterTabs = [
  { key: 'all' as const, label: '全部动态', icon: BellOutlined },
  { key: 'project' as const, label: '项目矩阵', icon: ProjectOutlined },
  { key: 'document' as const, label: '文档库', icon: FileTextOutlined },
  { key: 'task' as const, label: '任务流', icon: CheckCircleOutlined },
  { key: 'change' as const, label: '资源沙盘', icon: ExclamationCircleOutlined }
]

// Labels mapping
const getTypeLabel = (type: FeedType) => {
  const map = {
    project: '项目',
    document: '文档',
    task: '任务',
    change: '变更'
  }
  return map[type] || '未知'
}

// Time formatter
const formatTime = (time: string) => {
  return dayjs(time).fromNow()
}

// Fetch helper
const fetchFeedList = async () => {
  const res = await feedStore.fetchFeed({
    page: currentPage.value,
    pageSize: pageSize.value,
    type: activeType.value === 'all' ? undefined : activeType.value
  })
  if (!res.success) {
    message.error(res.error)
  }
}

// Event handlers
const handleTypeChange = (type: FeedType | 'all') => {
  activeType.value = type
  currentPage.value = 1
  fetchFeedList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchFeedList()
}

const navigateTo = (url: string) => {
  router.push(url)
}

onMounted(() => {
  fetchFeedList()
})
</script>

<style scoped lang="scss">
.feed-view-container {
  min-height: calc(100vh - 128px);
  padding: 0 0 32px 0;
}

/* Tactical Header Deck */
.tactical-deck {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--outline-variant);
  padding-bottom: 16px;
}

.deck-left {
  display: flex;
  align-items: center;
  gap: 12px;

  .doc-title {
    font-family: var(--font-display);
    font-size: var(--font-size-2xl);
    color: var(--text-primary);
    margin: 0;
  }

  .cyber-badge {
    font-family: var(--font-mono);
    font-size: 10px;
    color: var(--primary);
    background: rgba(14, 165, 233, 0.1);
    border: 1px solid rgba(14, 165, 233, 0.2);
    padding: 2px 6px;
    border-radius: var(--radius-sm);
  }
}

/* Filter Tabs */
.feed-filter-tabs {
  display: flex;
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 4px;
  gap: 4px;
}

.filter-tab {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 16px;
  border-radius: var(--radius-lg);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all var(--duration-fast);

  &:hover {
    color: var(--text-primary);
  }

  &--active {
    color: #0ea5e9;
    background: var(--surface);
    border: 1px solid rgba(14, 165, 233, 0.2);
    box-shadow: var(--shadow-xs);
  }

  .tab-icon {
    font-size: var(--font-size-sm);
  }

  .tab-label {
    font-weight: 500;
  }
}

/* Layout container */
.feed-layout-container {
  display: flex;
  flex-direction: column;
}

.glass-card {
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 0;

  :deep(.ant-empty-description) {
    font-family: var(--font-mono);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
}

/* Cyber Timeline styling */
.cyber-timeline {
  position: relative;
  padding: 8px 0;
  display: flex;
  flex-direction: column;
  gap: 24px;

  .timeline-line {
    position: absolute;
    left: 20px;
    top: 12px;
    bottom: 12px;
    width: 2px;
    background: linear-gradient(to bottom, var(--outline-variant) 0%, rgba(255,255,255,0.02) 100%);
  }
}

.timeline-item-container {
  position: relative;
  padding-left: 56px;
  display: flex;
}

/* Timeline dot */
.timeline-node {
  position: absolute;
  left: 10px;
  top: 20px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--surface-container-high);
  border: 2px solid var(--outline);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2;

  .node-pulse {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--outline);
    transition: transform 0.3s;
  }

  &.project {
    border-color: #0ea5e9;
    .node-pulse {
      background: #0ea5e9;
      box-shadow: 0 0 8px #0ea5e9;
    }
  }

  &.document {
    border-color: #a855f7;
    .node-pulse {
      background: #a855f7;
      box-shadow: 0 0 8px #a855f7;
    }
  }

  &.task {
    border-color: #10b981;
    .node-pulse {
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
    }
  }

  &.change {
    border-color: #f97316;
    .node-pulse {
      background: #f97316;
      box-shadow: 0 0 8px #f97316;
    }
  }
}

.timeline-item-container:hover {
  .timeline-node {
    .node-pulse {
      transform: scale(1.3);
    }
  }
}

/* Event Card */
.timeline-card {
  flex: 1;
  background: var(--surface-container-high);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  padding: 16px;
  cursor: pointer;
  transition: all var(--duration-base) var(--ease-out);

  &:hover {
    background: var(--surface-container-highest);
    transform: translateX(4px);
  }

  .card-header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;

    .user-avatar {
      background: var(--primary);
      color: var(--surface);
      font-weight: var(--font-weight-bold);
      font-size: 11px;
    }

    .user-name {
      font-weight: 500;
      color: var(--text-primary);
    }

    .action-label {
      color: var(--text-muted);
      font-size: var(--font-size-sm);
    }

    .entity-title {
      font-weight: var(--font-weight-semibold);
      color: var(--text-primary);
    }
  }

  .card-meta {
    display: flex;
    align-items: center;
    gap: 12px;

    .type-badge {
      font-family: var(--font-mono);
      font-size: 10px;
      padding: 1px 6px;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;

      &.project {
        color: #0ea5e9;
        background: rgba(14, 165, 233, 0.1);
        border-color: rgba(14, 165, 233, 0.2);
      }

      &.document {
        color: #a855f7;
        background: rgba(168, 85, 247, 0.1);
        border-color: rgba(168, 85, 247, 0.2);
      }

      &.task {
        color: #10b981;
        background: rgba(16, 185, 129, 0.1);
        border-color: rgba(16, 185, 129, 0.2);
      }

      &.change {
        color: #f97316;
        background: rgba(249, 115, 22, 0.1);
        border-color: rgba(249, 115, 22, 0.2);
      }
    }

    .time-label {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
    }
  }

  .card-body-content {
    margin-top: 12px;
    background: var(--surface-container-lowest);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-sm);
    padding: 12px;

    .content-text {
      margin: 0;
      font-size: var(--font-size-sm);
      color: var(--text-secondary);
      line-height: 1.6;
    }
  }

  .card-footer-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px dashed var(--outline-variant);

    .entity-id-badge {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--text-muted);
    }

    .btn-goto {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--primary);
      padding: 0;
      height: auto;
      
      &:hover {
        color: #38bdf8;
      }
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px dashed var(--outline-variant);

  :deep(.ant-pagination) {
    .ant-pagination-item {
      background: var(--surface-container-high);
      border-color: var(--outline-variant);

      a {
        color: var(--text-secondary);
      }

      &:hover, &-active {
        border-color: var(--primary);
        a {
          color: var(--primary);
        }
      }
    }

    .ant-pagination-prev, .ant-pagination-next {
      .ant-pagination-item-link {
        background: var(--surface-container-high);
        border-color: var(--outline-variant);
        color: var(--text-secondary);
      }

      &:hover .ant-pagination-item-link {
        border-color: var(--primary);
        color: var(--primary);
      }
    }
  }
}
</style>
