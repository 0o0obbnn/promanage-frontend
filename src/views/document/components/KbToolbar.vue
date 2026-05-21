<template>
  <div class="kb-toolbar">
    <div class="kb-toolbar__left">
      <div class="kb-toolbar__view-toggle">
        <button
          :class="['kb-toolbar__view-btn', { active: viewMode === 'grid' }]"
          @click="$emit('view-change', 'grid')"
        >
          <AppstoreOutlined />
          <span>卡片</span>
        </button>
        <button
          :class="['kb-toolbar__view-btn', { active: viewMode === 'list' }]"
          @click="$emit('view-change', 'list')"
        >
          <UnorderedListOutlined />
          <span>列表</span>
        </button>
      </div>
      <div class="kb-toolbar__divider" />
      <div class="kb-toolbar__filters">
        <span
          v-for="filter in filterTags"
          :key="filter.key"
          class="kb-toolbar__filter-tag"
          @click="$emit('filter-click', filter.key)"
        >
          {{ filter.label }}
        </span>
      </div>
    </div>
    <div class="kb-toolbar__right">
      <MonoLabel muted>{{ total }} 个结果</MonoLabel>
      <div class="kb-toolbar__sort" @click="toggleSort">
        <span>{{ sortLabel }}</span>
        <CaretDownOutlined />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { AppstoreOutlined, UnorderedListOutlined, CaretDownOutlined } from '@ant-design/icons-vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'

const props = defineProps<{
  viewMode: 'grid' | 'list'
  total: number
  sort: string
}>()

const emit = defineEmits<{
  (e: 'view-change', mode: 'grid' | 'list'): void
  (e: 'filter-click', key: string): void
  (e: 'sort-change', sort: string): void
}>()

const filterTags = [
  { key: 'type', label: '类型' },
  { key: 'author', label: '作者' },
  { key: 'project', label: '项目' },
  { key: 'tag', label: '标签' }
]

const sortOptions = ['最近编辑', '最近创建', '最多浏览', '最多评论']
const currentSortIndex = computed(() => sortOptions.indexOf(props.sort) ?? 0)
const sortLabel = computed(() => sortOptions[currentSortIndex.value])

const toggleSort = () => {
  const nextIndex = (currentSortIndex.value + 1) % sortOptions.length
  emit('sort-change', sortOptions[nextIndex]!)
}
</script>

<style scoped lang="scss">
.kb-toolbar {
  grid-column: span 9;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 4px;

  &__left {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__view-toggle {
    display: flex;
    background: var(--surface-container-high);
    padding: 4px;
    border-radius: var(--radius-lg);
  }

  &__view-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: var(--radius-md);
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.12em;
    color: var(--text-muted);
    background: transparent;
    border: none;
    cursor: pointer;
    transition: all 0.2s ease;

    &.active {
      background: #a78bfa;
      color: #2c1600;
    }

    &:not(.active):hover {
      color: var(--text-primary);
    }
  }

  &__divider {
    width: 1px;
    height: 24px;
    background: rgba(62, 72, 80, 0.3);
  }

  &__filters {
    display: flex;
    gap: 8px;
  }

  &__filter-tag {
    padding: 6px 14px;
    border-radius: 9999px;
    border: 1px solid var(--outline-variant);
    font-size: 12px;
    color: var(--text-muted);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: #a78bfa;
      color: #a78bfa;
    }
  }

  &__right {
    display: flex;
    align-items: center;
    gap: 16px;
  }

  &__sort {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: var(--text-tertiary);
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: var(--text-primary);
    }
  }
}
</style>
