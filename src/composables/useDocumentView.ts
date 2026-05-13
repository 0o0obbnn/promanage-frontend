/**
 * Document View Controller
 *
 * Extracts coordination logic from views/document/index.vue
 * to turn a 485-line script into a testable, reusable composable.
 */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Modal, message } from 'ant-design-vue'
import { useDocumentStore } from '@/stores/modules/document'
import { storeToRefs } from 'pinia'
import type { Document, ViewMode } from '@/types/document'

export function useDocumentView() {
  const router = useRouter()
  const documentStore = useDocumentStore()

  const {
    documentList,
    loading,
    pagination,
    queryParams,
    viewMode,
    selectedDocumentIds,
    selectedCount,
    folders
  } = storeToRefs(documentStore)

  // Local UI state
  const searchKeyword = ref('')
  const searchScope = ref('title')
  const createModalVisible = ref(false)
  const uploadModalVisible = ref(false)
  const filterDrawerVisible = ref(false)
  const showFolderTree = ref(true)
  const selectedFolderKeys = ref<number[]>([])
  const currentViewMode = ref<ViewMode>(viewMode.value)
  const currentFolderPath = ref<any[]>([])
  const folderModalVisible = ref(false)
  const currentFolder = ref<any>(null)

  // Computed data transformations
  const folderTreeData = computed(() => {
    return [
      {
        id: 0,
        name: '全部文档',
        documentCount: pagination.value.total,
        children: folders.value
      }
    ]
  })

  const documentTreeData = computed(() => {
    const folderMap = new Map<number, any>()

    folders.value.forEach((folder: any) => {
      folderMap.set(folder.id, {
        id: `folder-${folder.id}`,
        name: folder.name,
        children: []
      })
    })

    const rootDocs: any[] = []
    documentList.value.forEach((doc: Document) => {
      const docNode = {
        id: `doc-${doc.id}`,
        name: doc.name,
        fileType: doc.fileType,
        isLeaf: true
      }
      if (doc.folderId && folderMap.has(doc.folderId)) {
        folderMap.get(doc.folderId)!.children.push(docNode)
      } else {
        rootDocs.push(docNode)
      }
    })

    const result = Array.from(folderMap.values())
    if (rootDocs.length > 0) {
      result.unshift({
        id: 'folder-0',
        name: '未分类',
        children: rootDocs
      })
    }
    return result
  })

  const activeFilters = computed(() => {
    const filters: { key: string; label: string; value: string }[] = []

    if (queryParams.value.fileType) {
      filters.push({
        key: 'fileType',
        label: '文件类型',
        value: queryParams.value.fileType
      })
    }

    if (queryParams.value.tags && queryParams.value.tags.length > 0) {
      filters.push({
        key: 'tags',
        label: '标签',
        value: queryParams.value.tags.join(', ')
      })
    }

    if (queryParams.value.status) {
      filters.push({
        key: 'status',
        label: '状态',
        value: queryParams.value.status
      })
    }

    if (queryParams.value.priority) {
      const priorityMap: Record<number, string> = { 1: '低', 2: '中', 3: '高' }
      filters.push({
        key: 'priority',
        label: '优先级',
        value: priorityMap[queryParams.value.priority as number] ?? String(queryParams.value.priority)
      })
    }

    if (queryParams.value.startDate) {
      filters.push({
        key: 'dateRange',
        label: '时间范围',
        value: `${queryParams.value.startDate} ~ ${queryParams.value.endDate}`
      })
    }

    return filters
  })

  const hasActiveFilters = computed(() => activeFilters.value.length > 0)

  // Event handlers
  const handleSearch = () => {
    const params: any = { keyword: searchKeyword.value }

    if (searchScope.value === 'content') {
      params.searchInContent = true
    } else if (searchScope.value === 'all') {
      params.searchInContent = true
      params.searchInTags = true
    }

    documentStore.setQueryParams(params)
    documentStore.setPagination(1)
    documentStore.fetchDocuments()
  }

  const showCreateModal = () => {
    createModalVisible.value = true
  }

  const showUploadModal = () => {
    uploadModalVisible.value = true
  }

  const showCreateFolderModal = () => {
    currentFolder.value = null
    folderModalVisible.value = true
  }

  const handleFolderSuccess = () => {
    documentStore.fetchFolders()
    documentStore.fetchDocuments()
  }

  const showFilterDrawer = () => {
    filterDrawerVisible.value = true
  }

  const handleFilterApply = (filters: any) => {
    documentStore.setQueryParams(filters)
    documentStore.setPagination(1)
    documentStore.fetchDocuments()
    filterDrawerVisible.value = false
  }

  const removeFilter = (key: string) => {
    const updates: any = {}
    if (key === 'dateRange') {
      updates.startDate = undefined
      updates.endDate = undefined
    } else {
      updates[key] = undefined
    }
    documentStore.setQueryParams(updates)
    documentStore.fetchDocuments()
  }

  const clearAllFilters = () => {
    documentStore.resetQueryParams()
    searchKeyword.value = ''
    documentStore.fetchDocuments()
  }

  const handleViewModeChange = () => {
    documentStore.setViewMode(currentViewMode.value)
  }

  const handleFolderSelect = (keys: number[]) => {
    selectedFolderKeys.value = keys
    const folderId = keys[0] || undefined
    documentStore.setQueryParams({ folderId })
    documentStore.setPagination(1)
    documentStore.fetchDocuments()
  }

  const handleTableChange = (p: any, filters: any, sorter: any) => {
    if (sorter.field) {
      documentStore.setQueryParams({
        sort: sorter.field,
        order: sorter.order === 'ascend' ? 'asc' : 'desc'
      })
      documentStore.fetchDocuments()
    }
  }

  const handlePageChange = (page: number, pageSize: number) => {
    documentStore.setPagination(page, pageSize)
    documentStore.fetchDocuments()
  }

  const handleCardClick = (doc: Document) => {
    documentStore.toggleDocumentSelect(doc.id)
  }

  const goToDetail = (id: number) => {
    router.push(`/documents/${id}`)
  }

  const handleTreeSelect = (selectedKeys: any[], info: any) => {
    const key = info.node?.id as string
    if (key?.startsWith('doc-')) {
      const docId = Number(key.replace('doc-', ''))
      if (Number.isFinite(docId)) {
        goToDetail(docId)
      }
    }
  }

  const handleDownload = async (doc: Document) => {
    await documentStore.downloadDocument(doc.id, doc.name)
  }

  const handleBatchDownload = () => {
    Modal.info({
      title: '批量下载',
      content: '批量下载功能待实现'
    })
  }

  const handleDelete = (doc: Document) => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除文档"${doc.name}"吗？此操作不可恢复。`,
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        const result = await documentStore.deleteDocument(doc.id)
        if (result.success) {
          message.success('文档删除成功')
        } else {
          message.error(result.error)
        }
      }
    })
  }

  const handleBatchDelete = () => {
    Modal.confirm({
      title: '确认删除',
      content: `确定要删除选中的 ${selectedCount.value} 个文档吗？此操作不可恢复。`,
      okText: '确定',
      okType: 'danger',
      cancelText: '取消',
      onOk: async () => {
        const result = await documentStore.batchDeleteDocuments(selectedDocumentIds.value)
        if (result.success) {
          message.success('批量删除成功')
        } else {
          message.error(result.error)
        }
      }
    })
  }

  const handleShare = (doc: Document) => {
    Modal.info({
      title: '分享文档',
      content: `分享文档"${doc.name}"功能待实现`
    })
  }

  const handleMove = (doc: Document) => {
    Modal.info({
      title: '移动文档',
      content: `移动文档"${doc.name}"功能待实现`
    })
  }

  const showBatchMoveModal = () => {
    Modal.info({
      title: '批量移动',
      content: '批量移动功能待实现'
    })
  }

  const handleCopy = (doc: Document) => {
    Modal.info({
      title: '复制文档',
      content: `复制文档"${doc.name}"功能待实现`
    })
  }

  const handleCreateSuccess = () => {
    documentStore.fetchDocuments()
  }

  const handleUploadSuccess = () => {
    documentStore.fetchDocuments()
  }

  // Initialization
  onMounted(async () => {
    documentStore.restoreViewMode()
    currentViewMode.value = viewMode.value
    await documentStore.fetchDocuments()
    await documentStore.fetchFolders()
  })

  return {
    // Store refs
    documentList,
    loading,
    pagination,
    queryParams,
    viewMode,
    selectedDocumentIds,
    selectedCount,
    folders,
    // Local state
    searchKeyword,
    searchScope,
    createModalVisible,
    uploadModalVisible,
    filterDrawerVisible,
    showFolderTree,
    selectedFolderKeys,
    currentViewMode,
    currentFolderPath,
    folderModalVisible,
    currentFolder,
    // Computed
    folderTreeData,
    documentTreeData,
    activeFilters,
    hasActiveFilters,
    // Actions
    handleSearch,
    showCreateModal,
    showUploadModal,
    showCreateFolderModal,
    handleFolderSuccess,
    showFilterDrawer,
    handleFilterApply,
    removeFilter,
    clearAllFilters,
    handleViewModeChange,
    handleFolderSelect,
    handleTableChange,
    handlePageChange,
    handleCardClick,
    goToDetail,
    handleTreeSelect,
    handleDownload,
    handleBatchDownload,
    handleDelete,
    handleBatchDelete,
    handleShare,
    handleMove,
    showBatchMoveModal,
    handleCopy,
    handleCreateSuccess,
    handleUploadSuccess
  }
}
