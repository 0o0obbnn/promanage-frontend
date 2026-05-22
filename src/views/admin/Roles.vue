<template>
  <div class="admin-page">
    <div class="admin-page__header">
      <div>
        <h1 class="admin-page__title">角色与权限矩阵</h1>
        <p class="admin-page__desc">选择角色后配置权限项，并保存生效。</p>
      </div>
      <div class="admin-page__actions">
        <a-button :loading="loading" @click="reloadRoles">
          <ReloadOutlined />
          刷新
        </a-button>
        <a-button type="primary" :loading="saving" :disabled="!selectedRoleId" @click="savePermissions">
          <SaveOutlined />
          保存权限
        </a-button>
      </div>
    </div>

    <a-row :gutter="[16, 16]">
      <a-col :xs="24" :lg="8">
        <div class="panel">
          <h3 class="panel__title">角色列表</h3>
          <a-spin :spinning="loading">
            <a-empty v-if="roleList.length === 0" description="暂无角色数据" />
            <a-list v-else class="role-list" bordered>
              <a-list-item
                v-for="role in roleList"
                :key="role.id"
                class="role-item"
                :class="{ 'role-item--active': selectedRoleId === role.id }"
                @click="handleRoleChange(role.id)"
              >
                <div class="role-item__content">
                  <span class="role-item__name">{{ role.roleName }}</span>
                  <span class="role-item__code">{{ role.roleCode }}</span>
                </div>
              </a-list-item>
            </a-list>
          </a-spin>
        </div>
      </a-col>

      <a-col :xs="24" :lg="16">
        <div class="panel">
          <h3 class="panel__title">权限树</h3>
          <a-spin :spinning="loading">
            <a-empty v-if="permissionTree.length === 0" description="请先选择角色或暂无权限数据" />
            <a-tree
              v-else
              checkable
              default-expand-all
              :tree-data="permissionTree"
              :checked-keys="checkedPermissionCodes"
              @check="handlePermissionCheck"
            />
          </a-spin>
        </div>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { message } from 'ant-design-vue'
import { ReloadOutlined, SaveOutlined } from '@ant-design/icons-vue'
import { useSystemStore } from '@/stores/modules/system'
import type { RolePermissionNode } from '@/api/modules/system'

interface PermissionTreeNode {
  key: string
  title: string
  children?: PermissionTreeNode[]
}

function isStringOrNumber(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number'
}

function normalizeCheckedKeys(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter(isStringOrNumber)
      .map((item) => String(item))
  }

  if (typeof value === 'object' && value !== null && 'checked' in value) {
    const candidate = value.checked
    if (Array.isArray(candidate)) {
      return candidate
        .filter(isStringOrNumber)
        .map((item) => String(item))
    }
  }

  return []
}

function mapTree(nodes: RolePermissionNode[]): PermissionTreeNode[] {
  return nodes.map((node) => {
    const mapped: PermissionTreeNode = {
      key: node.code,
      title: `${node.name} (${node.code})`
    }
    if (node.children && node.children.length > 0) {
      mapped.children = mapTree(node.children)
    }
    return mapped
  })
}

function collectCheckedCodes(nodes: RolePermissionNode[]): string[] {
  const result: string[] = []
  nodes.forEach((node) => {
    if (node.checked) {
      result.push(node.code)
    }
    if (node.children && node.children.length > 0) {
      result.push(...collectCheckedCodes(node.children))
    }
  })
  return result
}

const systemStore = useSystemStore()
const selectedRoleId = ref<number | null>(null)
const saving = ref(false)

const loading = computed(() => systemStore.loading)
const roleList = computed(() => systemStore.roleList)
const permissionTree = ref<PermissionTreeNode[]>([])
const checkedPermissionCodes = ref<string[]>([])

async function loadRolePermissions(roleId: number): Promise<void> {
  const result = await systemStore.fetchRolePermissions(roleId)
  if (!result.success) {
    message.error(result.error)
    permissionTree.value = []
    checkedPermissionCodes.value = []
    return
  }

  permissionTree.value = mapTree(result.data)
  checkedPermissionCodes.value = collectCheckedCodes(result.data)
}

async function reloadRoles(): Promise<void> {
  const roleResult = await systemStore.fetchRoleList()
  if (!roleResult.success) {
    message.error(roleResult.error)
    return
  }

  if (roleResult.data.length === 0) {
    selectedRoleId.value = null
    permissionTree.value = []
    checkedPermissionCodes.value = []
    return
  }

  const matched = roleResult.data.find((role) => role.id === selectedRoleId.value)
  const nextRole = matched ?? roleResult.data[0]
  selectedRoleId.value = nextRole ? nextRole.id : null
  if (nextRole) {
    await loadRolePermissions(nextRole.id)
  }
}

async function handleRoleChange(roleId: number): Promise<void> {
  if (selectedRoleId.value === roleId) {
    return
  }
  selectedRoleId.value = roleId
  await loadRolePermissions(roleId)
}

function handlePermissionCheck(value: unknown): void {
  checkedPermissionCodes.value = normalizeCheckedKeys(value)
}

async function savePermissions(): Promise<void> {
  if (!selectedRoleId.value) {
    message.warning('请先选择角色')
    return
  }

  saving.value = true
  try {
    const result = await systemStore.saveRolePermissions(selectedRoleId.value, checkedPermissionCodes.value)
    if (result.success) {
      message.success('角色权限保存成功')
    } else {
      message.error(result.error)
    }
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await reloadRoles()
})
</script>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.admin-page__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.admin-page__actions {
  display: flex;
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

.panel {
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  background: var(--surface);
  padding: 16px;
  min-height: 420px;
}

.panel__title {
  margin: 0 0 12px;
  color: var(--text-primary);
  font-size: var(--font-size-base);
}

.role-list {
  background: var(--surface-container-low);
}

.role-item {
  cursor: pointer;
  transition: background var(--duration-fast) var(--ease-out);
}

.role-item:hover {
  background: var(--surface-container);
}

.role-item--active {
  background: color-mix(in srgb, var(--accent-primary) 12%, var(--surface));
}

.role-item__content {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.role-item__name {
  color: var(--text-primary);
  font-size: var(--font-size-sm);
}

.role-item__code {
  color: var(--text-tertiary);
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
}
</style>
