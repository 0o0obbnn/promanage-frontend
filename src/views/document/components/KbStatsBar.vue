<template>
  <BentoCell :col-span="12" class="kb-stats">
    <div class="kb-stats__header">
      <div class="kb-stats__title-group">
        <div class="kb-stats__pulse">
          <span class="kb-stats__dot"></span>
          <MonoLabel primary>Knowledge_Base · {{ totalDocs }} DOCS</MonoLabel>
        </div>
        <h1 class="kb-stats__title">文档库</h1>
      </div>
      <div class="kb-stats__actions">
        <div class="kb-stats__search">
          <SearchOutlined class="kb-stats__search-icon" />
          <input
            v-model="searchInput"
            type="text"
            placeholder="搜索文档、作者、标签... ⌘K"
            @keyup.enter="handleSearch"
          />
        </div>
        <button class="kb-stats__create-btn" @click="$emit('create')">
          <PlusOutlined />
          <span>新建文档</span>
        </button>
      </div>
    </div>
    <div class="kb-stats__grid">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="kb-stats__item"
      >
        <MetricValue :size="'md'" :class="stat.colorClass">
          {{ stat.value }}
        </MetricValue>
        <MonoLabel muted>{{ stat.label }}</MonoLabel>
      </div>
    </div>
  </BentoCell>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { SearchOutlined, PlusOutlined } from '@ant-design/icons-vue'
import BentoCell from '@/components/bento/BentoCell.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import MetricValue from '@/components/bento/MetricValue.vue'

const props = defineProps<{
  totalDocs: number
  newThisWeek: number
  collaborating: number
  favorites: number
  searchKeyword: string
}>()

const emit = defineEmits<{
  (e: 'create'): void
  (e: 'search', keyword: string): void
}>()

const searchInput = ref(props.searchKeyword)

watch(() => props.searchKeyword, (val) => {
  searchInput.value = val
})

const handleSearch = () => {
  emit('search', searchInput.value)
}

const stats = [
  { value: props.totalDocs, label: 'TOTAL_RECORDS', colorClass: '' },
  { value: `+${props.newThisWeek}`, label: 'NEW_THIS_WEEK', colorClass: 'metric-value--success' },
  { value: props.collaborating, label: 'COLLABORATING', colorClass: 'metric-value--primary' },
  { value: props.favorites, label: 'FAVORITES', colorClass: 'metric-value--warning' }
]
</script>

<style scoped lang="scss">
.kb-stats {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;

  &__header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 16px;
  }

  &__title-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  &__pulse {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #a78bfa;
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
  }

  &__title {
    font-family: var(--font-headline);
    font-size: 32px;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.015em;
    color: var(--text-primary);
    margin: 0;
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  &__search {
    position: relative;
    width: 320px;

    input {
      width: 100%;
      background: var(--surface-container-high);
      border: 1px solid var(--outline-variant);
      border-radius: var(--radius-lg);
      padding: 10px 12px 10px 40px;
      font-size: 14px;
      color: var(--text-primary);
      outline: none;
      transition: all 0.2s ease;

      &::placeholder {
        color: var(--text-muted);
      }

      &:focus {
        border-color: #a78bfa;
        box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.15);
      }
    }
  }

  &__search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-muted);
    font-size: 16px;
  }

  &__create-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 20px;
    background: #a78bfa;
    color: #2c1600;
    border: none;
    border-radius: var(--radius-lg);
    font-family: var(--font-headline);
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s ease;
    box-shadow: 0 0 15px rgba(167, 139, 250, 0.3);

    &:hover {
      opacity: 0.9;
    }

    &:active {
      transform: scale(0.97);
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
  }

  &__item {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-right: 16px;
    border-right: 1px solid rgba(62, 72, 80, 0.3);

    &:last-child {
      border-right: none;
      padding-right: 0;
    }
  }
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
