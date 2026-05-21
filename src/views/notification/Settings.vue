<template>
  <div class="notification-settings-page">
    <!-- Header -->
    <div class="settings-header">
      <a-button type="link" class="back-btn" @click="goBack">
        <LeftOutlined />
        返回通知中心
      </a-button>
      <h1>通知设置</h1>
      <p>管理您接收通知的通道与关注的事件类型</p>
    </div>

    <!-- Content -->
    <div class="settings-content">
      <a-spin :spinning="loading">
        <a-form layout="vertical">
          <!-- Notification Channels -->
          <div class="settings-section">
            <h3 class="section-title">接收通道</h3>
            <p class="section-desc">配置接收通知的具体形式（支持多选）</p>

            <div class="channel-row">
              <div class="channel-info">
                <span class="channel-name">系统内推送 (Web Push)</span>
                <span class="channel-desc">在系统右上角通知中心及气泡提示中显示</span>
              </div>
              <a-switch v-model:checked="preferences.pushEnabled" />
            </div>

            <div class="channel-row">
              <div class="channel-info">
                <span class="channel-name">邮件通知</span>
                <span class="channel-desc">当有重要提醒时，向您的安全邮箱发送通知邮件</span>
              </div>
              <a-switch v-model:checked="preferences.emailEnabled" />
            </div>
          </div>

          <!-- Notification Types -->
          <div class="settings-section">
            <h3 class="section-title">关注的事件</h3>
            <p class="section-desc">选择哪些事件发生时您希望收到提醒</p>

            <div class="type-settings-grid">
              <div v-for="typeInfo in notificationTypes" :key="typeInfo.value" class="type-row">
                <div class="type-info">
                  <span class="type-label">{{ typeInfo.label }}</span>
                  <span class="type-desc">{{ typeInfo.desc }}</span>
                </div>
                <a-switch v-model:checked="preferences.types[typeInfo.value]" />
              </div>
            </div>
          </div>

          <!-- Notification Rules -->
          <div class="settings-section">
            <div class="section-header-row">
              <div>
                <h3 class="section-title">过滤与转发规则</h3>
                <p class="section-desc">配置基于事件属性的自动路由与静音规则</p>
              </div>
              <a-button type="dashed" size="small" class="add-rule-btn" @click="showAddRuleModal">
                <PlusOutlined />
                新增规则
              </a-button>
            </div>

            <div v-if="rules.length === 0" class="rules-empty">
              暂无自定义过滤规则
            </div>
            <div v-else class="rules-list">
              <div v-for="rule in rules" :key="rule.id" class="rule-card">
                <div class="rule-card__header">
                  <span class="rule-name">{{ rule.name }}</span>
                  <div class="rule-actions">
                    <a-switch :checked="rule.enabled" size="small" @change="toggleRuleEnabled(rule)" />
                    <a-button type="link" size="small" danger @click="handleDeleteRule(rule.id)">
                      <DeleteOutlined />
                    </a-button>
                  </div>
                </div>
                <div class="rule-card__body">
                  <div class="rule-condition">
                    <span class="condition-label">当满足条件:</span>
                    <span class="condition-value">
                      {{ formatTriggerField(rule.trigger.field) }}
                      {{ formatTriggerOperator(rule.trigger.operator) }}
                      <span class="highlight-val">"{{ rule.trigger.value }}"</span>
                    </span>
                  </div>
                  <div class="rule-actions-target">
                    <span class="action-label">分发至通道:</span>
                    <div class="action-badges">
                      <span v-for="ch in rule.channels" :key="ch" class="channel-badge">
                        {{ formatChannel(ch) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="settings-actions">
            <a-button type="primary" :loading="saving" @click="saveSettings">
              保存设置
            </a-button>
            <a-button type="default" @click="goBack">
              取消
            </a-button>
          </div>
        </a-form>
      </a-spin>
    </div>

    <!-- Add Rule Modal -->
    <a-modal
      v-model:open="ruleModalVisible"
      title="新增过滤与转发规则"
      ok-text="确认"
      cancel-text="取消"
      :confirm-loading="savingRule"
      width="480px"
      class="rule-edit-modal"
      @ok="handleSaveRule"
    >
      <div class="rule-form">
        <a-form layout="vertical">
          <a-form-item label="规则名称" required>
            <a-input v-model:value="newRuleForm.name" placeholder="例如：紧急变更邮件通知" />
          </a-form-item>
          <div class="trigger-condition-group">
            <span class="group-label">触发条件</span>
            <a-row :gutter="8">
              <a-col :span="8">
                <a-form-item label="字段" required>
                  <a-select v-model:value="newRuleForm.trigger.field">
                    <a-select-option value="priority">优先级</a-select-option>
                    <a-select-option value="type">通知类型</a-select-option>
                    <a-select-option value="projectName">项目名称</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="操作符" required>
                  <a-select v-model:value="newRuleForm.trigger.operator">
                    <a-select-option value="EQUALS">等于</a-select-option>
                    <a-select-option value="CONTAINS">包含</a-select-option>
                  </a-select>
                </a-form-item>
              </a-col>
              <a-col :span="8">
                <a-form-item label="匹配值" required>
                  <a-input v-model:value="newRuleForm.trigger.value" placeholder="值" />
                </a-form-item>
              </a-col>
            </a-row>
          </div>
          <a-form-item label="分发通道 (可多选)" required>
            <a-checkbox-group v-model:value="newRuleForm.channels">
              <a-checkbox value="push">系统内推送</a-checkbox>
              <a-checkbox value="email">邮件通知</a-checkbox>
              <a-checkbox value="desktop">桌面推送</a-checkbox>
            </a-checkbox-group>
          </a-form-item>
        </a-form>
      </div>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { LeftOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import { useNotificationStore } from '@/stores/modules/notification'
import { NotificationType, type NotificationRule } from '@/types/notification'
import { storeToRefs } from 'pinia'

const router = useRouter()
const store = useNotificationStore()

const { rules } = storeToRefs(store)

const loading = ref(false)
const saving = ref(false)

const ruleModalVisible = ref(false)
const savingRule = ref(false)

const newRuleForm = ref({
  name: '',
  trigger: {
    field: 'priority' as 'priority' | 'type' | 'projectName',
    operator: 'EQUALS' as 'EQUALS' | 'CONTAINS',
    value: ''
  },
  channels: [] as Array<'email' | 'push' | 'desktop'>,
  enabled: true
})

const preferences = ref({
  emailEnabled: true,
  pushEnabled: true,
  types: {
    [NotificationType.SYSTEM]: true,
    [NotificationType.TASK]: true,
    [NotificationType.DOCUMENT]: true,
    [NotificationType.CHANGE]: true,
    [NotificationType.TEST]: true,
    [NotificationType.COMMENT]: true,
    [NotificationType.MENTION]: true,
    [NotificationType.APPROVAL]: true
  } as Record<NotificationType, boolean>
})

const notificationTypes = [
  { value: NotificationType.SYSTEM, label: '系统通知', desc: '平台级通知、维护公告等' },
  { value: NotificationType.TASK, label: '任务通知', desc: '任务指派、状态变更、临期提醒等' },
  { value: NotificationType.DOCUMENT, label: '文档通知', desc: '文档创建、编辑更新、协作分享等' },
  { value: NotificationType.CHANGE, label: '变更通知', desc: '变更请求的创建、实施进度与状态更新' },
  { value: NotificationType.TEST, label: '测试通知', desc: '缺陷激活、测试用例指派及结果变更' },
  { value: NotificationType.COMMENT, label: '评论通知', desc: '所参与讨论中产生的新评论' },
  { value: NotificationType.MENTION, label: '提及通知', desc: '其他人在描述或评论中 @ 提及您' },
  { value: NotificationType.APPROVAL, label: '审批通知', desc: '待您处理的审批或您的申请被批复' }
]

onMounted(async () => {
  loading.value = true
  try {
    const [prefRes] = await Promise.all([
      store.fetchPreferences(),
      store.fetchRules()
    ])
    if (prefRes.success && prefRes.data) {
      preferences.value.emailEnabled = prefRes.data.emailEnabled ?? true
      preferences.value.pushEnabled = prefRes.data.pushEnabled ?? true
      
      const resTypes = prefRes.data.types || {}
      Object.values(NotificationType).forEach((t) => {
        preferences.value.types[t] = resTypes[t] ?? true
      })
    }
  } finally {
    loading.value = false
  }
})

const saveSettings = async () => {
  saving.value = true
  try {
    const res = await store.updatePreferences({
      emailEnabled: preferences.value.emailEnabled,
      pushEnabled: preferences.value.pushEnabled,
      types: preferences.value.types
    })
    
    if (res.success) {
      message.success('设置保存成功')
      goBack()
    } else {
      message.error(res.error || '保存失败')
    }
  } finally {
    saving.value = false
  }
}

const showAddRuleModal = () => {
  newRuleForm.value = {
    name: '',
    trigger: {
      field: 'priority',
      operator: 'EQUALS',
      value: ''
    },
    channels: ['push'],
    enabled: true
  }
  ruleModalVisible.value = true
}

const handleSaveRule = async () => {
  if (!newRuleForm.value.name) {
    message.warning('请输入规则名称')
    return
  }
  if (!newRuleForm.value.trigger.value) {
    message.warning('请输入匹配值')
    return
  }
  if (newRuleForm.value.channels.length === 0) {
    message.warning('请选择至少一个分发通道')
    return
  }
  savingRule.value = true
  try {
    const res = await store.createRule({
      name: newRuleForm.value.name,
      trigger: {
        field: newRuleForm.value.trigger.field,
        operator: newRuleForm.value.trigger.operator,
        value: newRuleForm.value.trigger.value
      },
      channels: newRuleForm.value.channels,
      enabled: newRuleForm.value.enabled
    })
    if (res.success) {
      message.success('创建规则成功')
      ruleModalVisible.value = false
    } else {
      message.error(res.error || '创建规则失败')
    }
  } finally {
    savingRule.value = false
  }
}

const toggleRuleEnabled = async (rule: NotificationRule) => {
  const res = await store.updateRule(rule.id, { enabled: !rule.enabled })
  if (res.success) {
    message.success(rule.enabled ? '规则已禁用' : '规则已启用')
  } else {
    message.error(res.error || '操作失败')
  }
}

const handleDeleteRule = async (id: string) => {
  const res = await store.deleteRule(id)
  if (res.success) {
    message.success('规则已删除')
  } else {
    message.error(res.error || '删除失败')
  }
}

const formatTriggerField = (field: string) => {
  const fieldMap: Record<string, string> = {
    priority: '优先级',
    type: '通知类型',
    projectName: '项目名称'
  }
  return fieldMap[field] || field
}

const formatTriggerOperator = (operator: string) => {
  const operatorMap: Record<string, string> = {
    EQUALS: '等于',
    CONTAINS: '包含'
  }
  return operatorMap[operator] || operator
}

const formatChannel = (channel: string) => {
  const channelMap: Record<string, string> = {
    push: '系统内推送',
    email: '邮件通知',
    desktop: '桌面推送'
  }
  return channelMap[channel] || channel
}

const goBack = () => {
  router.push('/notifications')
}
</script>

<style lang="scss" scoped>
.notification-settings-page {
  padding: var(--space-6);
  max-width: 800px;
  margin: 0 auto;
}

.settings-header {
  margin-bottom: var(--space-6);

  .back-btn {
    padding: 0;
    margin-bottom: var(--space-3);
    color: var(--text-tertiary);
    display: inline-flex;
    align-items: center;
    gap: 4px;

    &:hover {
      color: var(--accent-primary);
    }
  }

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

.settings-content {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
}

.settings-section {
  margin-bottom: var(--space-6);
  padding-bottom: var(--space-5);
  border-bottom: 1px solid var(--outline-variant);

  &:last-of-type {
    border-bottom: none;
    margin-bottom: var(--space-4);
  }

  .section-title {
    margin: 0 0 4px;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
  }

  .section-desc {
    margin: 0 0 var(--space-4);
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
}

.section-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-4);

  .add-rule-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border-color: var(--outline);
    color: var(--text-secondary);

    &:hover {
      border-color: var(--electric-blue);
      color: var(--electric-blue);
    }
  }
}

.channel-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-4) 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .channel-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .channel-name {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--text-secondary);
  }

  .channel-desc {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
}

.type-settings-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.type-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: var(--space-3);
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);

  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .type-info {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .type-label {
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
    color: var(--text-secondary);
  }

  .type-desc {
    font-size: var(--font-size-xs);
    color: var(--text-muted);
  }
}

/* Custom Rules Styling */
.rules-empty {
  text-align: center;
  padding: var(--space-6);
  color: var(--text-muted);
  font-size: var(--font-size-sm);
  background: var(--surface-container-low);
  border: 1px dashed var(--outline-variant);
  border-radius: var(--radius-md);
  margin-top: var(--space-2);
}

.rules-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-top: var(--space-2);
}

.rule-card {
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  transition: border-color 0.2s, box-shadow 0.2s;

  &:hover {
    border-color: var(--outline);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  }

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-3);
    padding-bottom: var(--space-2);
    border-bottom: 1px solid rgba(255, 255, 255, 0.03);

    .rule-name {
      font-size: var(--font-size-sm);
      font-weight: var(--font-weight-semibold);
      color: var(--text-secondary);
    }

    .rule-actions {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
}

.rule-condition,
.rule-actions-target {
  display: flex;
  align-items: center;
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  gap: 8px;

  .condition-label,
  .action-label {
    min-width: 80px;
  }

  .condition-value {
    color: var(--text-secondary);

    .highlight-val {
      color: var(--electric-blue);
      font-weight: var(--font-weight-medium);
      font-family: var(--font-mono);
      background: rgba(var(--electric-blue-rgb), 0.1);
      padding: 1px 6px;
      border-radius: 4px;
      border: 1px solid rgba(var(--electric-blue-rgb), 0.15);
    }
  }
}

.action-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.channel-badge {
  font-size: var(--font-size-xxs);
  background: var(--surface-container-high);
  color: var(--text-secondary);
  border: 1px solid var(--outline-variant);
  border-radius: 4px;
  padding: 2px 8px;
  font-weight: var(--font-weight-medium);
}

.rule-form {
  padding-top: var(--space-2);

  .trigger-condition-group {
    margin-bottom: var(--space-4);
    padding: var(--space-3);
    background: var(--surface-container-low);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-md);
    position: relative;

    .group-label {
      position: absolute;
      top: -10px;
      left: 12px;
      background: var(--surface-container);
      padding: 0 var(--space-2);
      font-size: var(--font-size-xxs);
      color: var(--text-muted);
      font-weight: var(--font-weight-medium);
    }

    :deep(.ant-form-item) {
      margin-bottom: 0;
    }
  }
}

.settings-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-5);
}
</style>

