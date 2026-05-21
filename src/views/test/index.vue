<template>
  <div class="qa-workbench">
    <QaHeader
      active-role="qa"
      :search-query="searchQuery"
      @update:search-query="searchQuery = $event"
      @search="handleGlobalSearch"
    />

    <!-- Sub nav stats -->
    <div class="qa-subnav">
      <div class="qa-subnav__stats">
        <div class="qa-subnav__stat">
          <MonoLabel size="xs" primary>COVERAGE</MonoLabel>
          <span class="qa-subnav__value">87%</span>
        </div>
        <div class="qa-subnav__stat">
          <MonoLabel size="xs" muted>OPEN DEFECTS</MonoLabel>
          <span class="qa-subnav__value">22</span>
        </div>
        <div class="qa-subnav__stat">
          <MonoLabel size="xs" muted>FLAKY TESTS</MonoLabel>
          <span class="qa-subnav__value qa-subnav__value--warning">04</span>
        </div>
        <div class="qa-subnav__stat">
          <MonoLabel size="xs" muted>E2E OPEN</MonoLabel>
          <span class="qa-subnav__value">94%</span>
        </div>
        <div class="qa-subnav__stat">
          <MonoLabel size="xs" muted>REGRESSION SUITE</MonoLabel>
          <span class="qa-subnav__value">12</span>
        </div>
        <div class="qa-subnav__stat">
          <MonoLabel size="xs" muted>MTTR</MonoLabel>
          <span class="qa-subnav__value">1.8h</span>
        </div>
      </div>
    </div>

    <!-- QA Brief -->
    <div class="qa-brief">
      <div class="qa-brief__meta">
        <MonoLabel size="sm" muted>QA BRIEF · TUESDAY 14:32 UTC</MonoLabel>
      </div>
      <h1 class="qa-brief__greeting">Good afternoon, Yibin</h1>
      <p class="qa-brief__summary">
        <span class="qa-brief__highlight">04 flaky tests</span> detected ·
        <span class="qa-brief__highlight">22 open defects</span> across
        <span class="qa-brief__highlight">06 modules</span>
      </p>
    </div>

    <!-- Bento Grid -->
    <div class="bento-grid">
      <!-- Coverage Ring -->
      <BentoCell :col-span="3" :row-span="2" class="metric-cell">
        <div class="metric-cell__header">
          <MonoLabel size="xs" muted>UNIT COVERAGE</MonoLabel>
          <span class="metric-cell__trend metric-cell__trend--up">+7%</span>
        </div>
        <div class="metric-cell__body">
          <CoverageRing :value="87" />
        </div>
      </BentoCell>

      <!-- E2E Bar -->
      <BentoCell :col-span="3" :row-span="2" class="metric-cell">
        <div class="metric-cell__header">
          <MonoLabel size="xs" muted>E2E GREEN_RATE</MonoLabel>
          <span class="metric-cell__trend metric-cell__trend--up">+3% trend</span>
        </div>
        <div class="metric-cell__body metric-cell__body--center">
          <E2EBar :value="94" />
        </div>
      </BentoCell>

      <!-- Failed Pipelines -->
      <BentoCell :col-span="6" :row-span="2" class="pipeline-cell">
        <div class="pipeline-cell__header">
          <MonoLabel size="xs" muted>FAILED PIPELINES</MonoLabel>
          <MonoLabel size="xs" danger>LIVE MONITOR</MonoLabel>
        </div>
        <div class="pipeline-cell__list">
          <div
            v-for="pipeline in failedPipelines"
            :key="pipeline.name"
            class="pipeline-item"
          >
            <div class="pipeline-item__info">
              <MonoLabel size="xs" muted>FLAKY</MonoLabel>
              <span class="pipeline-item__name">{{ pipeline.name }}</span>
            </div>
            <div class="pipeline-item__stats">
              <span class="pipeline-item__fail-rate">{{ pipeline.failRate }}% fail</span>
              <button
                class="pipeline-item__action"
                :class="`pipeline-item__action--${pipeline.severity}`"
                @click="analyzeRoot(pipeline)"
              >
                ANALYZE ROOT
              </button>
            </div>
          </div>
        </div>
      </BentoCell>

      <!-- Defect Density -->
      <BentoCell :col-span="4" :row-span="2" class="density-cell">
        <div class="density-cell__header">
          <MonoLabel size="xs" muted>DEFECT DENSITY</MonoLabel>
        </div>
        <DefectDensityMap />
      </BentoCell>

      <!-- MTTR Chart -->
      <BentoCell :col-span="4" :row-span="2" class="mttr-cell">
        <div class="mttr-cell__header">
          <MonoLabel size="xs" muted>MTTR</MonoLabel>
          <span class="mttr-cell__value">
            <MetricValue size="lg">1.8h</MetricValue>
            <span class="mttr-cell__trend">-22%</span>
          </span>
        </div>
        <MttrChart />
      </BentoCell>

      <!-- Hermes Copilot -->
      <BentoCell :col-span="4" :row-span="2" class="hermes-cell">
        <HermesCopilot />
      </BentoCell>
    </div>

    <!-- Test Case Table Section -->
    <div class="test-section">
      <div class="test-section__header">
        <h2 class="test-section__title">
          <MonoLabel size="sm">TEST CASES</MonoLabel>
        </h2>
        <div class="test-section__actions">
          <a-input
            v-model:value="queryParams.keyword"
            placeholder="Search test cases..."
            style="width: 240px"
            allow-clear
            @press-enter="handleSearch"
          >
            <template #prefix>
              <SearchOutlined />
            </template>
          </a-input>
          <a-select
            v-model:value="queryParams.status"
            placeholder="Status"
            style="width: 140px"
            allow-clear
            @change="handleSearch"
          >
            <a-select-option value="DRAFT">Draft</a-select-option>
            <a-select-option value="READY">Ready</a-select-option>
            <a-select-option value="PASSED">Passed</a-select-option>
            <a-select-option value="FAILED">Failed</a-select-option>
            <a-select-option value="BLOCKED">Blocked</a-select-option>
          </a-select>
          <a-button type="primary" @click="handleCreate">
            <PlusOutlined /> Create
          </a-button>
        </div>
      </div>

      <a-table
        :columns="columns"
        :data-source="testCaseList"
        :loading="loading"
        :pagination="{
          current: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          showSizeChanger: true,
          showQuickJumper: true
        }"
        :row-selection="{
          selectedRowKeys: selectedTestCaseIds,
          onChange: handleSelectionChange
        }"
        class="test-table"
        @change="handleTableChange"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'title'">
            <a @click="handleViewDetail(record)">{{ record.title }}</a>
          </template>
          <template v-else-if="column.key === 'priority'">
            <a-tag :color="getPriorityColor(record.priority)">
              {{ getPriorityText(record.priority) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'status'">
            <a-tag :color="getStatusColor(record.status)">
              {{ getStatusText(record.status) }}
            </a-tag>
          </template>
          <template v-else-if="column.key === 'type'">
            <MonoLabel size="xs">{{ getTypeText(record.type) }}</MonoLabel>
          </template>
          <template v-else-if="column.key === 'passRate'">
            <a-progress
              :percent="getPassRate(record)"
              :status="getPassRateStatus(record)"
              :stroke-color="getPassRateColor(record)"
              size="small"
            />
          </template>
          <template v-else-if="column.key === 'actions'">
            <a-space>
              <a-button type="link" size="small" @click="handleExecute(record)">Run</a-button>
              <a-button type="link" size="small" @click="handleEdit(record)">Edit</a-button>
              <a-popconfirm title="Delete?" @confirm="handleDelete(record)">
                <a-button type="link" size="small" danger>Del</a-button>
              </a-popconfirm>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>

    <!-- Modals -->
    <TestCaseFormModal
      v-model:visible="formModalVisible"
      :test-case="currentEditTestCase"
      @success="handleFormSuccess"
    />
    <TestCaseDetailDrawer
      v-model:visible="detailDrawerVisible"
      :test-case-id="currentTestCaseId"
      @edit="handleEdit"
      @execute="handleExecute"
    />
    <TestExecutionModal
      v-model:visible="executionModalVisible"
      :test-case="currentExecuteTestCase"
      @success="handleExecutionSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  PlusOutlined,
  SearchOutlined
} from '@ant-design/icons-vue'
import BentoCell from '@/components/bento/BentoCell.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import MetricValue from '@/components/bento/MetricValue.vue'
import QaHeader from './components/QaHeader.vue'
import CoverageRing from './components/CoverageRing.vue'
import E2EBar from './components/E2EBar.vue'
import DefectDensityMap from './components/DefectDensityMap.vue'
import MttrChart from './components/MttrChart.vue'
import HermesCopilot from './components/HermesCopilot.vue'
import TestCaseFormModal from './components/TestCaseFormModal.vue'
import TestCaseDetailDrawer from './components/TestCaseDetailDrawer.vue'
import TestExecutionModal from './components/TestExecutionModal.vue'
import { useTestCaseView } from '@/composables/useTestCaseView'

const router = useRouter()
const searchQuery = ref('')

const {
  testCaseList,
  loading,
  pagination,
  selectedTestCaseIds,
  statistics,
  queryParams,
  formModalVisible,
  detailDrawerVisible,
  executionModalVisible,
  currentEditTestCase,
  currentTestCaseId,
  currentExecuteTestCase,
  columns,
  getPriorityColor,
  getPriorityText,
  getStatusColor,
  getStatusText,
  getTypeText,
  getPassRate,
  getPassRateStatus,
  getPassRateColor,
  handleSearch,
  handleTableChange,
  handleSelectionChange,
  handleCreate,
  handleEdit,
  handleViewDetail,
  handleExecute,
  handleDelete,
  handleFormSuccess,
  handleExecutionSuccess
} = useTestCaseView()

const failedPipelines = [
  { name: 'Checkout Flow', failRate: 38, severity: 'critical' },
  { name: 'Authentication', failRate: 22, severity: 'warning' },
  { name: 'Document Mgmt', failRate: 11, severity: 'stable' }
]

const handleGlobalSearch = () => {
  queryParams.value.keyword = searchQuery.value
  handleSearch()
}

const analyzeRoot = (pipeline: typeof failedPipelines[0]) => {
  router.push({ name: 'Bug', query: { module: pipeline.name } })
}
</script>

<style scoped lang="scss">
.qa-workbench {
  min-height: 100vh;
  background: var(--surface-container-lowest);
  color: var(--text-primary);
}

.qa-subnav {
  padding: var(--space-2) var(--space-5);
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);

  &__stats {
    display: flex;
    align-items: center;
    gap: var(--space-6);
    flex-wrap: wrap;
  }

  &__stat {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__value {
    font-family: var(--font-mono-data);
    font-size: 12px;
    font-weight: 600;
    color: var(--text-primary);

    &--warning {
      color: var(--accent-warning);
    }
  }
}

.qa-brief {
  padding: var(--space-6) var(--space-5) var(--space-4);

  &__meta {
    margin-bottom: var(--space-2);
  }

  &__greeting {
    font-family: var(--font-headline);
    font-size: var(--font-size-3xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    margin: 0 0 var(--space-2);
    letter-spacing: -0.02em;
  }

  &__summary {
    font-size: var(--font-size-base);
    color: var(--text-secondary);
    margin: 0;
  }

  &__highlight {
    color: var(--text-primary);
    font-weight: var(--font-weight-medium);
  }
}

.bento-grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: var(--space-4);
  padding: 0 var(--space-5) var(--space-5);
}

.metric-cell {
  padding: var(--space-4);
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--space-4);
  }

  &__trend {
    font-family: var(--font-mono-data);
    font-size: 11px;
    font-weight: 500;

    &--up {
      color: var(--accent-success);
    }
  }

  &__body {
    flex: 1;
    display: flex;
    align-items: center;

    &--center {
      justify-content: center;
    }
  }
}

.pipeline-cell {
  padding: var(--space-4);
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--space-4);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    flex: 1;
    justify-content: center;
  }
}

.pipeline-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-4);
  background: var(--surface-container);
  border-radius: var(--radius-md);
  border: 1px solid var(--outline-variant);

  &__info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__name {
    font-family: var(--font-headline);
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }

  &__stats {
    display: flex;
    align-items: center;
    gap: var(--space-4);
  }

  &__fail-rate {
    font-family: var(--font-mono-data);
    font-size: var(--font-size-sm);
    color: var(--accent-error);
    font-weight: var(--font-weight-semibold);
  }

  &__action {
    padding: 6px 16px;
    border: none;
    border-radius: var(--radius-sm);
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.08em;
    font-weight: var(--font-weight-semibold);
    cursor: pointer;
    transition: all 0.2s ease;

    &--critical {
      background: var(--accent-error);
      color: white;

      &:hover {
        box-shadow: 0 0 12px var(--accent-error-dim);
      }
    }

    &--warning {
      background: var(--accent-warning);
      color: var(--text-inverse);

      &:hover {
        box-shadow: 0 0 12px var(--accent-warning-dim);
      }
    }

    &--stable {
      background: var(--surface-container-high);
      color: var(--text-secondary);
      border: 1px solid var(--outline-variant);

      &:hover {
        border-color: var(--outline);
      }
    }
  }
}

.density-cell {
  padding: var(--space-4);

  &__header {
    margin-bottom: var(--space-4);
  }
}

.mttr-cell {
  padding: var(--space-4);
  display: flex;
  flex-direction: column;

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--space-3);
  }

  &__value {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__trend {
    font-family: var(--font-mono-data);
    font-size: 11px;
    color: var(--accent-success);
    font-weight: 500;
  }
}

.hermes-cell {
  padding: var(--space-4);
}

.test-section {
  padding: 0 var(--space-5) var(--space-6);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--space-4);
    padding: var(--space-4) 0;
    border-top: 1px solid var(--outline-variant);
  }

  &__title {
    margin: 0;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
}

.test-table {
  :deep(.ant-table) {
    background: transparent;

    .ant-table-thead > tr > th {
      background: var(--surface-container);
      color: var(--text-tertiary);
      border-bottom: 1px solid var(--outline-variant);
      font-weight: var(--font-weight-medium);
      font-family: var(--font-mono-label);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .ant-table-tbody > tr > td {
      border-bottom: 1px solid var(--outline-variant);
      color: var(--text-secondary);
    }

    .ant-table-tbody > tr:hover > td {
      background: rgba(137, 206, 255, 0.04);
    }
  }
}
</style>
