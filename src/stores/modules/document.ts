/**
 * 文档状态管理
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useCrudStore } from '@/composables/useCrudStore'
import type { Result } from '@/types/result'
import { ok, err } from '@/types/result'
import type {
  Document,
  DocumentQueryParams,
  DocumentVersion,
  DocumentFolder,
  DocumentComment,
  DocumentStats,
  ViewMode,
  CreateDocumentRequest,
  UpdateDocumentRequest,
  DocumentUploadParams
} from '@/types/document'
import type { PageResult } from '@/types/global'
import * as documentApi from '@/api/modules/document'

import { telemetry, EventName } from '@/services/telemetry'

export const useDocumentStore = defineStore('document', () => {
  // Generic CRUD state (list, current, loading, pagination, queryParams)
  const crud = useCrudStore<Document, DocumentQueryParams>({
    keyword: '',
    projectId: undefined,
    folderId: undefined,
    fileType: undefined,
    tags: [],
    status: undefined,
    sort: 'createdAt',
    order: 'desc'
  })

  // Domain-specific state
  const versions = ref<DocumentVersion[]>([])
  const comments = ref<DocumentComment[]>([])
  const folders = ref<DocumentFolder[]>([])
  const tags = ref<string[]>([])
  const stats = ref<DocumentStats | null>(null)

  const uploading = ref(false)
  const downloadingIds = ref<Set<number>>(new Set())

  const viewMode = ref<ViewMode>('list')
  const selectedDocumentIds = ref<number[]>([])

  // Getters
  const hasDocuments = computed(() => crud.list.value.length > 0)
  const selectedDocuments = computed(() =>
    crud.list.value.filter(doc => selectedDocumentIds.value.includes(doc.id))
  )
  const selectedCount = computed(() => selectedDocumentIds.value.length)

  /**
   * 获取文档列表
   */
  const fetchDocuments = async (params?: Partial<DocumentQueryParams>): Promise<Result<PageResult<Document>, string>> => {
    return crud.fetchList(documentApi.getDocumentList, params, '获取文档列表失败')
  }

  /**
   * 创建文档
   */
  const createDocument = async (projectId: number, data: CreateDocumentRequest): Promise<Result<Document, string>> => {
    try {
      const document = await documentApi.createDocument(projectId, data)
      await fetchDocuments()
      telemetry.track(EventName.DOCUMENT_CREATED, { documentType: data.type || 'unknown' })
      return ok(document)
    } catch (error) {
      console.error('Create document failed:', error)
      return err('文档创建失败')
    }
  }

  /**
   * 获取文档详情
   */
  const fetchDocumentDetail = async (id: number): Promise<Result<Document, string>> => {
    try {
      crud.loading.value = true
      const document = await documentApi.getDocumentDetail(id)
      crud.current.value = document
      return ok(document)
    } catch (error) {
      console.error('Fetch document detail failed:', error)
      return err('获取文档详情失败')
    } finally {
      crud.loading.value = false
    }
  }

  /**
   * 更新文档
   */
  const updateDocument = async (id: number, data: UpdateDocumentRequest): Promise<Result<Document, string>> => {
    try {
      const document = await documentApi.updateDocument(id, data)

      const index = crud.list.value.findIndex(doc => doc.id === id)
      if (index !== -1) {
        crud.list.value[index] = document
      }

      if (crud.current.value?.id === id) {
        crud.current.value = document
      }

      return ok(document)
    } catch (error) {
      console.error('Update document failed:', error)
      return err('文档更新失败')
    }
  }

  /**
   * 上传文档
   */
  const uploadDocument = async (file: File, params: DocumentUploadParams): Promise<Result<Document, string>> => {
    try {
      uploading.value = true

      const formData = new FormData()
      formData.append('file', file)

      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (Array.isArray(value)) {
            formData.append(key, JSON.stringify(value))
          } else {
            formData.append(key, String(value))
          }
        }
      })

      const document = await documentApi.uploadDocument(formData)
      await fetchDocuments()
      return ok(document)
    } catch (error) {
      console.error('Upload document failed:', error)
      return err('文档上传失败')
    } finally {
      uploading.value = false
    }
  }

  /**
   * 下载文档
   */
  const downloadDocument = async (id: number, name: string): Promise<Result<void, string>> => {
    try {
      downloadingIds.value.add(id)

      const blob = await documentApi.downloadDocument(id)

      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = name
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      return ok(undefined)
    } catch (error) {
      console.error('Download document failed:', error)
      return err('文档下载失败')
    } finally {
      downloadingIds.value.delete(id)
    }
  }

  /**
   * 删除文档
   */
  const deleteDocument = async (id: number): Promise<Result<void, string>> => {
    try {
      await documentApi.deleteDocument(id)

      crud.list.value = crud.list.value.filter(doc => doc.id !== id)
      crud.pagination.value.total -= 1

      return ok(undefined)
    } catch (error) {
      console.error('Delete document failed:', error)
      return err('文档删除失败')
    }
  }

  /**
   * 批量删除文档
   */
  const batchDeleteDocuments = async (ids: number[]): Promise<Result<void, string>> => {
    try {
      await documentApi.batchDeleteDocuments(ids)
      await fetchDocuments()
      selectedDocumentIds.value = []
      return ok(undefined)
    } catch (error) {
      console.error('Batch delete documents failed:', error)
      return err('批量删除失败')
    }
  }

  /**
   * 更新文档标签
   */
  const updateDocumentTags = async (id: number, tags: string[]): Promise<Result<Document, string>> => {
    try {
      const document = await documentApi.updateDocumentTags(id, tags)

      const index = crud.list.value.findIndex(doc => doc.id === id)
      if (index !== -1) {
        crud.list.value[index] = document
      }

      return ok(document)
    } catch (error) {
      console.error('Update document tags failed:', error)
      return err('标签更新失败')
    }
  }

  /**
   * 获取版本历史
   */
  const fetchVersions = async (id: number): Promise<Result<DocumentVersion[], string>> => {
    try {
      const result = await documentApi.getDocumentVersions(id)
      versions.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch versions failed:', error)
      return err('获取版本历史失败')
    }
  }

  /**
   * 获取评论
   */
  const fetchComments = async (id: number): Promise<Result<DocumentComment[], string>> => {
    try {
      const result = await documentApi.getDocumentComments(id)
      comments.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch comments failed:', error)
      return err('获取评论失败')
    }
  }

  /**
   * 添加评论
   */
  const addComment = async (id: number, content: string, parentId?: number): Promise<Result<DocumentComment, string>> => {
    try {
      const comment = await documentApi.addDocumentComment(id, { content, parentId })
      comments.value.unshift(comment)
      return ok(comment)
    } catch (error) {
      console.error('Add comment failed:', error)
      return err('评论添加失败')
    }
  }

  /**
   * 删除评论
   */
  const deleteComment = async (documentId: number, commentId: number): Promise<Result<void, string>> => {
    try {
      await documentApi.deleteDocumentComment(documentId, commentId)
      comments.value = comments.value.filter(c => c.id !== commentId)
      return ok(undefined)
    } catch (error) {
      console.error('Delete comment failed:', error)
      return err('评论删除失败')
    }
  }

  /**
   * 获取文件夹树
   */
  const fetchFolders = async (projectId?: number): Promise<Result<DocumentFolder[], string>> => {
    try {
      const result = await documentApi.getFolderTree(projectId)
      folders.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch folders failed:', error)
      return err('获取文件夹失败')
    }
  }

  /**
   * 创建文件夹
   */
  const createFolder = async (name: string, parentId?: number, projectId?: number): Promise<Result<DocumentFolder, string>> => {
    try {
      const folder = await documentApi.createFolder({
        name,
        parentId,
        projectId: projectId || 0
      })
      await fetchFolders(projectId)
      return ok(folder)
    } catch (error) {
      console.error('Create folder failed:', error)
      return err('文件夹创建失败')
    }
  }

  /**
   * 获取标签列表
   */
  const fetchTags = async (projectId?: number): Promise<Result<string[], string>> => {
    try {
      const result = await documentApi.getTagList(projectId)
      tags.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch tags failed:', error)
      return err('获取标签失败')
    }
  }

  /**
   * 获取统计信息
   */
  const fetchStats = async (projectId?: number): Promise<Result<DocumentStats, string>> => {
    try {
      const result = await documentApi.getDocumentStats(projectId)
      stats.value = result
      return ok(result)
    } catch (error) {
      console.error('Fetch stats failed:', error)
      return err('获取统计失败')
    }
  }

  /**
   * 移动文档
   */
  const moveDocument = async (id: number, folderId?: number): Promise<Result<void, string>> => {
    try {
      await documentApi.moveDocument(id, folderId)
      await fetchDocuments()
      return ok(undefined)
    } catch (error) {
      console.error('Move document failed:', error)
      return err('文档移动失败')
    }
  }

  /**
   * 分享文档
   */
  const shareDocument = async (id: number, expireAt?: string, password?: string): Promise<Result<unknown, string>> => {
    try {
      const result = await documentApi.shareDocument(id, { expireAt, password })
      return ok(result)
    } catch (error) {
      console.error('Share document failed:', error)
      return err('分享失败')
    }
  }

  /**
   * 切换视图模式
   */
  const setViewMode = (mode: ViewMode) => {
    viewMode.value = mode
    localStorage.setItem('document_view_mode', mode)
  }

  /**
   * 选择文档
   */
  const selectDocument = (id: number) => {
    if (!selectedDocumentIds.value.includes(id)) {
      selectedDocumentIds.value.push(id)
    }
  }

  /**
   * 取消选择文档
   */
  const unselectDocument = (id: number) => {
    selectedDocumentIds.value = selectedDocumentIds.value.filter(docId => docId !== id)
  }

  /**
   * 切换文档选择
   */
  const toggleDocumentSelect = (id: number) => {
    if (selectedDocumentIds.value.includes(id)) {
      unselectDocument(id)
    } else {
      selectDocument(id)
    }
  }

  /**
   * 全选
   */
  const selectAll = () => {
    selectedDocumentIds.value = crud.list.value.map(doc => doc.id)
  }

  /**
   * 清空选择
   */
  const clearSelection = () => {
    selectedDocumentIds.value = []
  }

  /**
   * 恢复视图模式
   */
  const restoreViewMode = () => {
    const savedMode = localStorage.getItem('document_view_mode') as ViewMode
    if (savedMode) {
      viewMode.value = savedMode
    }
  }

  return {
    // State (from crud + domain-specific)
    documentList: crud.list,
    currentDocument: crud.current,
    versions,
    comments,
    folders,
    tags,
    stats,
    loading: crud.loading,
    uploading,
    downloadingIds,
    pagination: crud.pagination,
    queryParams: crud.queryParams,
    viewMode,
    selectedDocumentIds,
    // Getters
    hasDocuments,
    selectedDocuments,
    selectedCount,
    // Actions
    fetchDocuments,
    createDocument,
    fetchDocumentDetail,
    updateDocument,
    uploadDocument,
    downloadDocument,
    deleteDocument,
    batchDeleteDocuments,
    updateDocumentTags,
    fetchVersions,
    fetchComments,
    addComment,
    deleteComment,
    fetchFolders,
    createFolder,
    fetchTags,
    fetchStats,
    moveDocument,
    shareDocument,
    setQueryParams: crud.setQueryParams,
    resetQueryParams: () => crud.resetQueryParams({
      keyword: '',
      projectId: undefined,
      folderId: undefined,
      fileType: undefined,
      tags: [],
      status: undefined,
      sort: 'createdAt',
      order: 'desc'
    }),
    setPagination: crud.setPagination,
    setViewMode,
    selectDocument,
    unselectDocument,
    toggleDocumentSelect,
    selectAll,
    clearSelection,
    restoreViewMode
  }
})
