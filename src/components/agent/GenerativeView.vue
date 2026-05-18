<script setup lang="ts">
import { computed } from 'vue'
import type { ChatMessage } from '@/types/agent'

const props = defineProps<{
  message: ChatMessage
}>()

// 简单的 Markdown 渲染（实际生产应该用 marked 或 markdown-it）
const renderMarkdown = (text: string) => {
  if (!text) return ''
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    .replace(/\n/g, '<br/>')
}

// 模拟动态组件注册表（实际生产应使用 Async Components）
const dynamicComponents: Record<string, any> = {
  // 占位符，真实开发中会 import 对应的图表/表格组件
  BatchAssignCard: {
    template: `
      <div class="gen-ui-card">
        <div class="gen-ui-header">
          <span class="gen-ui-title">📦 批量操作确认</span>
          <span class="gen-ui-badge">高优</span>
        </div>
        <div class="gen-ui-body">
          检测到 {{ props.itemsCount }} 个符合条件的任务，是否一键指派？
        </div>
        <div class="gen-ui-footer">
          <button class="gen-ui-btn gen-ui-btn-primary">立即执行</button>
          <button class="gen-ui-btn">查看详情</button>
        </div>
      </div>
    `,
    props: ['itemsCount', 'priority']
  },
  BurnDownChart: {
    template: `
      <div class="gen-ui-card">
        <div class="gen-ui-header">
          <span class="gen-ui-title">📈 燃尽图预览 (项目ID: {{ props.projectId || '未知' }})</span>
        </div>
        <div class="gen-ui-chart-placeholder">
          <div class="bar" style="height: 100%"></div>
          <div class="bar" style="height: 80%"></div>
          <div class="bar" style="height: 60%"></div>
          <div class="bar" style="height: 70%; background: var(--error-color)"></div>
        </div>
      </div>
    `,
    props: ['projectId']
  }
}

const resolvedComponent = computed(() => {
  if (!props.message.uiComponent) return null
  return dynamicComponents[props.message.uiComponent] || null
})
</script>

<template>
  <div class="generative-view" :class="[`role-${message.role}`]">
    <div class="avatar">
      <span v-if="message.role === 'user'">👤</span>
      <span v-else>✨</span>
    </div>
    <div class="content-wrapper">
      <div class="text-content" v-html="renderMarkdown(message.content)"></div>
      <div v-if="resolvedComponent" class="ui-content">
        <component :is="resolvedComponent" v-bind="message.uiProps || {}" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.generative-view {
  display: flex;
  gap: var(--space-3);
  margin-bottom: var(--space-4);

  &.role-user {
    flex-direction: row-reverse;
    
    .content-wrapper {
      background: var(--surface-container);
      border-radius: var(--radius-lg) 0 var(--radius-lg) var(--radius-lg);
    }
  }

  &.role-assistant {
    .content-wrapper {
      background: transparent;
    }
  }

  .avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--surface);
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--outline-variant);
    flex-shrink: 0;
  }

  .content-wrapper {
    max-width: 85%;
    padding: var(--space-3);
    color: var(--text-primary);
    line-height: 1.6;
    font-size: var(--font-size-sm);
  }

  .ui-content {
    margin-top: var(--space-3);
  }
}

/* 动态渲染的 UI 卡片样式注入全局或局部 */
:deep(.gen-ui-card) {
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  background: var(--surface-container-lowest);
  overflow: hidden;
  box-shadow: var(--shadow-sm);

  .gen-ui-header {
    padding: var(--space-3);
    background: var(--surface);
    border-bottom: 1px solid var(--outline-variant);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .gen-ui-title {
    font-weight: 500;
  }

  .gen-ui-badge {
    font-size: 10px;
    background: var(--error-color);
    color: white;
    padding: 2px 6px;
    border-radius: 10px;
  }

  .gen-ui-body {
    padding: var(--space-4);
  }

  .gen-ui-footer {
    padding: var(--space-3);
    border-top: 1px solid var(--outline-variant);
    display: flex;
    gap: var(--space-2);
    justify-content: flex-end;
  }

  .gen-ui-btn {
    padding: 4px 12px;
    border-radius: var(--radius-sm);
    border: 1px solid var(--outline-variant);
    background: var(--surface-container-lowest);
    cursor: pointer;

    &-primary {
      background: var(--primary-color);
      color: white;
      border-color: var(--primary-color);
    }
  }

  .gen-ui-chart-placeholder {
    height: 120px;
    padding: var(--space-4);
    display: flex;
    align-items: flex-end;
    gap: 8px;

    .bar {
      flex: 1;
      background: var(--primary-color);
      border-radius: 4px 4px 0 0;
      opacity: 0.8;
    }
  }
}
</style>
