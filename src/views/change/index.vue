<template>
  <div class="change-page">
    <!-- Header -->
    <div class="change-page__header">
      <div class="change-page__title">
        <h1>变更管理</h1>
        <p>追踪和管理所有变更请求</p>
      </div>
      <button class="change-page__create-btn" @click="showCreateModal = true">
        <PlusOutlined />
        新建变更
      </button>
    </div>

    <!-- Statistics -->
    <div class="change-page__stats">
      <a-row :gutter="[16, 16]">
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value">{{ stats?.total || 0 }}</span>
            <span class="stat-card__label">全部</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #fbbf24;">{{ stats?.pending || 0 }}</span>
            <span class="stat-card__label">待审批</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #818cf8;">{{ stats?.reviewing || 0 }}</span>
            <span class="stat-card__label">审核中</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #34d399;">{{ stats?.approved || 0 }}</span>
            <span class="stat-card__label">已批准</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #22d3ee;">{{ stats?.implementing || 0 }}</span>
            <span class="stat-card__label">实施中</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #94a3b8;">{{ stats?.completed || 0 }}</span>
            <span class="stat-card__label">已完成</span>
          </div>
        </a-col>
        <a-col :xs="12" :sm="8" :md="6" :lg="3">
          <div class="stat-card">
            <span class="stat-card__value" style="color: #f87171;">{{ stats?.rejected || 0 }}</span>
            <span class="stat-card__label">已拒绝</span>
          </div>
        </a-col>
      </a-row>
    </div>

    <!-- Filters -->
    <div class="change-page__filters">
      <div class="change-page__filter-group">
        <div class="change-page__search">
          <SearchOutlined />
          <input
            v-model="searchKeyword"
            placeholder="搜索变更标题或描述"
            @keyup.enter="handleSearch"
          />
        </div>
        <div class="change-page__filter-selects">
          <a-select v-model:value="filterStatus" placeholder="状态" allow-clear style="width: 120px" @change="handleFilterChange">
            <a-select-option value="DRAFT">草稿</a-select-option>
            <a-select-option value="PENDING">待审批</a-select-option>
            <a-select-option value="REVIEWING">审核中</a-select-option>
            <a-select-option value="APPROVED">已批准</a-select-option>
            <a-select-option value="REJECTED">已拒绝</a-select-option>
            <a-select-option value="IMPLEMENTING">实施中</a-select-option>
            <a-select-option value="COMPLETED">已完成</a-select-option>
          </a-select>
          <a-select v-model:value="filterType" placeholder="类型" allow-clear style="width: 120px" @change="handleFilterChange">
            <a-select-option value="FEATURE">功能</a-select-option>
            <a-select-option value="BUGFIX">修复</a-select-option>
            <a-select-option value="OPTIMIZATION">优化</a-select-option>
            <a-select-option value="REFACTOR">重构</a-select-option>
            <a-select-option value="CONFIG">配置</a-select-option>
          </a-select>
          <a-select v-model:value="filterPriority" placeholder="优先级" allow-clear style="width: 120px" @change="handleFilterChange">
            <a-select-option value="LOW">低</a-select-option>
            <a-select-option value="MEDIUM">中</a-select-option>
            <a-select-option value="HIGH">高</a-select-option>
            <a-select-option value="CRITICAL">紧急</a-select-option>
          </a-select>
        </div>
      </div>
    </div>

    <!-- Change List -->
    <div v-if="loading" class="change-page__loading">
      <a-spin size="large" tip="加载中..." />
    </div>

    <a-empty v-else-if="changes.length === 0" description="暂无变更请求" class="change-page__empty" />

    <div v-else class="change-page__list">
      <div
        v-for="change in changes"
        :key="change.id"
        class="change-card"
        @click="openDetail(change)"
      >
        <div class="change-card__header">
          <div class="change-card__title-row">
            <h3 class="change-card__title">{{ change.title }}</h3>
            <div class="change-card__badges">
              <span class="badge" :class="`badge--status-${change.status}`">
                <span class="badge__dot" />
                {{ statusText(change.status) }}
              </span>
              <span class="badge" :class="`badge--priority-${change.priority}`">
                {{ priorityText(change.priority) }}
              </span>
              <span class="badge badge--type">{{ typeText(change.type) }}</span>
            </div>
          </div>
          <p class="change-card__desc">{{ truncate(change.description, 120) }}</p>
        </div>

        <div class="change-card__meta">
          <div class="change-card__project">
            <FolderOutlined />
            <span>{{ change.projectName }}</span>
          </div>
          <div class="change-card__requester">
            <div class="requester-avatar">{{ change.requesterName.charAt(0) }}</div>
            <span>{{ change.requesterName }}</span>
          </div>
          <div class="change-card__date">
            <ClockCircleOutlined />
            <span>{{ formatDate(change.createdAt) }}</span>
          </div>
        </div>

        <div class="change-card__impact">
          <div class="impact-item">
            <span class="impact-label">影响模块</span>
            <div class="impact-tags">
              <span v-for="mod in change.impact.modules.slice(0, 3)" :key="mod" class="impact-tag">{{ mod }}</span>
              <span v-if="change.impact.modules.length > 3" class="impact-tag impact-tag--more">+{{ change.impact.modules.length - 3 }}</span>
            </div>
          </div>
          <div v-if="change.approvals.length > 0" class="impact-item">
            <span class="impact-label">审批进度</span>
            <div class="approval-track">
              <div
                v-for="approval in change.approvals"
                :key="approval.id"
                class="approval-dot"
                :class="`approval-dot--${approval.status.toLowerCase()}`"
                :title="`${approval.approverName}: ${approval.status === 'PENDING' ? '待审批' : approval.status === 'APPROVED' ? '已批准' : '已拒绝'}`"
              />
            </div>
          </div>
        </div>

        <div class="change-card__actions">
          <button
            v-if="change.status === 'PENDING' || change.status === 'REVIEWING'"
            class="action-btn action-btn--primary"
            @click.stop="handleApprove(change)"
          >
            <CheckOutlined />
            审批
          </button>
          <button
            v-if="change.status === 'APPROVED'"
            class="action-btn action-btn--primary"
            @click.stop="handleImplement(change)"
          >
            <PlayCircleOutlined />
            开始实施
          </button>
          <button
            v-if="change.status === 'IMPLEMENTING'"
            class="action-btn action-btn--success"
            @click.stop="handleComplete(change)"
          >
            <CheckCircleOutlined />
            完成
          </button>
          <button class="action-btn action-btn--ghost" @click.stop="openDetail(change)">
            <EyeOutlined />
            详情
          </button>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="changes.length > 0" class="change-page__pagination">
      <a-pagination
        v-model:current="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :show-size-changer="true"
        :page-size-options="['12', '24', '48']"
        :show-total="(total: number) => `共 ${total} 条`"
        @change="handlePageChange"
        @show-size-change="handlePageSizeChange"
      />
    </div>

    <!-- Detail Modal -->
    <a-modal
      v-model:open="detailVisible"
      :title="selectedChange?.title"
      width="720px"
      :footer="null"
      class="change-detail-modal"
    >
      <div v-if="selectedChange" class="change-detail">
        <div class="detail-section">
          <h4>基本信息</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <span class="detail-item__label">状态</span>
              <span class="badge" :class="`badge--status-${selectedChange.status}`">
                <span class="badge__dot" />
                {{ statusText(selectedChange.status) }}
              </span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">类型</span>
              <span class="badge badge--type">{{ typeText(selectedChange.type) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">优先级</span>
              <span class="badge" :class="`badge--priority-${selectedChange.priority}`">{{ priorityText(selectedChange.priority) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">申请人</span>
              <span>{{ selectedChange.requesterName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">项目</span>
              <span>{{ selectedChange.projectName }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-item__label">创建时间</span>
              <span>{{ formatDate(selectedChange.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>变更描述</h4>
          <p class="detail-desc">{{ selectedChange.description }}</p>
        </div>

        <div class="detail-section">
          <h4>影响分析</h4>
          <div class="detail-grid">
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">影响模块及文件树</span>
              <div class="impact-tree">
                <div v-for="modName in selectedChange.impact.modules" :key="modName" class="impact-tree__module">
                  <div class="impact-tree__node impact-tree__node--module">
                    <FolderOpenOutlined class="icon-folder" />
                    <span class="module-title">{{ modName }}</span>
                  </div>
                  <div class="impact-tree__children">
                    <div v-for="file in (moduleFileMap[modName] || [])" :key="file.path" class="impact-tree__node impact-tree__node--file">
                      <FileTextOutlined class="icon-file" />
                      <span class="file-path">{{ file.path }}</span>
                      <span class="file-desc">— {{ file.desc }}</span>
                      <span :class="`risk-tag risk-tag--${file.risk.toLowerCase()}`">
                        {{ file.risk === 'HIGH' ? '高风险' : file.risk === 'MEDIUM' ? '中风险' : '低风险' }}
                      </span>
                    </div>
                    <div v-if="!(moduleFileMap[modName] || []).length" class="impact-tree__node impact-tree__node--empty">
                      <span class="empty-text">无直接受影响的文件</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">风险点</span>
              <ul class="risk-list">
                <li v-for="risk in selectedChange.impact.risks" :key="risk">{{ risk }}</li>
              </ul>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">回滚方案</span>
              <p>{{ selectedChange.impact.rollbackPlan }}</p>
            </div>
            <div class="detail-item detail-item--full">
              <span class="detail-item__label">测试策略</span>
              <p>{{ selectedChange.impact.testStrategy }}</p>
            </div>
          </div>
        </div>

        <div class="detail-section">
          <h4>审批时间线</h4>
          <div v-if="selectedChange.approvals.length === 0" class="detail-empty">暂无审批记录</div>
          <div v-else class="cyber-timeline">
            <div
              v-for="approval in selectedChange.approvals"
              :key="approval.id"
              class="cyber-timeline__item"
              :class="`cyber-timeline__item--${approval.status.toLowerCase()}`"
            >
              <div class="cyber-timeline__badge">
                <div class="cyber-timeline__dot">
                  <CheckOutlined v-if="approval.status === 'APPROVED'" />
                  <CloseOutlined v-else-if="approval.status === 'REJECTED'" />
                  <ClockCircleOutlined v-else />
                </div>
              </div>
              <div class="cyber-timeline__card">
                <div class="cyber-timeline__card-header">
                  <div class="approver-info-row">
                    <span class="approver-name">{{ approval.approverName }}</span>
                    <span class="approver-role">{{ approval.approverId === 99 ? '最终审批人' : '技术评审' }}</span>
                  </div>
                  <span class="approval-time">{{ formatDate(approval.updatedAt || approval.createdAt) }}</span>
                </div>
                <div class="cyber-timeline__card-body">
                  <div class="status-indicator">
                    <span class="status-label">审批动作:</span>
                    <span class="status-value" :class="`status-value--${approval.status.toLowerCase()}`">
                      {{ approval.status === 'PENDING' ? '等待审批' : approval.status === 'APPROVED' ? '同意批准' : '拒绝变更' }}
                    </span>
                  </div>
                  <p v-if="approval.comment" class="approver-comment">“ {{ approval.comment }} ”</p>
                  <p v-else class="approver-comment approver-comment--empty">未填写具体意见</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Detail Actions inside Modal -->
        <div class="detail-actions">
          <button
            v-if="selectedChange.status === 'PENDING' || selectedChange.status === 'REVIEWING'"
            class="action-btn action-btn--primary"
            @click="handleApprove(selectedChange)"
          >
            <CheckOutlined />
            审批变更
          </button>
          <button
            v-if="selectedChange.status === 'APPROVED'"
            class="action-btn action-btn--primary"
            @click="handleImplement(selectedChange)"
          >
            <PlayCircleOutlined />
            开始实施
          </button>
          <button
            v-if="selectedChange.status === 'IMPLEMENTING'"
            class="action-btn action-btn--success"
            @click="handleComplete(selectedChange)"
          >
            <CheckCircleOutlined />
            完成变更
          </button>
        </div>
      </div>
    </a-modal>

    <!-- Approval Dialog Modal -->
    <a-modal
      v-model:open="approvalModalVisible"
      title="变更请求审批"
      width="480px"
      :confirm-loading="submittingApproval"
      ok-text="确认提交"
      cancel-text="取消"
      class="change-approval-modal"
      @ok="submitApproval"
    >
      <div class="approval-form">
        <a-form layout="vertical">
          <a-form-item label="审批结果" required>
            <a-radio-group v-model:value="approvalStatus" button-style="solid">
              <a-radio-button value="APPROVED" class="approval-radio--approve">同意</a-radio-button>
              <a-radio-button value="REJECTED" class="approval-radio--reject">拒绝</a-radio-button>
            </a-radio-group>
          </a-form-item>
          <a-form-item label="意见与反馈">
            <a-textarea
              v-model:value="approvalComment"
              placeholder="请输入审批意见..."
              :rows="4"
              maxlength="200"
              show-count
            />
          </a-form-item>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import {
  PlusOutlined,
  SearchOutlined,
  FolderOutlined,
  FolderOpenOutlined,
  FileTextOutlined,
  ClockCircleOutlined,
  CheckOutlined,
  CloseOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  EyeOutlined
} from '@ant-design/icons-vue'
import { useChangeView } from '@/composables/useChangeView'

const {
  searchKeyword,
  filterStatus,
  filterType,
  filterPriority,
  showCreateModal,
  detailVisible,
  selectedChange,
  pagination,
  changes,
  stats,
  loading,
  handleSearch,
  handleFilterChange,
  handlePageChange,
  handlePageSizeChange,
  openDetail,
  handleApprove,
  handleImplement,
  handleComplete,
  statusText,
  priorityText,
  typeText,
  truncate,
  formatDate,
  approvalModalVisible,
  approvalStatus,
  approvalComment,
  submittingApproval,
  submitApproval
} = useChangeView()

const moduleFileMap: Record<string, Array<{ path: string; desc: string; risk: 'HIGH' | 'MEDIUM' | 'LOW' }>> = {
  '用户中心': [
    { path: 'src/views/auth/Login.vue', desc: '更新认证与登录交互', risk: 'HIGH' },
    { path: 'src/stores/modules/auth.ts', desc: '添加JWT Refresh Token逻辑', risk: 'MEDIUM' }
  ],
  '订单系统': [
    { path: 'src/views/order/List.vue', desc: '优化多状态查询性能', risk: 'MEDIUM' },
    { path: 'src/api/modules/order.ts', desc: '新增批量退款接口封装', risk: 'LOW' }
  ],
  '支付网关': [
    { path: 'src/api/modules/payment.ts', desc: '修复回调签名校验漏洞', risk: 'HIGH' },
    { path: 'mock/payment.ts', desc: '调整模拟支付响应结构', risk: 'LOW' }
  ],
  '商品管理': [
    { path: 'src/views/product/Detail.vue', desc: '新增规格属性动态编辑', risk: 'MEDIUM' }
  ],
  '消息推送': [
    { path: 'src/utils/notification.ts', desc: '重构站内信推送核心类', risk: 'MEDIUM' }
  ],
  '数据分析': [
    { path: 'src/views/analytics/Dashboard.vue', desc: '升级ECharts图表动态渲染', risk: 'LOW' }
  ],
  '权限管理': [
    { path: 'src/directives/permission.ts', desc: '优化按钮级别权限校验指令', risk: 'HIGH' }
  ],
  '日志系统': [
    { path: 'src/utils/logger.ts', desc: '调整默认日志输出格式', risk: 'LOW' }
  ]
}
</script>

<style lang="scss" scoped>
.change-page {
  padding: var(--space-6);

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-5);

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

  &__stats {
    margin-bottom: var(--space-5);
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
    background: var(--surface);
    border: 1px solid var(--outline-variant);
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

  &__loading {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
  }

  &__empty {
    min-height: 300px;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin-bottom: var(--space-5);
  }

  &__pagination {
    display: flex;
    justify-content: flex-end;
  }
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: var(--space-4);
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  transition: border-color 0.2s ease;

  &:hover {
    border-color: var(--outline-variant);
  }

  &__value {
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
    font-family: var(--font-mono);
    line-height: 1.2;
  }

  &__label {
    font-size: var(--font-size-xs);
    color: var(--text-tertiary);
    font-weight: var(--font-weight-medium);
  }
}

.change-card {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: var(--space-4) var(--space-5);
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    border-color: var(--outline-variant);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
  }

  &__header {
    margin-bottom: var(--space-3);
  }

  &__title-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: var(--space-3);
    margin-bottom: 8px;
  }

  &__title {
    margin: 0;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    font-family: var(--font-display);
    flex: 1;
  }

  &__badges {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  &__desc {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--text-tertiary);
    line-height: 1.5;
  }

  &__meta {
    display: flex;
    gap: var(--space-4);
    margin-bottom: var(--space-3);
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--outline-variant);
  }

  &__project,
  &__requester,
  &__date {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: var(--font-size-xs);
    color: var(--text-muted);

    :deep(.anticon) {
      font-size: 12px;
    }
  }

  &__requester {
    .requester-avatar {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: var(--accent-primary);
      color: #0f0f12;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 9px;
      font-weight: var(--font-weight-bold);
    }
  }

  &__impact {
    display: flex;
    gap: var(--space-5);
    margin-bottom: var(--space-3);
    flex-wrap: wrap;
  }

  &__actions {
    display: flex;
    gap: var(--space-2);
  }
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  background: var(--surface-container);
  color: var(--text-secondary);
  border: 1px solid var(--outline-variant);

  &__dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &--status-DRAFT &__dot { background: #94a3b8; }
  &--status-PENDING &__dot { background: #fbbf24; }
  &--status-REVIEWING &__dot { background: #818cf8; }
  &--status-APPROVED &__dot { background: #34d399; }
  &--status-REJECTED &__dot { background: #f87171; }
  &--status-IMPLEMENTING &__dot { background: #22d3ee; }
  &--status-COMPLETED &__dot { background: #94a3b8; }
  &--status-CANCELLED &__dot { background: #52525b; }

  &--priority-CRITICAL {
    background: rgba(248, 113, 113, 0.12);
    color: #f87171;
    border-color: rgba(248, 113, 113, 0.2);
  }
  &--priority-HIGH {
    background: rgba(251, 191, 36, 0.12);
    color: #fbbf24;
    border-color: rgba(251, 191, 36, 0.2);
  }
  &--priority-MEDIUM {
    background: rgba(34, 211, 238, 0.12);
    color: #22d3ee;
    border-color: rgba(34, 211, 238, 0.2);
  }

  &--type {
    background: var(--surface-container);
    color: var(--text-tertiary);
  }
}

.impact-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);

  .impact-label {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
    white-space: nowrap;
  }
}

.impact-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.impact-tag {
  font-size: var(--font-size-xs);
  padding: 2px 8px;
  border-radius: 4px;
  background: var(--surface-container);
  color: var(--text-tertiary);
  border: 1px solid var(--outline-variant);

  &--more {
    background: transparent;
    color: var(--text-muted);
    border: none;
  }
}

.approval-track {
  display: flex;
  gap: 4px;
}

.approval-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--surface-container);
  border: 2px solid var(--outline-variant);

  &--approved {
    background: #34d399;
    border-color: #34d399;
  }
  &--rejected {
    background: #f87171;
    border-color: #f87171;
  }
  &--pending {
    background: var(--surface-container);
    border-color: #fbbf24;
  }
}

.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 14px;
  border-radius: var(--radius-sm);
  background: transparent;
  border: 1px solid var(--outline-variant);
  color: var(--text-tertiary);
  font-size: var(--font-size-xs);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--outline-variant);
    color: var(--text-secondary);
  }

  &--primary {
    background: var(--accent-primary);
    color: #0f0f12;
    border-color: var(--accent-primary);
    font-weight: var(--font-weight-semibold);

    &:hover {
      opacity: 0.9;
    }
  }

  &--success {
    background: rgba(52, 211, 153, 0.12);
    color: #34d399;
    border-color: rgba(52, 211, 153, 0.2);

    &:hover {
      background: rgba(52, 211, 153, 0.2);
    }
  }
}

.change-detail {
  .detail-section {
    margin-bottom: var(--space-5);
    padding-bottom: var(--space-4);
    border-bottom: 1px solid var(--outline-variant);

    &:last-child {
      border-bottom: none;
      margin-bottom: 0;
    }

    h4 {
      margin: 0 0 var(--space-3);
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold);
      color: var(--text-primary);
    }
  }

  .detail-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-3);

    @media (max-width: 640px) {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  .detail-item {
    display: flex;
    flex-direction: column;
    gap: 4px;

    &--full {
      grid-column: 1 / -1;
    }

    &__label {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
    }

    span:last-child,
    p {
      color: var(--text-secondary);
      font-size: var(--font-size-sm);
    }
  }

  .detail-desc {
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    line-height: 1.6;
    margin: 0;
  }

  .detail-empty {
    color: var(--text-muted);
    font-size: var(--font-size-sm);
    padding: var(--space-3);
    text-align: center;
    background: var(--surface-container);
    border-radius: var(--radius-md);
  }

  .risk-list {
    margin: 0;
    padding-left: var(--space-4);
    color: var(--text-secondary);
    font-size: var(--font-size-sm);

    li {
      margin-bottom: 4px;
    }
  }

  .impact-tree {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    margin-top: var(--space-2);
    padding: var(--space-3);
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-md);

    &__module {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
    }

    &__node {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--font-size-sm);

      &--module {
        color: var(--text-primary);
        font-weight: var(--font-weight-semibold);
        
        .icon-folder {
          color: var(--accent-primary);
        }
      }

      &--file {
        padding-left: var(--space-5);
        color: var(--text-secondary);
        position: relative;

        &::before {
          content: '';
          position: absolute;
          left: 10px;
          top: -8px;
          bottom: 10px;
          width: 1px;
          background: var(--outline-variant);
        }

        &::after {
          content: '';
          position: absolute;
          left: 10px;
          top: 10px;
          width: 8px;
          height: 1px;
          background: var(--outline-variant);
        }

        .icon-file {
          color: var(--text-muted);
        }

        .file-path {
          font-family: var(--font-mono);
          font-size: var(--font-size-xs);
        }

        .file-desc {
          color: var(--text-muted);
          font-size: var(--font-size-xs);
        }
      }

      &--empty {
        padding-left: var(--space-5);
        color: var(--text-muted);
        font-style: italic;
      }
    }

    .risk-tag {
      font-size: 10px;
      padding: 1px 6px;
      border-radius: 2px;
      margin-left: auto;
      font-weight: var(--font-weight-medium);

      &--high {
        background: rgba(248, 113, 113, 0.12);
        color: #f87171;
        border: 1px solid rgba(248, 113, 113, 0.2);
      }

      &--medium {
        background: rgba(251, 191, 36, 0.12);
        color: #fbbf24;
        border: 1px solid rgba(251, 191, 36, 0.2);
      }

      &--low {
        background: rgba(52, 211, 153, 0.12);
        color: #34d399;
        border: 1px solid rgba(52, 211, 153, 0.2);
      }
    }
  }

  .cyber-timeline {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    padding-left: 20px;
    margin-top: var(--space-3);

    &::before {
      content: '';
      position: absolute;
      left: 7px;
      top: 10px;
      bottom: 10px;
      width: 2px;
      background: var(--outline-variant);
    }

    &__item {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);

      &--approved {
        .cyber-timeline__dot {
          background: rgba(52, 211, 153, 0.2);
          border-color: #34d399;
          color: #34d399;
          box-shadow: 0 0 8px rgba(52, 211, 153, 0.3);
        }
        .cyber-timeline__card {
          border-left: 3px solid #34d399;
        }
      }

      &--rejected {
        .cyber-timeline__dot {
          background: rgba(248, 113, 113, 0.2);
          border-color: #f87171;
          color: #f87171;
          box-shadow: 0 0 8px rgba(248, 113, 113, 0.3);
        }
        .cyber-timeline__card {
          border-left: 3px solid #f87171;
        }
      }

      &--pending {
        .cyber-timeline__dot {
          background: rgba(251, 191, 36, 0.2);
          border-color: #fbbf24;
          color: #fbbf24;
          box-shadow: 0 0 8px rgba(251, 191, 36, 0.3);
        }
        .cyber-timeline__card {
          border-left: 3px solid #fbbf24;
        }
      }
    }

    &__badge {
      position: absolute;
      left: -20px;
      top: 12px;
      transform: translateX(-50%);
      z-index: 1;
    }

    &__dot {
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid var(--outline-variant);
      background: var(--surface);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 8px;
      color: var(--text-muted);
      transition: all 0.3s ease;
    }

    &__card {
      background: var(--surface-container);
      border: 1px solid var(--outline-variant);
      border-radius: var(--radius-md);
      padding: var(--space-3);
      transition: all 0.2s ease;

      &:hover {
        border-color: var(--text-muted);
      }
    }

    &__card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2);
      border-bottom: 1px dashed var(--outline-variant);
      padding-bottom: var(--space-2);
    }

    .approver-info-row {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .approver-name {
      font-weight: var(--font-weight-semibold);
      font-size: var(--font-size-sm);
      color: var(--text-primary);
    }

    .approver-role {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
      background: rgba(255, 255, 255, 0.05);
      padding: 1px 4px;
      border-radius: 2px;
    }

    .approval-time {
      font-size: var(--font-size-xs);
      color: var(--text-muted);
    }

    &__card-body {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .status-indicator {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--font-size-xs);

      .status-label {
        color: var(--text-muted);
      }

      .status-value {
        font-weight: var(--font-weight-medium);

        &--approved { color: #34d399; }
        &--rejected { color: #f87171; }
        &--pending { color: #fbbf24; }
      }
    }

    .approver-comment {
      margin: 0;
      font-size: var(--font-size-xs);
      color: var(--text-secondary);
      background: rgba(255, 255, 255, 0.02);
      padding: var(--space-2);
      border-radius: var(--radius-sm);
      border-left: 2px solid var(--outline-variant);

      &--empty {
        color: var(--text-muted);
        font-style: italic;
        border-left-style: dashed;
      }
    }
  }

  .detail-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-3);
    margin-top: var(--space-5);
    padding-top: var(--space-4);
    border-top: 1px solid var(--outline-variant);

    .action-btn {
      padding: 8px 18px;
      font-size: var(--font-size-sm);
      border-radius: var(--radius-md);
    }
  }
}

:deep(.change-detail-modal .ant-modal-content) {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
}

:deep(.change-detail-modal .ant-modal-header) {
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);
}

:deep(.change-detail-modal .ant-modal-title) {
  color: var(--text-primary);
  font-family: var(--font-display);
}

:deep(.change-detail-modal .ant-modal-close) {
  color: var(--text-tertiary);
}

/* Approval Modal overrides */
:deep(.change-approval-modal .ant-modal-content) {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
}

:deep(.change-approval-modal .ant-modal-header) {
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);
}

:deep(.change-approval-modal .ant-modal-title) {
  color: var(--text-primary);
  font-family: var(--font-display);
}

:deep(.change-approval-modal .ant-modal-close) {
  color: var(--text-tertiary);
}

:deep(.change-approval-modal .ant-form-item-label > label) {
  color: var(--text-secondary);
}

:deep(.change-approval-modal .ant-input) {
  background: var(--surface-container);
  border-color: var(--outline-variant);
  color: var(--text-primary);

  &:focus {
    border-color: var(--accent-primary);
    box-shadow: 0 0 0 2px rgba(129, 140, 248, 0.2);
  }
}

.approval-form {
  padding-top: var(--space-3);

  .approval-radio--approve {
    &.ant-radio-button-wrapper-checked {
      background: #34d399 !important;
      border-color: #34d399 !important;
      color: #0f0f12 !important;
    }
  }
  .approval-radio--reject {
    &.ant-radio-button-wrapper-checked {
      background: #f87171 !important;
      border-color: #f87171 !important;
      color: #0f0f12 !important;
    }
  }
}
</style>
