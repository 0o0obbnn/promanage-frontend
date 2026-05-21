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
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { LeftOutlined } from '@ant-design/icons-vue'
import { useNotificationStore } from '@/stores/modules/notification'
import { NotificationType } from '@/types/notification'

const router = useRouter()
const store = useNotificationStore()

const loading = ref(false)
const saving = ref(false)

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
    const res = await store.fetchPreferences()
    if (res.success && res.data) {
      preferences.value.emailEnabled = res.data.emailEnabled ?? true
      preferences.value.pushEnabled = res.data.pushEnabled ?? true
      
      const resTypes = res.data.types || {}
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

.settings-actions {
  display: flex;
  gap: var(--space-3);
  margin-top: var(--space-5);
}
</style>

