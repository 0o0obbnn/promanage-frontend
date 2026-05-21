<template>
  <BentoCell :col-span="4" class="activity-timeline">
    <div class="activity-timeline__inner">
      <MonoLabel muted size="sm" class="activity-timeline__title">
        ACTIVITY_TIMELINE
      </MonoLabel>

      <div class="activity-timeline__list">
        <div
          v-for="(event, index) in events"
          :key="event.id"
          class="activity-timeline__item"
        >
          <div class="activity-timeline__dot-wrap">
            <div
              class="activity-timeline__dot"
              :style="{ backgroundColor: event.dotColor }"
            />
            <div
              v-if="index < events.length - 1"
              class="activity-timeline__line"
            />
          </div>
          <div class="activity-timeline__content">
            <span class="activity-timeline__time">
              {{ event.time }} · {{ event.type }}
            </span>
            <p class="activity-timeline__desc">
              <template v-if="event.user">
                <span
                  class="activity-timeline__user"
                  :style="{ color: event.userColor }"
                >
                  {{ event.user }}
                </span>
              </template>
              <template v-if="event.type === '更新'">
                更新了
              </template>
              <template v-else-if="event.type === '预警'">
                触发
              </template>
              <template v-else-if="event.type === '缺陷'">
                提交了 3 个 P0 级别缺陷在
              </template>
              <template v-else-if="event.type === '交付'">
                项目
              </template>
              <template v-else-if="event.type === '系统'">
                生成了上周研发效能报告
              </template>
              <template v-if="event.projectName">
                <span class="activity-timeline__project">
                  {{ event.projectName }}
                </span>
                <template v-if="event.type === '更新'">
                  的需求文档
                </template>
                <template v-else-if="event.type === '预警'">
                  项目延期风险提示
                </template>
                <template v-else-if="event.type === '交付'">
                  通过第一阶段里程碑审查
                </template>
              </template>
            </p>
          </div>
        </div>
      </div>
    </div>
  </BentoCell>
</template>

<script setup lang="ts">
import BentoCell from '@/components/bento/BentoCell.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import type { TimelineEvent } from './utils'

interface Props {
  events: TimelineEvent[]
}

defineProps<Props>()
</script>

<style scoped lang="scss">
.activity-timeline {
  &__inner {
    padding: var(--space-5);
    display: flex;
    flex-direction: column;
    gap: var(--space-5);
  }

  &__title {
    letter-spacing: 0.15em;
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    position: relative;
  }

  &__item {
    display: flex;
    gap: var(--space-3);
    position: relative;
  }

  &__dot-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;
    width: 24px;
    position: relative;
  }

  &__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex-shrink: 0;
    z-index: 1;
  }

  &__line {
    position: absolute;
    top: 12px;
    bottom: -20px;
    left: 50%;
    transform: translateX(-50%);
    width: 1px;
    background: var(--outline-variant);
    opacity: 0.5;
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    padding-top: 0;
    min-width: 0;
  }

  &__time {
    font-family: var(--font-mono-label);
    font-size: 10px;
    color: var(--text-muted);
    letter-spacing: 0.04em;
  }

  &__desc {
    font-size: 13px;
    color: var(--text-primary);
    line-height: 1.5;
    margin: 0;
  }

  &__user {
    font-weight: var(--font-weight-semibold);
  }

  &__project {
    color: var(--secondary);
    font-weight: var(--font-weight-medium);
  }
}
</style>
