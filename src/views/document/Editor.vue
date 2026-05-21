<template>
  <div class="document-editor-page">
    <a-spin :spinning="loading" wrapper-class-name="document-editor-page__spin">
      <!-- 顶部工具栏 -->
      <header class="editor-topbar">
        <div class="editor-topbar__left">
          <button class="icon-btn" type="button" aria-label="返回" @click="goBack">
            <ArrowLeftOutlined />
          </button>

          <nav class="breadcrumb" aria-label="breadcrumb">
            <a class="breadcrumb__item" @click="goBack">文档库</a>
            <span class="breadcrumb__sep">/</span>
            <span class="breadcrumb__item breadcrumb__item--muted">产品需求</span>
            <span class="breadcrumb__sep">/</span>
          </nav>

          <input
            v-model="documentTitle"
            class="title-input"
            placeholder="未命名文档"
            @blur="handleTitleBlur"
          />

          <span class="autosave-pill">
            <EditOutlined class="autosave-pill__icon" />
            {{ autoSaveDisplay }}
          </span>
        </div>

        <div class="editor-topbar__right">
          <a-radio-group
            v-model:value="editorMode"
            button-style="solid"
            size="small"
            class="mode-switch"
            @change="handleEditorModeChange"
          >
            <a-radio-button value="richtext">
              <FileTextOutlined /> 富文本
            </a-radio-button>
            <a-radio-button value="markdown">
              <FileMarkdownOutlined /> Markdown
            </a-radio-button>
          </a-radio-group>

          <div class="collaborators" aria-label="协作者">
            <span
              v-for="(c, idx) in collaborators"
              :key="c.id"
              class="collaborators__chip"
              :style="{ background: c.color, zIndex: collaborators.length - idx }"
              :title="c.name"
            >{{ c.initials }}</span>
            <span v-if="extraCollaborators > 0" class="collaborators__more">+{{ extraCollaborators }}</span>
          </div>

          <button class="ghost-btn" type="button" @click="handleShare">
            <ShareAltOutlined /> 分享
          </button>
          <button class="ghost-btn" type="button" :disabled="saving" @click="handleSave">
            <SaveOutlined /> {{ saving ? '保存中' : '保存' }}
          </button>
          <button class="primary-btn" type="button" @click="handlePublish">
            <SendOutlined /> 发布
          </button>
        </div>
      </header>

      <!-- 主区：中间 Canvas + 右侧 Inspector -->
      <div class="editor-main">
        <section class="editor-canvas">
          <component
            :is="Editor"
            v-if="editorMode === 'richtext' && Editor"
            v-model="content"
            :init="tinymceConfig"
            @input="handleContentChange"
          />

          <component
            :is="MdEditor"
            v-else-if="editorMode === 'markdown' && MdEditor"
            v-model="content"
            :toolbars="markdownToolbars"
            @on-save="handleSave"
            @on-upload-img="handleImageUpload"
            @on-change="handleContentChange"
          />

          <div v-else class="editor-loading">
            <a-spin size="large" tip="编辑器加载中..." />
          </div>
        </section>

        <DocumentInspector
          class="editor-inspector"
          :content="content"
          :content-type="editorMode"
          @hermes-action="handleHermesAction"
          @insert-template="handleInsertTemplate"
        />
      </div>
    </a-spin>

    <!-- 冲突检测模态框 -->
    <a-modal
      v-model:open="conflictModalVisible"
      title="检测到文档冲突"
      :footer="null"
      width="800px"
    >
      <a-alert
        message="文档已被其他用户修改"
        description="请选择如何处理冲突"
        type="warning"
        show-icon
        style="margin-bottom: 16px"
      />
      <a-space direction="vertical" style="width: 100%">
        <a-button type="primary" block @click="handleUseServerVersion">
          使用服务器版本（放弃本地修改）
        </a-button>
        <a-button block @click="handleUseLocalVersion">
          使用本地版本（覆盖服务器）
        </a-button>
        <a-button block @click="handleMergeVersions">
          手动合并（高级）
        </a-button>
      </a-space>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  ArrowLeftOutlined,
  EditOutlined,
  FileTextOutlined,
  FileMarkdownOutlined,
  SaveOutlined,
  SendOutlined,
  ShareAltOutlined,
} from '@ant-design/icons-vue'
import { debounce } from 'lodash-es'
import dayjs from 'dayjs'
import { useDocumentStore } from '@/stores/modules/document'
import { updateDocument, getDocumentDetail, uploadDocument } from '@/api/modules/document'
import DocumentInspector from './components/DocumentInspector.vue'

const Editor = ref<any>(null)
const MdEditor = ref<any>(null)
const editorLoaded = ref(false)

const loadEditor = async (type: 'richtext' | 'markdown') => {
  if (editorLoaded.value) return

  try {
    if (type === 'richtext' && !Editor.value) {
      const editorModule = await import('@tinymce/tinymce-vue')
      Editor.value = editorModule.default
    } else if (type === 'markdown' && !MdEditor.value) {
      const editorModule = await import('md-editor-v3')
      MdEditor.value = (editorModule as any).default || (editorModule as any).MdEditor
      await import('md-editor-v3/lib/style.css')
    }
    editorLoaded.value = true
  } catch (error) {
    console.error(`Failed to load ${type} editor:`, error)
    message.error(`${type === 'richtext' ? '富文本' : 'Markdown'}编辑器加载失败`)
  }
}

const router = useRouter()
const route = useRoute()
const documentStore = useDocumentStore()

const documentId = ref<number>()
const documentTitle = ref('')
const content = ref('')
const editorMode = ref<'richtext' | 'markdown'>('richtext')
const loading = ref(false)
const saving = ref(false)
const autoSaveStatus = ref('')
const autoSaveAt = ref<string>('')
const conflictModalVisible = ref(false)
const serverVersion = ref<number>(1)
const localVersion = ref<number>(1)

const autoSaveDisplay = computed(() => {
  if (autoSaveStatus.value) return autoSaveStatus.value
  if (autoSaveAt.value) return `自动保存于 ${autoSaveAt.value}`
  return '尚未保存'
})

const collaborators = computed(() =>
  [
    { id: 1, name: '李晓明', color: '#a78bfa' },
    { id: 2, name: '陈雅琪', color: '#5de6ff' },
    { id: 3, name: '张建国', color: '#ffb86e' },
  ].map((c) => ({ ...c, initials: c.name.slice(-2) })),
)

const extraCollaborators = 5

const tinymceConfig = {
  height: 'calc(100vh - 200px)',
  menubar: false,
  skin: 'oxide-dark',
  content_css: 'dark',
  plugins: [
    'advlist', 'autolink', 'lists', 'link', 'image', 'charmap',
    'preview', 'anchor', 'searchreplace', 'visualblocks', 'code',
    'fullscreen', 'insertdatetime', 'media', 'table', 'help', 'wordcount',
  ],
  toolbar:
    'undo redo | formatselect | bold italic backcolor | \
    alignleft aligncenter alignright alignjustify | \
    bullist numlist outdent indent | removeformat | table | image | code | help',
  content_style:
    'body { font-family: "Newsreader", Georgia, serif; font-size: 18px; line-height: 1.75; color: #e6e0ea; background: transparent; padding: 24px; }',
  language: 'zh_CN',
  images_upload_handler: async (blobInfo: any, success: any, failure: any) => {
    try {
      const file = blobInfo.blob()
      const url = await handleImageUpload(file)
      success(url)
    } catch (error) {
      failure('图片上传失败')
    }
  },
  paste_data_images: true,
  automatic_uploads: true,
}

const markdownToolbars = [
  'bold', 'italic', 'strikethrough', '-',
  'title', 'sub', 'sup', 'quote', 'unorderedList', 'orderedList', '-',
  'codeRow', 'code', 'link', 'image', 'table', '-',
  'revoke', 'next', 'save', '=', 'preview', 'fullscreen',
]

const handleImageUpload = async (file: File): Promise<string> => {
  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await uploadDocument(formData)
    return res.url
  } catch (error) {
    message.error('图片上传失败')
    throw error
  }
}

const handleEditorModeChange = async (e: any) => {
  const mode = e.target.value
  editorMode.value = mode
  await loadEditor(mode)
  message.info(`已切换到${mode === 'richtext' ? '富文本' : 'Markdown'}模式`)
}

const handleContentChange = () => {
  autoSave()
}

const autoSave = debounce(async () => {
  if (!documentId.value || !content.value) return

  try {
    autoSaveStatus.value = '正在保存...'

    const hasConflict = await checkVersionConflict()
    if (hasConflict) {
      conflictModalVisible.value = true
      autoSaveStatus.value = ''
      return
    }

    await saveDocument(false)
    autoSaveAt.value = dayjs().format('HH:mm')
    autoSaveStatus.value = '已自动保存'

    setTimeout(() => {
      autoSaveStatus.value = ''
    }, 3000)
  } catch (error) {
    autoSaveStatus.value = '自动保存失败'
  }
}, 5000)

const checkVersionConflict = async (): Promise<boolean> => {
  try {
    const res = await getDocumentDetail(documentId.value!)
    const serverVer = Number(res.version)
    return Number.isFinite(serverVer) && serverVer > localVersion.value
  } catch (error) {
    return false
  }
}

const saveDocument = async (showMessage = true) => {
  if (!documentId.value) return

  try {
    saving.value = true

    await updateDocument(documentId.value, {
      title: documentTitle.value,
      content: content.value,
      contentType: editorMode.value,
    })

    localVersion.value++
    autoSaveAt.value = dayjs().format('HH:mm')

    if (showMessage) {
      message.success('保存成功')
    }
  } catch (error) {
    message.error('保存失败')
    throw error
  } finally {
    saving.value = false
  }
}

const handleSave = async () => {
  await saveDocument(true)
}

const handlePublish = async () => {
  try {
    await saveDocument(false)
    message.success('发布成功')
    router.push(`/documents/${documentId.value}`)
  } catch (error) {
    message.error('发布失败')
  }
}

const handleShare = () => {
  message.info('分享链接已复制（mock）')
}

const handleHermesAction = (key: string) => {
  console.debug('Hermes action:', key)
}

const handleInsertTemplate = (name: string) => {
  message.info(`插入模板：${name}`)
}

const handleTitleBlur = () => {
  autoSave()
}

const fetchDocument = async () => {
  const id = Number(route.params.id)
  if (!Number.isFinite(id)) return

  documentId.value = id
  loading.value = true

  try {
    const result = await documentStore.fetchDocumentDetail(id)
    if (result.success) {
      const editableDocument = result.data as any

      documentTitle.value = editableDocument.name || editableDocument.title || ''
      content.value = editableDocument.description || editableDocument.content || ''
      editorMode.value = editableDocument.contentType === 'markdown' ? 'markdown' : 'richtext'

      const numericVersion = Number(editableDocument.version)
      if (Number.isFinite(numericVersion)) {
        serverVersion.value = numericVersion
        localVersion.value = numericVersion
      }
    } else {
      message.error(result.error)
    }
  } finally {
    loading.value = false
  }
}

const initAutoSave = () => {
  window.addEventListener('beforeunload', handleBeforeUnload)
}

const handleUseServerVersion = async () => {
  try {
    const res = await getDocumentDetail(documentId.value!)
    content.value = res.description || ''
    documentTitle.value = res.name || ''
    const serverVer = Number(res.version)
    if (Number.isFinite(serverVer)) {
      localVersion.value = serverVer
      serverVersion.value = serverVer
    }
    conflictModalVisible.value = false
    message.success('已加载服务器版本')
  } catch (error) {
    message.error('加载失败')
  }
}

const handleUseLocalVersion = async () => {
  try {
    await saveDocument(false)
    conflictModalVisible.value = false
    message.success('已保存本地版本')
  } catch (error) {
    message.error('保存失败')
  }
}

const handleMergeVersions = () => {
  message.info('手动合并功能待实现')
  conflictModalVisible.value = false
}

const goBack = () => {
  router.push('/documents')
}

const handleBeforeUnload = (e: BeforeUnloadEvent) => {
  if (content.value) {
    e.preventDefault()
    e.returnValue = ''
  }
}

onMounted(async () => {
  await fetchDocument()
  await loadEditor(editorMode.value)
  initAutoSave()
})

onUnmounted(() => {
  window.removeEventListener('beforeunload', handleBeforeUnload)
})
</script>

<style scoped lang="scss">
.document-editor-page {
  min-height: 100vh;
  background: var(--surface-container-lowest);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;

  &__spin {
    flex: 1;
    display: flex;

    :deep(.ant-spin-container) {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
  }
}

/* ─── Top bar ─── */
.editor-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 24px;
  height: 56px;
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  backdrop-filter: blur(8px);

  &__left {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    flex: 1;
  }

  &__right {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }
}

.icon-btn {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);

  &:hover {
    border-color: var(--outline-variant);
    color: var(--text-primary);
    background: var(--surface-container);
  }
}

.breadcrumb {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-family: var(--font-mono-label);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--text-tertiary);
  text-transform: uppercase;

  &__item {
    cursor: pointer;
    color: var(--text-tertiary);
    transition: color var(--duration-fast) var(--ease-out);

    &:hover {
      color: var(--info);
    }

    &--muted {
      cursor: default;

      &:hover {
        color: var(--text-tertiary);
      }
    }
  }

  &__sep {
    color: var(--text-muted);
  }
}

.title-input {
  flex: 1;
  min-width: 200px;
  background: transparent;
  border: none;
  outline: none;
  font-family: var(--font-headline);
  font-size: 16px;
  font-weight: var(--font-weight-semibold);
  color: var(--text-primary);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  transition: background var(--duration-fast);

  &:focus {
    background: var(--surface-container);
  }

  &::placeholder {
    color: var(--text-muted);
  }
}

.autosave-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  font-family: var(--font-mono-data);
  font-size: 10px;
  color: rgba(167, 139, 250, 0.7);
  flex-shrink: 0;

  &__icon {
    font-size: 12px;
  }
}

.mode-switch {
  :deep(.ant-radio-button-wrapper) {
    background: var(--surface-container);
    border-color: var(--outline-variant);
    color: var(--text-secondary);
    font-size: 12px;

    &.ant-radio-button-wrapper-checked {
      background: var(--info);
      border-color: var(--info);
      color: var(--on-info, #fff);
    }
  }
}

.collaborators {
  display: inline-flex;
  align-items: center;

  &__chip {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid var(--surface);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: var(--font-weight-bold);
    color: #ffffff;
    margin-left: -8px;

    &:first-child {
      margin-left: 0;
    }
  }

  &__more {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 2px solid var(--surface);
    background: var(--surface-variant);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: var(--font-weight-bold);
    color: var(--info);
    margin-left: -8px;
  }
}

.ghost-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: transparent;
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-md);
  font-size: 12px;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);

  &:hover:not(:disabled) {
    color: var(--text-primary);
    border-color: var(--outline);
    background: var(--surface-container);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.primary-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  background: var(--info);
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  font-size: 12px;
  font-weight: var(--font-weight-bold);
  color: #ffffff;
  cursor: pointer;
  box-shadow: 0 0 12px rgba(167, 139, 250, 0.4);
  transition: all var(--duration-fast) var(--ease-out);

  &:hover {
    filter: brightness(1.08);
  }
}

/* ─── Main grid ─── */
.editor-main {
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 16px;
  padding: 16px 24px 24px;
  min-height: 0;
}

.editor-canvas {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--outline-variant);
  border-radius: var(--radius-lg);
  overflow: hidden;
  min-height: 0;

  :deep(.tox-tinymce) {
    border: none;
    border-radius: var(--radius-lg);
    background: var(--surface);
  }

  :deep(.tox .tox-toolbar-overlord),
  :deep(.tox .tox-toolbar__primary) {
    background: var(--surface-container) !important;
    border-bottom: 1px solid var(--outline-variant);
  }

  :deep(.tox .tox-edit-area__iframe) {
    background: var(--surface) !important;
  }

  :deep(.md-editor) {
    background: var(--surface);
    border: none;
  }
}

.editor-loading {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 80px 0;
}

.editor-inspector {
  min-height: 0;
}

@media (max-width: 1024px) {
  .editor-main {
    grid-template-columns: 1fr;
  }

  .editor-inspector {
    order: 2;
  }
}

@media (max-width: 768px) {
  .editor-topbar {
    flex-wrap: wrap;
    height: auto;
    padding: 8px 16px;

    &__left,
    &__right {
      width: 100%;
    }
  }
}
</style>
