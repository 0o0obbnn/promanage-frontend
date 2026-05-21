<template>
  <div
    :class="[
      'kb-doc-card',
      { 'kb-doc-card--glow': glow }
    ]"
    :style="{ borderTopColor: accentColor }"
    @click="$emit('click', doc.id)"
  >
    <div class="kb-doc-card__top">
      <div class="kb-doc-card__icon" :style="{ color: accentColor }">
        <component :is="iconComponent" />
      </div>
      <div class="kb-doc-card__meta">
        <h3 class="kb-doc-card__title">{{ doc.name }}</h3>
        <MonoLabel size="xs" muted class="kb-doc-card__author">
          {{ doc.author?.name }} · {{ formatTime(doc.updatedAt) }}
        </MonoLabel>
      </div>
    </div>
    <div class="kb-doc-card__tags">
      <span
        v-for="tag in doc.tags?.slice(0, 2)"
        :key="tag"
        class="kb-doc-card__tag"
      >
        {{ tag }}
      </span>
    </div>
    <div class="kb-doc-card__bottom">
      <MonoLabel size="xs" muted>ID: {{ docId }}</MonoLabel>
      <div class="kb-doc-card__actions">
        <StarFilled
          :class="['kb-doc-card__action-btn', { active: isFavorited }]"
          @click.stop="$emit('toggle-fav', doc.id)"
        />
        <CommentOutlined
          class="kb-doc-card__action-btn"
          @click.stop="$emit('comment', doc.id)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  FileTextOutlined,
  FilePdfOutlined,
  FileWordOutlined,
  FileExcelOutlined,
  FilePptOutlined,
  FileImageOutlined,
  FileZipOutlined,
  FileOutlined,
  StarFilled,
  CommentOutlined
} from '@ant-design/icons-vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import type { Document, FileType } from '@/types/document'

const props = defineProps<{
  doc: Document
  glow?: boolean
  isFavorited?: boolean
}>()

const emit = defineEmits<{
  (e: 'click', id: number): void
  (e: 'toggle-fav', id: number): void
  (e: 'comment', id: number): void
}>()

const iconMap: Record<FileType, any> = {
  PDF: FilePdfOutlined,
  WORD: FileWordOutlined,
  EXCEL: FileExcelOutlined,
  PPT: FilePptOutlined,
  IMAGE: FileImageOutlined,
  VIDEO: FileOutlined,
  AUDIO: FileOutlined,
  ZIP: FileZipOutlined,
  OTHER: FileTextOutlined
}

const iconComponent = computed(() => iconMap[props.doc.fileType] || FileTextOutlined)

const docId = computed(() => `DOC-${String(props.doc.id).padStart(4, '0')}`)

const typeColorMap: Record<string, string> = {
  PDF: '#a78bfa',
  WORD: '#89ceff',
  EXCEL: '#5de6ff',
  PPT: '#ffb86e',
  IMAGE: '#a78bfa',
  VIDEO: '#89ceff',
  AUDIO: '#5de6ff',
  ZIP: '#ffb86e',
  OTHER: '#a78bfa'
}

const accentColor = computed(() => typeColorMap[props.doc.fileType] || '#a78bfa')

const formatTime = (date: string): string => {
  const now = new Date()
  const d = new Date(date)
  const diff = now.getTime() - d.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  if (hours < 1) return '刚刚'
  if (hours < 24) return `${hours} 小时前`
  if (days < 7) return `${days} 天前`
  if (days < 30) return `${Math.floor(days / 7)} 周前`
  return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}
</script>

<style scoped lang="scss">
.kb-doc-card {
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-top-width: 3px;
  border-radius: var(--radius-lg);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.19, 1, 0.22, 1);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.04);

  &:hover {
    background: var(--surface-variant);

    .kb-doc-card__title {
      color: var(--primary);
    }
  }

  &--glow {
    background: var(--surface-variant);
    box-shadow:
      0 0 20px rgba(167, 139, 250, 0.15),
      inset 0 1px 1px rgba(255, 255, 255, 0.04);
    transform: translateY(-2px);
  }

  &__top {
    display: flex;
    align-items: flex-start;
    gap: 16px;
  }

  &__icon {
    width: 48px;
    height: 48px;
    min-width: 48px;
    border-radius: var(--radius-lg);
    background: var(--surface-container-lowest);
    border: 1px solid var(--outline-variant);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
  }

  &__meta {
    flex: 1;
    min-width: 0;
  }

  &__title {
    font-family: var(--font-headline);
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    color: var(--text-primary);
    margin: 0 0 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.2s ease;
  }

  &__author {
    display: block;
  }

  &__tags {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }

  &__tag {
    padding: 2px 8px;
    border-radius: var(--radius-sm);
    font-size: 11px;
    color: var(--text-muted);
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
  }

  &__bottom {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 8px;
    border-top: 1px solid rgba(62, 72, 80, 0.3);
    margin-top: auto;
  }

  &__actions {
    display: flex;
    gap: 10px;
  }

  &__action-btn {
    font-size: 18px;
    color: var(--text-muted);
    cursor: pointer;
    transition: color 0.2s ease;

    &:hover {
      color: #a78bfa;
    }

    &.active {
      color: #a78bfa;
    }
  }
}
</style>
