<template>
  <div class="admin-page">
    <h1 class="admin-page__title">组织与成员</h1>
    <p class="admin-page__desc">成员管理、角色调整、状态控制。</p>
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
