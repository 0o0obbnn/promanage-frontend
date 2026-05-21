<template>
  <div class="document-page">
    <div class="document-page__layout">
      <!-- Inline Left Rail (Libraries / Favorites / Recent) -->
      <aside class="document-page__rail">
        <KbSidebar
          :active-category="activeCategory"
          @category-change="handleCategoryChange"
          @favorite-click="goToDetail"
          @recent-click="goToDetail"
          @archive="handleArchive"
          @settings="handleSettings"
        />
      </aside>

      <!-- Main Content -->
      <main class="document-page__main">
        <div class="document-page__bento">
        <!-- Stats Bar -->
        <KbStatsBar
          :total-docs="pagination.total"
          :new-this-week="18"
          :collaborating="12"
          :favorites="23"
          :search-keyword="searchKeyword"
          @create="showCreateModal"
          @search="handleSearchInput"
        />

        <!-- Toolbar -->
        <KbToolbar
          :view-mode="currentViewMode === 'grid' ? 'grid' : 'list'"
          :total="pagination.total"
          sort="最近编辑"
          @view-change="handleViewModeChange"
          @filter-click="handleFilterClick"
          @sort-change="handleSortChange"
        />

        <!-- Weekly Highlight -->
        <KbHighlight
          :highlight-docs="highlightDocs"
          @doc-click="goToDetail"
          @toggle-fav="toggleFavorite"
        />

        <!-- Document Grid -->
        <template v-if="currentViewMode === 'grid'">
          <KbDocCard
            v-for="(doc, index) in documentList"
            :key="doc.id"
            :doc="doc"
            :glow="index === 0"
            :is-favorited="favoritedIds.has(doc.id)"
            class="document-page__card"
            @click="goToDetail"
            @toggle-fav="toggleFavorite"
            @comment="handleComment"
          />
        </template>

        <!-- List View -->
        <BentoCell v-else :col-span="12" class="document-page__list">
          <a-table
            :columns="columns"
            :data-source="documentList"
            :pagination="false"
            :loading="loading"
            row-key="id"
            @change="handleTableChange"
          >
            <template #bodyCell="{ column, record }">
              <template v-if="column.key === 'name'">
                <div class="document-page__list-name">
                  <component :is="getFileIcon(record.fileType)" class="document-page__list-icon" />
                  <a @click="goToDetail(record.id)">{{ record.name }}</a>
                </div>
              </template>
              <template v-else-if="column.key === 'author'">
                <div class="document-page__list-author">
                  <a-avatar :src="record.author?.avatar" :size="24">
                    {{ record.author?.name?.charAt(0) }}
                  </a-avatar>
                  <span>{{ record.author?.name }}</span>
                </div>
              </template>
              <template v-else-if="column.key === 'tags'">
                <span
                  v-for="tag in record.tags?.slice(0, 2)"
                  :key="tag"
                  class="document-page__list-tag"
                >
                  {{ tag }}
                </span>
              </template>
              <template v-else-if="column.key === 'updatedAt'">
                {{ formatDate(record.updatedAt) }}
              </template>
              <template v-else-if="column.key === 'actions'">
                <a-space>
                  <a-button type="link" size="small" @click="handleDownload(record)">
                    下载
                  </a-button>
                  <a-dropdown>
                    <a-button type="link" size="small">
                      更多 <DownOutlined />
                    </a-button>
                    <template #overlay>
                      <a-menu>
                        <a-menu-item @click="handleShare(record)">
                          <ShareAltOutlined /> 分享
                        </a-menu-item>
                        <a-menu-item danger @click="handleDelete(record)">
                          <DeleteOutlined /> 删除
                        </a-menu-item>
                      </a-menu>
                    </template>
                  </a-dropdown>
                </a-space>
              </template>
            </template>
          </a-table>
        </BentoCell>

        <!-- Empty State -->
        <BentoCell
          v-if="!loading && documentList.length === 0"
          :col-span="12"
          class="document-page__empty"
        >
          <a-empty description="暂无文档">
            <a-button type="primary" @click="showCreateModal">
              新建文档
            </a-button>
          </a-empty>
        </BentoCell>

        <!-- Pagination -->
        <BentoCell v-if="pagination.total > 0" :col-span="12" class="document-page__pagination">
          <a-pagination
            v-model:current="pagination.page"
            v-model:page-size="pagination.pageSize"
            :total="pagination.total"
            :show-size-changer="true"
            :show-total="(total: number) => `共 ${total} 个文档`"
            @change="handlePageChange"
          />
        </BentoCell>
        </div>
      </main>
    </div>

    <!-- Modals -->
    <CreateDocumentModal
      v-model:visible="createModalVisible"
      @success="handleCreateSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileImageOutlined,
  FileZipOutlined,
  FileOutlined,
  DownOutlined,
  ShareAltOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { Modal, message } from 'ant-design-vue'
import { useDocumentView } from '@/composables/useDocumentView'
import type { FileType, Document } from '@/types/document'
import BentoCell from '@/components/bento/BentoCell.vue'
import CreateDocumentModal from '@/components/document/CreateDocumentModal.vue'
import KbSidebar from './components/KbSidebar.vue'
import KbStatsBar from './components/KbStatsBar.vue'
import KbToolbar from './components/KbToolbar.vue'
import KbHighlight from './components/KbHighlight.vue'
import KbDocCard from './components/KbDocCard.vue'
import dayjs from 'dayjs'

const {
  documentList,
  loading,
  pagination,
  searchKeyword,
  createModalVisible,
  currentViewMode,
  handleSearch,
  showCreateModal,
  handleViewModeChange: originalViewModeChange,
  handleTableChange,
  handlePageChange,
  goToDetail,
  handleDownload,
  handleDelete,
  handleShare,
  handleCreateSuccess
} = useDocumentView()

// Local state
const activeCategory = ref('all')
const favoritedIds = ref(new Set<number>([1, 2, 3]))

// Highlight docs (mock data based on prototype)
const highlightDocs = [
  {
    id: 101,
    title: 'Phoenix 项目 PRD v2.1',
    description: '本文档详述了 Phoenix 核心引擎的重构路线图。包含新的数据持久化层设计、多区域延迟优化以及与旧版 API 的兼容性方案。',
    type: 'PRD',
    typeBg: 'rgba(137, 206, 255, 0.15)',
    typeColor: '#89ceff',
    accentColor: '#a78bfa',
    authorName: '李晓明',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lxm',
    viewCount: 142,
    commentCount: 18,
    isFavorited: true
  },
  {
    id: 102,
    title: '新版工作台视觉规范',
    description: '重新定义了 ProManage 2026 的色彩系统与网格系统。重点在于提升高密度数据场景下的信息辨识度。',
    type: 'DESIGN',
    typeBg: 'rgba(167, 139, 250, 0.15)',
    typeColor: '#a78bfa',
    accentColor: '#a78bfa',
    authorName: '陈雅琪',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=cyq',
    viewCount: 208,
    commentCount: 24,
    isFavorited: false
  },
  {
    id: 103,
    title: 'Hermes Agent API 接口规范',
    description: '针对边缘计算节点的通信协议升级说明。涵盖了 gRPC 流式传输实现细节及异常熔断机制。',
    type: 'API',
    typeBg: 'rgba(93, 230, 255, 0.15)',
    typeColor: '#5de6ff',
    accentColor: '#5de6ff',
    authorName: '张建国',
    authorAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=zgj',
    viewCount: 95,
    commentCount: 12,
    isFavorited: false
  }
]

// Table columns for list view
const columns = [
  { title: '文档名称', key: 'name', dataIndex: 'name', width: 300, ellipsis: true, sorter: true },
  { title: '作者', key: 'author', dataIndex: 'author', width: 140 },
  { title: '标签', key: 'tags', dataIndex: 'tags', width: 180 },
  { title: '更新时间', key: 'updatedAt', dataIndex: 'updatedAt', width: 160, sorter: true },
  { title: '操作', key: 'actions', width: 140, fixed: 'right' }
]

// Icon mapping
const getFileIcon = (fileType: FileType) => {
  const iconMap: Record<FileType, any> = {
    PDF: FilePdfOutlined,
    WORD: FileWordOutlined,
    EXCEL: FileExcelOutlined,
    PPT: FilePptOutlined,
    IMAGE: FileImageOutlined,
    VIDEO: FileOutlined,
    AUDIO: FileOutlined,
    ZIP: FileZipOutlined,
    OTHER: FileOutlined
  }
  return iconMap[fileType] || FileTextOutlined
}

// Format date
const formatDate = (date: string): string => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const handleViewModeChange = (mode: 'grid' | 'list') => {
  currentViewMode.value = mode
  originalViewModeChange()
}

// Event handlers
const handleSearchInput = (keyword: string) => {
  searchKeyword.value = keyword
  handleSearch()
}

const handleCategoryChange = (key: string) => {
  activeCategory.value = key
  // Map category to filter params
  const categoryMap: Record<string, string | undefined> = {
    all: undefined,
    prd: 'PRD',
    design: 'DESIGN',
    tech: 'TECH',
    meeting: 'MEETING'
  }
  // This would integrate with actual category filtering
  message.info(`切换到分类: ${key}`)
}

const handleFilterClick = (key: string) => {
  message.info(`打开筛选: ${key}`)
}

const handleSortChange = (sort: string) => {
  message.info(`排序: ${sort}`)
}

const toggleFavorite = (id: number) => {
  if (favoritedIds.value.has(id)) {
    favoritedIds.value.delete(id)
  } else {
    favoritedIds.value.add(id)
  }
}

const handleComment = (id: number) => {
  goToDetail(id)
}

const handleArchive = () => {
  message.info('归档功能')
}

const handleSettings = () => {
  message.info('系统设置')
}
</script>

<style scoped lang="scss">
.document-page {
  color: var(--text-secondary);
  font-family: 'Inter', sans-serif;

  &__layout {
    display: grid;
    grid-template-columns: 256px minmax(0, 1fr);
    gap: 24px;
    align-items: start;
  }

  &__rail {
    position: sticky;
    top: 96px; /* layout header 64 + content padding 32 */
    max-height: calc(100vh - 96px - 32px);
    overflow: hidden;
    border-radius: var(--radius-lg);
    border: 1px solid var(--outline-variant);
    background: var(--surface-container-low);
  }

  &__main {
    min-width: 0; /* allow grid items to shrink below content size */
  }

  &__bento {
    display: grid;
    grid-template-columns: repeat(12, 1fr);
    gap: 16px;
  }

  &__card {
    grid-column: span 4;
  }

  &__list {
    padding: 20px;

    :deep(.ant-table) {
      background: transparent;
    }

    :deep(.ant-table-thead > tr > th) {
      background: var(--surface-container-high);
      color: var(--text-tertiary);
      border-bottom: 1px solid var(--outline-variant);
      font-family: var(--font-mono-label);
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    :deep(.ant-table-tbody > tr > td) {
      border-bottom: 1px solid var(--outline-variant);
      color: var(--text-secondary);
    }

    :deep(.ant-table-tbody > tr:hover > td) {
      background: rgba(137, 206, 255, 0.04);
    }
  }

  &__list-name {
    display: flex;
    align-items: center;
    gap: 8px;

    a {
      color: var(--text-primary);
    }
  }

  &__list-icon {
    font-size: 18px;
    color: var(--primary);
  }

  &__list-author {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__list-tag {
    padding: 2px 8px;
    border-radius: var(--radius-sm);
    font-size: 11px;
    color: var(--text-muted);
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
    margin-right: 4px;
  }

  &__empty {
    padding: 48px;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  &__pagination {
    padding: 16px;
    display: flex;
    justify-content: center;

    :deep(.ant-pagination-item) {
      background: var(--surface);
      border-color: var(--outline-variant);

      a {
        color: var(--text-secondary);
      }
    }

    :deep(.ant-pagination-item-active) {
      background: #a78bfa;
      border-color: #a78bfa;

      a {
        color: #2c1600;
      }
    }

    :deep(.ant-pagination-prev, .ant-pagination-next) {
      .ant-pagination-item-link {
        background: var(--surface);
        border-color: var(--outline-variant);
        color: var(--text-secondary);
      }
    }

    :deep(.ant-select-selector) {
      background: var(--surface) !important;
      border-color: var(--outline-variant) !important;
      color: var(--text-secondary) !important;
    }
  }
}

@media (max-width: 1280px) {
  .document-page__card {
    grid-column: span 6;
  }
}

@media (max-width: 1024px) {
  .document-page__layout {
    grid-template-columns: 1fr;
  }

  .document-page__rail {
    position: relative;
    top: 0;
    max-height: none;
  }
}

@media (max-width: 768px) {
  .document-page__card {
    grid-column: span 12;
  }
}
</style>
