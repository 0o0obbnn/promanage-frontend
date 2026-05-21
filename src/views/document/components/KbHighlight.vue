<template>
  <BentoCell :col-span="12" :row-span="2" class="kb-highlight">
    <div class="kb-highlight__header">
      <MonoLabel primary>This_Week_Highlight</MonoLabel>
      <h2 class="kb-highlight__title">本周热门</h2>
      <p class="kb-highlight__subtitle">最多协作与浏览的 3 篇文档</p>
    </div>
    <div class="kb-highlight__cards">
      <div
        v-for="doc in highlightDocs"
        :key="doc.id"
        class="kb-highlight__card"
        :style="{ borderTopColor: doc.accentColor }"
        @click="$emit('doc-click', doc.id)"
      >
        <div class="kb-highlight__card-top">
          <span
            class="kb-highlight__card-type"
            :style="{ background: doc.typeBg, color: doc.typeColor }"
          >
            {{ doc.type }}
          </span>
          <StarFilled
            :class="['kb-highlight__card-fav', { active: doc.isFavorited }]"
            @click.stop="$emit('toggle-fav', doc.id)"
          />
        </div>
        <h3 class="kb-highlight__card-title">{{ doc.title }}</h3>
        <p class="kb-highlight__card-desc">{{ doc.description }}</p>
        <div class="kb-highlight__card-footer">
          <div class="kb-highlight__card-author">
            <div class="kb-highlight__card-avatar">
              <img v-if="doc.authorAvatar" :src="doc.authorAvatar" :alt="doc.authorName" />
              <span v-else>{{ doc.authorName?.charAt(0) }}</span>
            </div>
            <span class="kb-highlight__card-author-name">{{ doc.authorName }}</span>
          </div>
          <div class="kb-highlight__card-stats">
            <span class="kb-highlight__card-stat">
              <EyeOutlined />
              {{ doc.viewCount }}
            </span>
            <span class="kb-highlight__card-stat">
              <CommentOutlined />
              {{ doc.commentCount }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </BentoCell>
</template>

<script setup lang="ts">
import { StarFilled, EyeOutlined, CommentOutlined } from '@ant-design/icons-vue'
import BentoCell from '@/components/bento/BentoCell.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'

interface HighlightDoc {
  id: number
  title: string
  description: string
  type: string
  typeBg: string
  typeColor: string
  accentColor: string
  authorName: string
  authorAvatar?: string
  viewCount: number
  commentCount: number
  isFavorited: boolean
}

const props = defineProps<{
  highlightDocs: HighlightDoc[]
}>()

const emit = defineEmits<{
  (e: 'doc-click', id: number): void
  (e: 'toggle-fav', id: number): void
}>()
</script>

<style scoped lang="scss">
.kb-highlight {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;

  &__header {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__title {
    font-family: var(--font-headline);
    font-size: 22px;
    font-weight: 500;
    line-height: 1.25;
    color: var(--text-primary);
    margin: 4px 0 0;
  }

  &__subtitle {
    font-size: 12px;
    color: var(--text-muted);
    margin: 0;
  }

  &__cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
  }

  &__card {
    background: var(--surface-container-high);
    border: 1px solid var(--outline-variant);
    border-top-width: 4px;
    border-radius: var(--radius-lg);
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.19, 1, 0.22, 1);

    &:hover {
      box-shadow: 0 0 20px rgba(167, 139, 250, 0.15);
      transform: translateY(-2px);
      background: var(--surface-variant);
    }
  }

  &__card-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
  }

  &__card-type {
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.12em;
    padding: 4px 8px;
    border-radius: var(--radius-sm);
  }

  &__card-fav {
    font-size: 18px;
    color: var(--text-muted);
    cursor: pointer;
    transition: color 0.2s ease;

    &.active {
      color: #a78bfa;
    }

    &:hover {
      color: #a78bfa;
    }
  }

  &__card-title {
    font-family: var(--font-headline);
    font-size: 16px;
    font-weight: 600;
    line-height: 1.35;
    color: var(--text-primary);
    margin: 0;
  }

  &__card-desc {
    font-size: 12px;
    line-height: 1.45;
    color: var(--text-muted);
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    flex: 1;
  }

  &__card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
    padding-top: 12px;
    border-top: 1px solid rgba(62, 72, 80, 0.3);
  }

  &__card-author {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  &__card-avatar {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    overflow: hidden;
    border: 1px solid var(--outline-variant);
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--surface-variant);
    font-size: 10px;
    color: var(--text-secondary);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__card-author-name {
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
  }

  &__card-stats {
    display: flex;
    gap: 12px;
  }

  &__card-stat {
    display: flex;
    align-items: center;
    gap: 4px;
    font-family: var(--font-mono-data);
    font-size: 11px;
    letter-spacing: 0.04em;
    color: var(--text-muted);

    :deep(.anticon) {
      font-size: 14px;
    }
  }
}
</style>
