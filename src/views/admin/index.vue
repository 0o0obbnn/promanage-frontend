<template>
  <div class="admin-page">
    <h1 class="admin-page__title">系统管理台</h1>
    <p class="admin-page__desc">系统治理入口：组织、角色权限、策略与审计。</p>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.admin-page__title {
  margin: 0;
  font-size: var(--font-size-3xl);
  color: var(--text-primary);
}

.admin-page__desc {
  margin: 0;
  color: var(--text-secondary);
}
</style>
