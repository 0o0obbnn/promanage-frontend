<template>
  <div class="project-list">
    <!-- 页面头部 -->
    <div class="project-list__header">
      <div class="project-list__title">
        <h1>项目管理</h1>
        <p>管理和追踪您的所有项目</p>
      </div>
      <button class="project-list__create-btn" @click="handleCreateProject">
        <PlusOutlined />
        创建项目
      </button>
    </div>

    <!-- 搜索和筛选 -->
    <div class="project-list__filters">
      <div class="project-list__filter-group">
        <div class="project-list__search">
          <SearchOutlined />
          <input
            v-model="searchKeyword"
            placeholder="搜索项目名称或编码"
            @keyup.enter="handleSearch"
          />
        </div>
        <div class="project-list__filter-selects">
          <a-select
            v-model:value="filterStatus"
            placeholder="状态"
            allow-clear
            style="width: 120px"
            @change="handleFilterChange"
          >
            <a-select-option :value="0">规划中</a-select-option>
            <a-select-option :value="1">进行中</a-select-option>
            <a-select-option :value="2">已完成</a-select-option>
            <a-select-option :value="3">已归档</a-select-option>
            <a-select-option :value="4">已暂停</a-select-option>
          </a-select>
          <a-select
            v-model:value="filterPriority"
            placeholder="优先级"
            allow-clear
            style="width: 120px"
            @change="handleFilterChange"
          >
            <a-select-option :value="0">低</a-select-option>
            <a-select-option :value="1">中</a-select-option>
            <a-select-option :value="2">高</a-select-option>
            <a-select-option :value="3">紧急</a-select-option>
          </a-select>
          <a-select
            v-model:value="sortField"
            placeholder="排序"
            style="width: 140px"
            @change="handleSortChange"
          >
            <a-select-option value="updatedAt">最近更新</a-select-option>
            <a-select-option value="createdAt">创建时间</a-select-option>
            <a-select-option value="name">项目名称</a-select-option>
            <a-select-option value="progress">项目进度</a-select-option>
          </a-select>
        </div>
      </div>
    </div>

    <!-- 视图切换 + 统计 -->
    <div class="project-list__toolbar">
      <div class="project-list__view-toggle">
        <button
          class="view-toggle-btn"
          :class="{ active: viewMode === 'grid' }"
          @click="viewMode = 'grid'"
        >
          <AppstoreOutlined />
          网格
        </button>
        <button
          class="view-toggle-btn"
          :class="{ active: viewMode === 'list' }"
          @click="viewMode = 'list'"
        >
          <UnorderedListOutlined />
          列表
        </button>
      </div>
      <div class="project-list__stats">
        共 <span class="highlight">{{ pagination.total }}</span> 个项目
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="project-list__loading">
      <a-spin size="large" tip="加载中..." />
    </div>

    <!-- 空状态 -->
    <a-empty
      v-else-if="!hasProjects"
      description="暂无项目"
      class="project-list__empty"
    >
      <button class="project-list__create-btn" @click="handleCreateProject">
        <PlusOutlined />
        创建第一个项目
      </button>
    </a-empty>

    <!-- 项目列表 - 网格视图 -->
    <div v-else-if="viewMode === 'grid'" class="project-list__grid">
      <a-row :gutter="[16, 16]">
        <a-col
          v-for="project in projectList"
          :key="project.id"
          :xs="24"
          :sm="12"
          :md="8"
          :lg="6"
          :xl="6"
        >
          <ProjectCard
            :project="project"
            @click="handleProjectClick"
            @edit="handleEditProject"
            @delete="handleDeleteProject"
            @archive="handleArchiveProject"
            @restore="handleRestoreProject"
          />
        </a-col>
      </a-row>
    </div>

    <!-- 项目列表 - 列表视图 -->
    <a-table
      v-else
      :columns="columns"
      :data-source="projectList"
      :loading="loading"
      :pagination="false"
      row-key="id"
      class="project-list__table"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <div class="project-name-cell">
            <div
              class="project-icon"
              :style="{ backgroundColor: record.color || '#22d3ee' }"
            >
              <FolderOutlined />
            </div>
            <div>
              <div class="project-title">{{ record.name }}</div>
              <div class="project-code">{{ record.code }}</div>
            </div>
          </div>
        </template>
        <template v-else-if="column.key === 'status'">
          <span class="status-badge" :class="`status-badge--${record.status}`">
            <span class="status-badge__dot" />
            {{ getStatusText(record.status) }}
          </span>
        </template>
        <template v-else-if="column.key === 'priority'">
          <span
            v-if="record.priority !== undefined"
            class="priority-badge"
            :class="`priority-badge--${record.priority}`"
          >
            {{ getPriorityText(record.priority) }}
          </span>
        </template>
        <template v-else-if="column.key === 'progress'">
          <div class="progress-cell">
            <div class="progress-bar">
              <div
                class="progress-bar__fill"
                :style="{ width: `${record.progress}%`, backgroundColor: record.color || '#22d3ee' }"
              />
            </div>
            <span class="progress-value">{{ record.progress }}%</span>
          </div>
        </template>
        <template v-else-if="column.key === 'action'">
          <div class="action-cell">
            <button class="action-btn" @click="handleProjectClick(record)">查看</button>
            <button class="action-btn" @click="handleEditProject(record)">编辑</button>
            <button class="action-btn action-btn--danger" @click="handleDeleteProject(record)">删除</button>
          </div>
        </template>
      </template>
    </a-table>

    <!-- 分页 -->
    <div v-if="hasProjects && pagination.total > pagination.pageSize" class="project-list__pagination">
      <a-pagination
        v-model:current="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :show-size-changer="true"
        :show-total="(total: number) => `共 ${total} 条`"
        :page-size-options="['12', '24', '48', '96']"
        @change="handlePageChange"
        @show-size-change="handlePageSizeChange"
      />
    </div>

    <!-- 创建/编辑项目弹窗 -->
    <ProjectFormModal
      v-model:open="formModalVisible"
      :project="editingProject"
      @success="handleFormSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, defineAsyncComponent } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { storeToRefs } from 'pinia'
import {
  PlusOutlined,
  SearchOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  FolderOutlined
} from '@ant-design/icons-vue'
import { useProjectStore } from '@/stores/modules/project'
import ProjectCard from '@/components/business/ProjectCard.vue'
import type { Project, ProjectStatus, ProjectPriority } from '@/types/project'

const ProjectFormModal = defineAsyncComponent(
  () => import('./components/ProjectFormModal.vue')
)

const router = useRouter()
const projectStore = useProjectStore()

const searchKeyword = ref('')
const filterStatus = ref<ProjectStatus | undefined>(undefined)
const filterPriority = ref<ProjectPriority | undefined>(undefined)
const sortField = ref('updatedAt')
const sortOrder = ref<'asc' | 'desc'>('desc')
const viewMode = ref<'grid' | 'list'>('grid')
const formModalVisible = ref(false)
const editingProject = ref<Project | null>(null)

const { projectList, loading, pagination, hasProjects } = storeToRefs(projectStore)

const columns = [
  { title: '项目名称', key: 'name', dataIndex: 'name', width: 260 },
  { title: '状态', key: 'status', dataIndex: 'status', width: 110 },
  { title: '优先级', key: 'priority', dataIndex: 'priority', width: 90 },
  { title: '进度', key: 'progress', dataIndex: 'progress', width: 160 },
  { title: '成员', key: 'memberCount', dataIndex: 'memberCount', width: 70 },
  { title: '任务', key: 'taskCount', dataIndex: 'taskCount', width: 70 },
  { title: '更新时间', key: 'updatedAt', dataIndex: 'updatedAt', width: 170 },
  { title: '操作', key: 'action', width: 180, fixed: 'right' }
]

const fetchProjects = async () => {
  await projectStore.fetchProjects({
    keyword: searchKeyword.value,
    status: filterStatus.value,
    priority: filterPriority.value,
    sort: sortField.value as any,
    order: sortOrder.value
  })
}

const handleSearch = () => {
  pagination.value.page = 1
  fetchProjects()
}

const handleFilterChange = () => {
  pagination.value.page = 1
  fetchProjects()
}

const handleSortChange = () => {
  fetchProjects()
}

const handlePageChange = (page: number) => {
  projectStore.setPagination(page)
  fetchProjects()
}

const handlePageSizeChange = (_current: number, size: number) => {
  projectStore.setPagination(1, size)
  fetchProjects()
}

const handleCreateProject = () => {
  editingProject.value = null
  formModalVisible.value = true
}

const handleProjectClick = (project: Project) => {
  router.push(`/projects/${project.id}`)
}

const handleEditProject = (project: Project) => {
  editingProject.value = project
  formModalVisible.value = true
}

const handleDeleteProject = async (project: Project) => {
  const result = await projectStore.deleteProjectById(project.id)
  if (result.success) {
    message.success('项目删除成功')
    fetchProjects()
  } else {
    message.error(result.error)
  }
}

const handleArchiveProject = async (project: Project) => {
  Modal.confirm({
    title: '确认归档',
    content: '确定要归档这个项目吗?归档后可以恢复。',
    onOk: async () => {
      const result = await projectStore.archiveProjectById(project.id)
      if (result.success) {
        message.success('项目已归档')
        fetchProjects()
      } else {
        message.error(result.error)
      }
    }
  })
}

const handleRestoreProject = async (project: Project) => {
  const result = await projectStore.restoreProjectById(project.id)
  if (result.success) {
    message.success('项目已恢复')
    fetchProjects()
  } else {
    message.error(result.error)
  }
}
}

const handleFormSuccess = () => {
  formModalVisible.value = false
  fetchProjects()
}

const getStatusText = (status: ProjectStatus | string): string => {
  const textMap: Record<string | number, string> = {
    0: '规划中', 1: '进行中', 2: '已完成', 3: '已归档', 4: '已暂停',
    'PLANNING': '规划中', 'ACTIVE': '进行中', 'COMPLETED': '已完成',
    'ARCHIVED': '已归档', 'PAUSED': '已暂停'
  }
  return textMap[status] || '未知'
}

const getPriorityText = (priority: ProjectPriority): string => {
  const textMap: Record<number, string> = {
    0: '低', 1: '中', 2: '高', 3: '紧急'
  }
  return textMap[priority] || '普通'
}

onMounted(() => {
  fetchProjects()
})
</script>

<style lang="scss" scoped>
.project-list {
  padding: var(--space-6);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-6);
  }

  &__title {
    h1 {
      margin: 0;
      font-size: var(--font-size-2xl);
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      font-family: var(--font-display);
      letter-spacing: -0.02em;
    }

    p {
      margin: 4px 0 0;
      color: var(--text-tertiary);
      font-size: var(--font-size-sm);
    }
  }

  &__create-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: var(--radius-md);
    background: var(--accent-primary);
    color: #0f0f12;
    border: none;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      opacity: 0.9;
      transform: translateY(-1px);
    }
  }

  &__filters {
    margin-bottom: var(--space-5);
  }

  &__filter-group {
    display: flex;
    gap: var(--space-4);
    flex-wrap: wrap;
    align-items: center;
  }

  &__search {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
    min-width: 280px;
    transition: border-color 0.2s ease;

    &:focus-within {
      border-color: var(--accent-primary);
    }

    :deep(.anticon) {
      color: var(--text-muted);
      font-size: 14px;
    }

    input {
      flex: 1;
      background: transparent;
      border: none;
      outline: none;
      color: var(--text-primary);
      font-size: var(--font-size-sm);

      &::placeholder {
        color: var(--text-muted);
      }
    }
  }

  &__filter-selects {
    display: flex;
    gap: var(--space-3);
  }

  &__toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-5);
  }

  &__view-toggle {
    display: flex;
    gap: 4px;
    padding: 4px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-subtle);
    border-radius: var(--radius-md);
  }

  &__stats {
    color: var(--text-tertiary);
    font-size: var(--font-size-sm);

    .highlight {
      color: var(--accent-primary);
      font-weight: var(--font-weight-semibold);
      font-size: var(--font-size-lg);
      font-family: var(--font-mono);
    }
  }

  &__loading {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
  }

  &__empty {
    min-height: 400px;
    display: flex;
    flex-direction: column;
    justify-content: center;

    :deep(.ant-empty-description) {
      color: var(--text-tertiary);
    }
  }

  &__grid {
    margin-bottom: var(--space-6);
  }

  &__table {
    margin-bottom: var(--space-6);

    :deep(.ant-table) {
      background: transparent;
    }

    :deep(.ant-table-thead > tr > th) {
      background: var(--bg-secondary);
      color: var(--text-tertiary);
      border-bottom: 1px solid var(--border-subtle);
      font-weight: var(--font-weight-medium);
      font-size: var(--font-size-xs);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    :deep(.ant-table-tbody > tr > td) {
      border-bottom: 1px solid var(--border-subtle);
      color: var(--text-secondary);
    }

    :deep(.ant-table-tbody > tr:hover > td) {
      background: rgba(34, 211, 238, 0.04);
    }
  }

  &__pagination {
    display: flex;
    justify-content: flex-end;
  }
}

.view-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: var(--radius-sm);
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: var(--text-secondary);
  }

  &.active {
    background: var(--bg-tertiary);
    color: var(--text-primary);
  }
}

.project-name-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.project-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  flex-shrink: 0;
}

.project-title {
  font-weight: var(--font-weight-medium);
  color: var(--text-primary);
}

.project-code {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  font-family: var(--font-mono);
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &--0 .status-badge__dot { background: #94a3b8; }
  &--1 .status-badge__dot { background: #22d3ee; }
  &--2 .status-badge__dot { background: #34d399; }
  &--3 .status-badge__dot { background: #fbbf24; }
  &--4 .status-badge__dot { background: #f87171; }
  &--PLANNING .status-badge__dot { background: #94a3b8; }
  &--ACTIVE .status-badge__dot { background: #22d3ee; }
  &--COMPLETED .status-badge__dot { background: #34d399; }
  &--ARCHIVED .status-badge__dot { background: #fbbf24; }
  &--PAUSED .status-badge__dot { background: #f87171; }
}

.priority-badge {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  background: var(--bg-tertiary);
  color: var(--text-secondary);

  &--3 {
    background: rgba(248, 113, 113, 0.12);
    color: #f87171;
  }
  &--2 {
    background: rgba(251, 191, 36, 0.12);
    color: #fbbf24;
  }
  &--1 {
    background: rgba(34, 211, 238, 0.12);
    color: #22d3ee;
  }
}

.progress-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-bar {
  flex: 1;
  height: 5px;
  background: var(--bg-tertiary);
  border-radius: 3px;
  overflow: hidden;

  &__fill {
    height: 100%;
    border-radius: 3px;
    transition: width 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  }
}

.progress-value {
  font-size: var(--font-size-xs);
  color: var(--text-tertiary);
  font-family: var(--font-mono);
  min-width: 36px;
  text-align: right;
}

.action-cell {
  display: flex;
  gap: 4px;
}

.action-btn {
  padding: 4px 10px;
  border-radius: var(--radius-sm);
  background: transparent;
  border: none;
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--bg-tertiary);
    color: var(--text-secondary);
  }

  &--danger:hover {
    background: rgba(248, 113, 113, 0.12);
    color: #f87171;
  }
}
</style>
