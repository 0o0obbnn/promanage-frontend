<template>
  <BentoCell
    :col-span="12"
    accent-color="#ec4899"
    class="risk-alert-card"
  >
    <div class="risk-alert-card__inner">
      <!-- Left Content -->
      <div class="risk-alert-card__content">
        <!-- Header -->
        <div class="risk-alert-card__header">
          <div class="risk-alert-card__title-row">
            <WarningOutlined class="risk-alert-card__icon" />
            <h3 class="risk-alert-card__title">
              {{ riskProject?.name || 'Helios 交付' }} · TOP RISK ALERT
            </h3>
          </div>
          <MonoLabel muted size="xs" class="risk-alert-card__subtitle">
            Telemetry Analysis & AI Diagnostics
          </MonoLabel>
        </div>

        <!-- Metrics -->
        <div class="risk-alert-card__metrics">
          <div class="risk-alert-card__metric">
            <MonoLabel muted size="xs">HEALTH_INDEX</MonoLabel>
            <MetricValue size="md" danger>62%</MetricValue>
          </div>
          <div class="risk-alert-card__metric">
            <MonoLabel muted size="xs">PROGRESS</MonoLabel>
            <MetricValue size="md">89%</MetricValue>
          </div>
          <div class="risk-alert-card__metric">
            <MonoLabel muted size="xs">BUDGET_BURN</MonoLabel>
            <MetricValue size="md" warning>94%</MetricValue>
          </div>
        </div>

        <!-- AI Assessment -->
        <div class="risk-alert-card__assessment">
          <p class="risk-alert-card__assessment-text">
            <span class="risk-alert-card__assessment-highlight">AI Risk Assessment:</span>
            识别到 3 个关键瓶颈点：1. 核心中间件开发进度滞后 15%；
            2. 缺陷修复率连续两周低于平均值 40%；
            3. 团队负载超过 120%。建议立即介入。
          </p>
          <div class="risk-alert-card__actions">
            <button
              v-for="action in actions"
              :key="action"
              class="risk-alert-card__action-btn"
            >
              {{ action }}
            </button>
          </div>
        </div>
      </div>

      <!-- Right Panel: Burndown Chart -->
      <div class="risk-alert-card__chart-panel">
        <MonoLabel muted size="xs" class="risk-alert-card__chart-label">
          Burndown Velocity
        </MonoLabel>
        <div class="risk-alert-card__chart">
          <div
            v-for="(height, i) in burndownData"
            :key="i"
            class="risk-alert-card__chart-bar"
            :class="{ 'risk-alert-card__chart-bar--danger': i >= 5 }"
            :style="{ height: `${height}%` }"
          />
        </div>
        <div class="risk-alert-card__chart-axis">
          <span class="risk-alert-card__chart-axis-label">W12</span>
          <span class="risk-alert-card__chart-axis-label">W18</span>
        </div>

        <!-- Last Intervention -->
        <div class="risk-alert-card__intervention">
          <HistoryOutlined class="risk-alert-card__intervention-icon" />
          <span class="risk-alert-card__intervention-text">
            上次干预: 2天前
          </span>
        </div>
      </div>
    </div>
  </BentoCell>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { WarningOutlined, HistoryOutlined } from '@ant-design/icons-vue'
import BentoCell from '@/components/bento/BentoCell.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import MetricValue from '@/components/bento/MetricValue.vue'
import type { Project } from '@/types/project'

interface Props {
  riskProject?: Project
}

defineProps<Props>()

const actions = ['调配资源', '推迟里程碑', '召集复盘']

const burndownData = [100, 85, 90, 70, 65, 40, 20]

const chartBarColors = computed(() =>
  burndownData.map((_, i) => (i >= 5 ? '#ec4899' : '#3e4850'))
)
</script>

<style scoped lang="scss">
.risk-alert-card {
  &__inner {
    display: flex;
    gap: var(--space-8);
    padding: var(--space-6);
    min-height: 280px;
  }

  &__content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  &__header {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__title-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__icon {
    font-size: 24px;
    color: var(--accent-error);
    flex-shrink: 0;
  }

  &__title {
    font-family: var(--font-headline);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold);
    color: var(--accent-error);
    margin: 0;
    line-height: var(--line-height-tight);
  }

  &__subtitle {
    text-transform: uppercase;
    letter-spacing: 0.15em;
  }

  &__metrics {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-6);
    padding: var(--space-4) 0;
    border-top: 1px solid var(--outline-variant);
    border-bottom: 1px solid var(--outline-variant);
  }

  &__metric {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__assessment {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  &__assessment-text {
    font-size: var(--font-size-base);
    color: var(--text-secondary);
    line-height: var(--line-height-relaxed);
    margin: 0;
  }

  &__assessment-highlight {
    color: var(--accent-error);
    font-weight: var(--font-weight-semibold);
  }

  &__actions {
    display: flex;
    gap: var(--space-3);
  }

  &__action-btn {
    padding: var(--space-2) var(--space-4);
    border: 1px solid var(--outline-variant);
    background: transparent;
    color: var(--text-primary);
    border-radius: var(--radius-sm);
    font-family: var(--font-mono-label);
    font-size: 11px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: var(--surface-container-high);
    }
  }

  &__chart-panel {
    width: 280px;
    border-left: 1px solid var(--outline-variant);
    padding-left: var(--space-8);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  &__chart-label {
    text-transform: uppercase;
    letter-spacing: 0.1em;
  }

  &__chart {
    display: flex;
    align-items: flex-end;
    gap: 4px;
    height: 120px;
    margin-top: var(--space-4);
  }

  &__chart-bar {
    flex: 1;
    background: var(--outline-variant);
    border-radius: var(--radius-xs);
    opacity: 0.6;
    transition: opacity 0.2s ease;

    &--danger {
      background: var(--accent-error);
      opacity: 0.8;
    }

    &:hover {
      opacity: 1;
    }
  }

  &__chart-axis {
    display: flex;
    justify-content: space-between;
    margin-top: var(--space-2);
  }

  &__chart-axis-label {
    font-family: var(--font-mono-label);
    font-size: 9px;
    color: var(--text-muted);
    letter-spacing: 0.04em;
  }

  &__intervention {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3);
    background: var(--surface-container-high);
    border-radius: var(--radius-sm);
    border: 1px solid var(--outline-variant);
  }

  &__intervention-icon {
    font-size: 18px;
    color: var(--accent-error);
  }

  &__intervention-text {
    font-size: 12px;
    color: var(--text-primary);
  }
}
</style>
