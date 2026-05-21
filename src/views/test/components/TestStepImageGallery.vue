<template>
  <div class="test-step-gallery">
    <div v-if="screenshots.length === 0" class="gallery-empty">
      <CameraOutlined class="empty-icon" />
      <span>暂无截图</span>
    </div>
    <div v-else class="gallery-grid">
      <div
        v-for="(screenshot, index) in screenshots"
        :key="screenshot.id"
        class="gallery-item"
        :title="`点击查看截图 ${index + 1}`"
        @click="openPreview(index)"
      >
        <img
          :src="screenshot.thumbnailUrl || screenshot.url"
          :alt="`截图 ${index + 1}`"
          class="gallery-image"
        />
        <!-- Hover Overlay -->
        <div class="gallery-item-overlay">
          <div class="overlay-content">
            <EyeOutlined class="overlay-icon" />
            <span class="overlay-text">查看大图</span>
          </div>
        </div>
        <!-- Index Badge -->
        <div class="gallery-item-badge">{{ index + 1 }}</div>
        <!-- Delete Button -->
        <a-button
          v-if="editable"
          type="text"
          danger
          size="small"
          class="gallery-delete-btn"
          title="删除截图"
          @click.stop="handleDelete(screenshot.id)"
        >
          <template #icon><DeleteOutlined /></template>
        </a-button>
      </div>
    </div>

    <!-- Image Preview Modal -->
    <a-image
      :visible="previewVisible"
      :src="currentPreviewUrl"
      :preview="{
        visible: previewVisible,
        onVisibleChange: handlePreviewChange
      }"
      :footer="renderFooter()"
      @click="handleImageClick"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { EyeOutlined, DeleteOutlined, CameraOutlined } from '@ant-design/icons-vue'
import type { TestStepScreenshot } from '@/types/test'

interface Props {
  screenshots?: TestStepScreenshot[]
  editable?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  screenshots: () => [],
  editable: false
})

const emit = defineEmits<{
  delete: [screenshotId: number]
}>()

const previewVisible = ref(false)
const previewIndex = ref(0)

const currentPreviewUrl = computed(() => {
  const screenshot = props.screenshots[previewIndex.value]
  return screenshot?.url || ''
})

const totalCount = computed(() => props.screenshots.length)

function openPreview(index: number) {
  previewIndex.value = index
  previewVisible.value = true
}

function handlePreviewChange(visible: boolean) {
  previewVisible.value = visible
}

function handleImageClick(e: Event) {
  e.stopPropagation()
}

function handleDelete(screenshotId: number) {
  emit('delete', screenshotId)
}

function handlePreviewPrev() {
  if (previewIndex.value > 0) {
    previewIndex.value--
  }
}

function handlePreviewNext() {
  if (previewIndex.value < totalCount.value - 1) {
    previewIndex.value++
  }
}

function renderFooter() {
  return h('div', { class: 'preview-footer' }, [
    h('span', { class: 'preview-counter' }, `${previewIndex.value + 1} / ${totalCount.value}`),
    h('div', { class: 'preview-actions' }, [
      h(
        'button',
        {
          class: 'preview-btn',
          disabled: previewIndex.value === 0,
          onClick: handlePreviewPrev
        },
        '‹'
      ),
      h(
        'button',
        {
          class: 'preview-btn',
          disabled: previewIndex.value === totalCount.value - 1,
          onClick: handlePreviewNext
        },
        '›'
      )
    ])
  ])
}
</script>

<style scoped lang="scss">
.test-step-gallery {
  width: 100%;
}

.gallery-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  color: var(--text-tertiary, #94a3b8);
  background: var(--surface-container-low, #171c20);
  border-radius: 6px;
  gap: 8px;
  border: 1px dashed var(--outline-variant, #3e4850);

  .empty-icon {
    font-size: 28px;
    opacity: 0.6;
  }
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;

  @media (min-width: 640px) {
    grid-template-columns: repeat(4, 1fr);
  }
}

.gallery-item {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid var(--outline-variant, #3e4850);
  background: var(--surface-container-low, #171c20);
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--accent-secondary, #06b6d4);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  }
}

.gallery-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.gallery-item:hover .gallery-image {
  transform: scale(1.08);
}

.gallery-item-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(
    135deg,
    rgba(6, 182, 212, 0.6) 0%,
    rgba(34, 197, 94, 0.4) 100%
  );
  opacity: 0;
  transition: opacity 0.25s ease;

  .overlay-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    color: white;
  }

  .overlay-icon {
    font-size: 24px;
  }

  .overlay-text {
    font-size: 12px;
    font-weight: 500;
  }
}

.gallery-item:hover .gallery-item-overlay {
  opacity: 1;
}

.gallery-item-badge {
  position: absolute;
  bottom: 6px;
  left: 6px;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7);
  color: white;
  font-size: 11px;
  font-weight: 600;
  border-radius: 10px;
  opacity: 0;
  transform: translateY(4px);
  transition: all 0.2s ease;
}

.gallery-item:hover .gallery-item-badge {
  opacity: 1;
  transform: translateY(0);
}

.gallery-delete-btn {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.7) !important;
  border-radius: 6px;
  opacity: 0;
  transform: scale(0.8);
  transition: all 0.2s ease;
  color: white !important;

  &:hover {
    background: var(--accent-error, #ec4899) !important;
    transform: scale(1);
  }
}

.gallery-item:hover .gallery-delete-btn {
  opacity: 1;
  transform: scale(1);
}

// Preview footer styles (rendered via JS)
:deep(.preview-footer) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.8);
  border-radius: 0 0 8px 8px;

  .preview-counter {
    color: rgba(255, 255, 255, 0.9);
    font-size: 14px;
    font-weight: 500;
  }

  .preview-actions {
    display: flex;
    gap: 8px;
  }

  .preview-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.1);
    border: none;
    border-radius: 6px;
    color: white;
    font-size: 18px;
    cursor: pointer;
    transition: all 0.2s;

    &:hover:not(:disabled) {
      background: rgba(255, 255, 255, 0.2);
    }

    &:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
  }
}
</style>