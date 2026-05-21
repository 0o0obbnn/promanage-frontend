<template>
  <div class="search-view-container page-slide-enter-active">
    <!-- Top Tactical Deck -->
    <div class="tactical-deck">
      <div class="deck-left">
        <a-button class="btn-back" @click="handleBack">
          <ArrowLeftOutlined />
          BACK_TO_DASHBOARD
        </a-button>
        <div class="doc-title-section">
          <h2 class="doc-title">SYSTEM_GLOBAL_SEARCH</h2>
          <span class="cyber-badge">SEARCH_INDEXER_V2</span>
        </div>
      </div>
      <div class="deck-right">
        <span class="sync-indicator">
          <span class="sync-indicator__dot"></span>
          <span class="sync-indicator__label">OPS_READY</span>
        </span>
      </div>
    </div>

    <!-- Main Grid -->
    <div class="search-layout-grid">
      <!-- Left Filters panel -->
      <aside class="glass-card filters-sidebar">
        <div class="panel-header-wrapper">
          <h3 class="panel-header">FILTER_PARAMETERS</h3>
          <span class="header-code">FLTR_01</span>
        </div>
        
        <a-form layout="vertical" class="cyber-form">
          <a-form-item label="SEARCH_SCOPE">
            <a-checkbox-group v-model:value="searchScope" class="cyber-checkbox-group" @change="handleFilterChange">
              <div class="checkbox-wrapper">
                <a-checkbox value="project">
                  <span class="cb-label">
                    <ProjectOutlined class="icon-project" />
                    项目 (Projects)
                  </span>
                </a-checkbox>
                <a-checkbox value="document">
                  <span class="cb-label">
                    <FileTextOutlined class="icon-document" />
                    文档 (Documents)
                  </span>
                </a-checkbox>
                <a-checkbox value="task">
                  <span class="cb-label">
                    <CheckCircleOutlined class="icon-task" />
                    任务 (Tasks)
                  </span>
                </a-checkbox>
                <a-checkbox value="change">
                  <span class="cb-label">
                    <ExclamationCircleOutlined class="icon-change" />
                    变更 (Changes)
                  </span>
                </a-checkbox>
              </div>
            </a-checkbox-group>
          </a-form-item>

          <a-form-item label="TIME_SPAN">
            <a-range-picker
              v-model:value="dateRange"
              style="width: 100%"
              class="cyber-range-picker"
              value-format="YYYY-MM-DD"
              :placeholder="['START_DATE', 'END_DATE']"
              @change="handleFilterChange"
            />
          </a-form-item>

          <a-form-item label="CREATOR_INDEX">
            <a-select
              v-model:value="creatorId"
              placeholder="SELECT CREATOR"
              show-search
              allow-clear
              class="cyber-select"
              :filter-option="filterUserOption"
              @change="handleFilterChange"
            >
              <a-select-option
                v-for="user in users"
                :key="user.id"
                :value="user.id"
              >
                {{ user.realName || user.username }}
              </a-select-option>
            </a-select>
          </a-form-item>
          
          <a-button block class="cyber-btn-reset" @click="resetFilters">
            RESET_FILTERS
          </a-button>
        </a-form>
      </aside>

      <!-- Right Results panel -->
      <main class="results-main">
        <!-- Large Search Bar -->
        <div class="glass-card search-input-card">
          <a-input-search
            v-model:value="keyword"
            placeholder="搜索项目、文档、任务、变更请求..."
            size="large"
            enter-button="EXEC_QUERY"
            class="cyber-search-input"
            :loading="loading"
            @search="triggerSearch"
          >
            <template #prefix>
              <SearchOutlined class="input-search-icon" />
            </template>
          </a-input-search>
        </div>

        <!-- Stats & Results list -->
        <div class="results-list-container glass-card">
          <div class="results-header">
            <span v-if="!loading" class="stats-text">
              FOUND {{ total }} MATCHING RECORD(S) IN CURRENT MATRIX
            </span>
            <span v-else class="stats-text">
              QUERYING INDEX METRICS...
            </span>
          </div>

          <a-spin :spinning="loading">
            <!-- Empty state -->
            <div v-if="results.length === 0 && !loading" class="empty-state">
              <a-empty description="NO_SEARCH_MATCHES_FOUND" />
            </div>

            <!-- List items -->
            <div v-else class="results-list">
              <div
                v-for="item in results"
                :key="`${item.type}-${item.id}`"
                class="result-card glowing-border"
                @click="navigateTo(item.url)"
              >
                <!-- Left: Icon & Badge -->
                <div class="item-icon-wrapper" :class="item.type">
                  <component :is="getTypeIcon(item.type)" />
                </div>

                <!-- Right: Details -->
                <div class="item-details">
                  <div class="item-title-row">
                    <!-- eslint-disable-next-line vue/no-v-html -->
                    <h4 class="item-title" v-html="renderTitle(item)"></h4>
                    <span class="type-tag" :class="item.type">{{ getTypeLabel(item.type) }}</span>
                  </div>

                  <!-- eslint-disable-next-line vue/no-v-html -->
                  <p class="item-content" v-html="renderContent(item)"></p>

                  <div class="item-meta">
                    <span class="meta-item creator">
                      <UserOutlined />
                      <span class="label">CREATOR:</span>
                      <span class="val">{{ item.creator?.name || 'SYSTEM' }}</span>
                    </span>
                    <span class="meta-item date">
                      <CalendarOutlined />
                      <span class="label">TIMESTAMP:</span>
                      <span class="val">{{ formatTime(item.createdAt) }}</span>
                    </span>
                    <span class="meta-item id-badge">
                      <span class="label">ID:</span>
                      <span class="val">#{{ item.id }}</span>
                    </span>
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
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  SearchOutlined,
  UserOutlined,
  CalendarOutlined,
  ProjectOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ArrowLeftOutlined
} from '@ant-design/icons-vue'
import { searchApi } from '@/api/modules/search'
import type { SearchResultItem, SearchType } from '@/api/modules/search'
import { getUserList } from '@/api/modules/user'
import type { User } from '@/api/modules/user'
import { sanitizeHtml } from '@/utils/security'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.locale('zh-cn')

const route = useRoute()
const router = useRouter()

// Reactive state
const keyword = ref('')
const searchScope = ref<string[]>(['project', 'document', 'task', 'change'])
const dateRange = ref<[dayjs.Dayjs, dayjs.Dayjs] | null>(null)
const creatorId = ref<number>()
const users = ref<User[]>([])

const loading = ref(false)
const results = ref<SearchResultItem[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// Load creators list
const loadUsers = async () => {
  try {
    const res = await getUserList({ page: 1, pageSize: 100 })
    users.value = res.list
  } catch (error) {
    console.error('Failed to load user list:', error)
  }
}

// Map types to Icons
const getTypeIcon = (type: SearchType) => {
  const iconMap = {
    project: ProjectOutlined,
    document: FileTextOutlined,
    task: CheckCircleOutlined,
    change: ExclamationCircleOutlined
  }
  return iconMap[type as keyof typeof iconMap] || SearchOutlined
}

// Map types to labels
const getTypeLabel = (type: SearchType) => {
  const labelMap = {
    project: '项目',
    document: '文档',
    task: '任务',
    change: '变更'
  }
  return labelMap[type as keyof typeof labelMap] || '未知'
}

// Format date relative
const formatTime = (time: string) => {
  return dayjs(time).fromNow()
}

// Render highlighted title safely
const renderTitle = (item: SearchResultItem) => {
  const rawHtml = item.highlight?.title || item.title
  return sanitizeHtml(rawHtml, {
    ALLOWED_TAGS: ['mark'],
    ALLOWED_ATTR: ['class']
  })
}

// Render highlighted content safely
const renderContent = (item: SearchResultItem) => {
  const rawHtml = item.highlight?.content || item.description || item.content || ''
  return sanitizeHtml(rawHtml, {
    ALLOWED_TAGS: ['mark'],
    ALLOWED_ATTR: ['class']
  })
}

// Reset filter values
const resetFilters = () => {
  searchScope.value = ['project', 'document', 'task', 'change']
  dateRange.value = null
  creatorId.value = undefined
  currentPage.value = 1
  updateRoute()
}

// Update route query based on current values
const updateRoute = () => {
  const query: Record<string, string | string[] | number | undefined> = {
    q: keyword.value.trim() || undefined,
    scope: searchScope.value.length > 0 ? searchScope.value : undefined,
    creatorId: creatorId.value || undefined,
    startDate: dateRange.value?.[0] ? dayjs(dateRange.value[0]).format('YYYY-MM-DD') : undefined,
    endDate: dateRange.value?.[1] ? dayjs(dateRange.value[1]).format('YYYY-MM-DD') : undefined,
    page: currentPage.value > 1 ? currentPage.value : undefined
  }
  router.push({ path: '/search', query })
}

// Handle trigger from filter changes
const handleFilterChange = () => {
  currentPage.value = 1
  updateRoute()
}

// Handle trigger from search button
const triggerSearch = () => {
  currentPage.value = 1
  updateRoute()
}

// Handle pagination change
const handlePageChange = (page: number) => {
  currentPage.value = page
  updateRoute()
}

// Navigate back to dashboard
const handleBack = () => {
  router.push('/dashboard')
}

// Navigate to entity detail page
const navigateTo = (url: string) => {
  router.push(url)
}

// Search users option filtering
const filterUserOption = (input: string, option: { children?: Array<{ children?: string }> }) => {
  return option.children?.[0]?.children?.toLowerCase().includes(input.toLowerCase()) ?? false
}

// Fetch search results from API
const fetchResults = async () => {
  loading.value = true
  try {
    const params = {
      keyword: keyword.value,
      scope: searchScope.value,
      creatorId: creatorId.value,
      startDate: dateRange.value?.[0] ? dayjs(dateRange.value[0]).format('YYYY-MM-DD') : undefined,
      endDate: dateRange.value?.[1] ? dayjs(dateRange.value[1]).format('YYYY-MM-DD') : undefined,
      page: currentPage.value,
      pageSize: pageSize.value
    }
    const res = await searchApi.search(params)
    results.value = res.list
    total.value = res.total
  } catch {
    message.error('搜索请求执行失败')
  } finally {
    loading.value = false
  }
}

// Debounce helper for live keyword search
let debounceTimer: ReturnType<typeof setTimeout> | null = null
watch(keyword, (newVal) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    // Only update route if the keyword actually changed and differs from route query
    if (newVal.trim() !== (route.query.q || '').toString().trim()) {
      currentPage.value = 1
      updateRoute()
    }
  }, 500)
})

// Watch route queries to trigger reload
watch(
  () => route.query,
  (newQuery) => {
    const q = (newQuery.q as string) || ''
    if (keyword.value !== q) {
      keyword.value = q
    }
    
    if (newQuery.scope) {
      searchScope.value = Array.isArray(newQuery.scope)
        ? (newQuery.scope as string[])
        : [newQuery.scope as string]
    } else {
      searchScope.value = ['project', 'document', 'task', 'change']
    }

    creatorId.value = newQuery.creatorId ? Number(newQuery.creatorId) : undefined
    
    if (newQuery.startDate && newQuery.endDate) {
      dateRange.value = [dayjs(newQuery.startDate as string), dayjs(newQuery.endDate as string)]
    } else {
      dateRange.value = null
    }

    currentPage.value = newQuery.page ? Number(newQuery.page) : 1

    fetchResults()
  },
  { immediate: true }
)

// Mount lifecycle hook
onMounted(() => {
  loadUsers()
})
</script>

<style scoped lang="scss">
.search-view-container {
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
  gap: 16px;

  .btn-back {
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    background: transparent;
    color: var(--text-tertiary);
    border: 1px solid var(--outline-variant);
    height: 32px;
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
    transition: all var(--duration-fast) var(--ease-out);

    &:hover {
      color: var(--primary);
      border-color: var(--primary);
      box-shadow: 0 0 8px rgba(14, 165, 233, 0.3);
    }
  }

  .doc-title-section {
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
}

.deck-right {
  .sync-indicator {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-size: 10px;

    &__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent-success);
      box-shadow: 0 0 8px var(--accent-success);
    }

    &__label {
      color: var(--text-muted);
    }
  }
}

/* Grid Layout */
.search-layout-grid {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
  align-items: start;
}

/* Glass Card styles */
.glass-card {
  background: var(--surface-container);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

/* Filters Sidebar */
.filters-sidebar {
  .panel-header-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 8px;
    border-bottom: 1px dashed var(--outline-variant);

    .panel-header {
      font-family: var(--font-mono);
      font-size: var(--font-size-sm);
      color: var(--text-secondary);
      letter-spacing: 0.05em;
    }

    .header-code {
      font-family: var(--font-mono);
      font-size: 10px;
      color: var(--text-muted);
    }
  }

  .cyber-form {
    :deep(.ant-form-item) {
      margin-bottom: 20px;

      .ant-form-item-label > label {
        font-family: var(--font-mono);
        font-size: 11px;
        color: var(--text-muted);
        letter-spacing: 0.05em;
      }
    }
  }

  .cyber-checkbox-group {
    width: 100%;

    .checkbox-wrapper {
      display: flex;
      flex-direction: column;
      gap: 12px;

      :deep(.ant-checkbox-wrapper) {
        color: var(--text-secondary);
        font-size: var(--font-size-sm);
        margin: 0;

        &:hover .ant-checkbox-inner {
          border-color: var(--primary);
        }
      }

      .cb-label {
        display: flex;
        align-items: center;
        gap: 8px;

        .icon-project { color: #0ea5e9; }
        .icon-document { color: #a855f7; }
        .icon-task { color: #10b981; }
        .icon-change { color: #f97316; }
      }
    }
  }

  .cyber-range-picker {
    background: var(--surface-container-high) !important;
    border-color: var(--outline-variant);
    
    :deep(.ant-picker-input > input) {
      font-family: var(--font-mono);
      color: var(--text-primary);
      font-size: 12px;
    }

    :deep(.ant-picker-suffix) {
      color: var(--text-muted);
    }
  }

  .cyber-select {
    width: 100%;
    
    :deep(.ant-select-selector) {
      background: var(--surface-container-high) !important;
      border-color: var(--outline-variant);
      color: var(--text-primary);
    }
  }

  .cyber-btn-reset {
    font-family: var(--font-mono);
    font-size: var(--font-size-xs);
    background: transparent;
    border: 1px solid var(--outline-variant);
    color: var(--text-secondary);
    margin-top: 8px;
    height: 36px;
    transition: all var(--duration-fast);

    &:hover {
      color: var(--accent-error);
      border-color: var(--accent-error);
      background: rgba(236, 72, 153, 0.05);
      box-shadow: 0 0 8px rgba(236, 72, 153, 0.2);
    }
  }
}

/* Results main area */
.results-main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.search-input-card {
  padding: 12px;

  .cyber-search-input {
    :deep(.ant-input-lg) {
      background: var(--surface-container-high);
      border-color: var(--outline-variant);
      color: var(--text-primary);
      height: 48px;

      &:focus {
        border-color: var(--primary);
        box-shadow: 0 0 8px rgba(14, 165, 233, 0.3);
      }
    }

    :deep(.ant-input-search-button) {
      height: 48px;
      background: var(--primary);
      border-color: var(--primary);
      font-family: var(--font-mono);
      font-weight: var(--font-weight-semibold);
      letter-spacing: 0.05em;

      &:hover {
        background: #0284c7;
        border-color: #0284c7;
        box-shadow: 0 0 12px rgba(14, 165, 233, 0.5);
      }
    }

    .input-search-icon {
      color: var(--text-muted);
    }
  }
}

/* Results list */
.results-list-container {
  min-height: 400px;
  display: flex;
  flex-direction: column;

  .results-header {
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--outline-variant);
    
    .stats-text {
      font-family: var(--font-mono);
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      letter-spacing: 0.05em;
    }
  }
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  flex: 1;
  padding: 60px 0;

  :deep(.ant-empty-description) {
    font-family: var(--font-mono);
    color: var(--text-muted);
    font-size: var(--font-size-xs);
  }
}

.results-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.result-card {
  display: flex;
  gap: 16px;
  padding: 16px;
  background: var(--surface-container-high);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--duration-base) var(--ease-out);

  &:hover {
    background: var(--surface-container-highest);
    transform: translateY(-2px);
  }

  .item-icon-wrapper {
    width: 40px;
    height: 40px;
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    flex-shrink: 0;

    &.project {
      background: rgba(14, 165, 233, 0.1);
      border: 1px solid rgba(14, 165, 233, 0.2);
      color: #0ea5e9;
    }

    &.document {
      background: rgba(168, 85, 247, 0.1);
      border: 1px solid rgba(168, 85, 247, 0.2);
      color: #a855f7;
    }

    &.task {
      background: rgba(16, 185, 129, 0.1);
      border: 1px solid rgba(16, 185, 129, 0.2);
      color: #10b981;
    }

    &.change {
      background: rgba(249, 115, 22, 0.1);
      border: 1px solid rgba(249, 115, 22, 0.2);
      color: #f97316;
    }
  }

  .item-details {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;

    .item-title-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;

      .item-title {
        font-size: var(--font-size-base);
        font-weight: var(--font-weight-semibold);
        color: var(--text-primary);
        margin: 0;
        
        :deep(.cyber-highlight) {
          background: rgba(14, 165, 233, 0.25);
          color: #38bdf8;
          border-bottom: 2px solid #0ea5e9;
          padding: 0 2px;
          border-radius: var(--radius-xs);
        }
      }

      .type-tag {
        font-family: var(--font-mono);
        font-size: 10px;
        padding: 2px 6px;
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
    }

    .item-content {
      font-size: var(--font-size-sm);
      color: var(--text-secondary);
      margin: 0;
      line-height: 1.5;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;

      :deep(.cyber-highlight) {
        background: rgba(14, 165, 233, 0.25);
        color: #38bdf8;
        border-bottom: 2px solid #0ea5e9;
        padding: 0 2px;
        border-radius: var(--radius-xs);
      }
    }

    .item-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
      margin-top: 4px;

      .meta-item {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        color: var(--text-muted);

        .label {
          font-family: var(--font-mono);
          opacity: 0.7;
        }

        .val {
          font-family: var(--font-mono);
          color: var(--text-secondary);
        }
      }
    }
  }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: auto;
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

@media (max-width: 992px) {
  .search-layout-grid {
    grid-template-columns: 1fr;
  }
}
</style>
