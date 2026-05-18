<template>
  <div class="profile-page">
    <div class="profile-header">
      <div class="profile-cover" />
      <div class="profile-info">
        <a-avatar :src="userInfo?.avatar" :size="80" class="profile-avatar" />
        <div class="profile-meta">
          <h1>{{ userInfo?.realName || userInfo?.username }}</h1>
          <p class="profile-role">{{ userInfo?.position }} · {{ userInfo?.department }}</p>
          <p class="profile-bio">{{ userInfo?.bio || '暂无个人简介' }}</p>
        </div>
      </div>
    </div>

    <a-row :gutter="[24, 24]" class="profile-content">
      <a-col :xs="24" :lg="16">
        <BaseCard padding="lg">
          <h3>基本信息</h3>
          <a-descriptions :column="2" class="profile-details">
            <a-descriptions-item label="用户名">{{ userInfo?.username }}</a-descriptions-item>
            <a-descriptions-item label="邮箱">{{ userInfo?.email }}</a-descriptions-item>
            <a-descriptions-item label="手机">{{ userInfo?.phone || '-' }}</a-descriptions-item>
            <a-descriptions-item label="部门">{{ userInfo?.department || '-' }}</a-descriptions-item>
            <a-descriptions-item label="职位">{{ userInfo?.position || '-' }}</a-descriptions-item>
            <a-descriptions-item label="注册时间">{{ formatDate(userInfo?.createTime) }}</a-descriptions-item>
          </a-descriptions>
        </BaseCard>
      </a-col>

      <a-col :xs="24" :lg="8">
        <BaseCard padding="lg">
          <h3>快捷操作</h3>
          <div class="quick-actions">
            <a-button type="primary" block class="action-btn" @click="$router.push('/settings')">
              <SettingOutlined /> 系统设置
            </a-button>
            <a-button block class="action-btn" @click="$router.push('/user/change-password')">
              <LockOutlined /> 修改密码
            </a-button>
          </div>
        </BaseCard>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useUserStore } from '@/stores/modules/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import { SettingOutlined, LockOutlined } from '@ant-design/icons-vue'

const userStore = useUserStore()
const userInfo = computed(() => userStore.userInfo)

function formatDate(date?: string) {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.profile-page {
  max-width: 1200px;
  margin: 0 auto;
}

.profile-header {
  position: relative;
  margin-bottom: var(--space-6);
}

.profile-cover {
  height: 160px;
  background: linear-gradient(135deg, var(--accent-primary-dim), var(--accent-secondary-dim));
  border-radius: var(--radius-lg);
  border: 1px solid var(--outline-variant);
}

.profile-info {
  display: flex;
  align-items: flex-end;
  gap: var(--space-5);
  margin-top: -40px;
  padding: 0 var(--space-6);
}

.profile-avatar {
  border: 4px solid var(--surface-container-lowest);
  flex-shrink: 0;
}

.profile-meta h1 {
  font-size: var(--font-size-2xl);
  margin-bottom: var(--space-1);
}

.profile-role {
  color: var(--accent-primary);
  font-size: var(--font-size-sm);
  margin-bottom: var(--space-1);
}

.profile-bio {
  color: var(--text-muted);
  font-size: var(--font-size-sm);
}

.profile-content h3 {
  font-size: var(--font-size-lg);
  margin-bottom: var(--space-4);
  color: var(--text-primary);
}

.profile-details :deep(.ant-descriptions-item-label) {
  color: var(--text-tertiary);
  font-size: var(--font-size-sm);
}

.profile-details :deep(.ant-descriptions-item-content) {
  color: var(--text-secondary);
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.action-btn {
  background: var(--surface-container);
  border-color: var(--outline-variant);
  color: var(--text-secondary);
}

.action-btn:hover {
  border-color: var(--outline-variant);
  color: var(--text-primary);
}
</style>
