import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref, reactive, computed } from 'vue'
import { setActivePinia, createPinia } from 'pinia'
import { message, Modal } from 'ant-design-vue'

vi.mock('@/types/document', () => ({
  FileType: { PDF: 'PDF', WORD: 'WORD', EXCEL: 'EXCEL', PPT: 'PPT', IMAGE: 'IMAGE', VIDEO: 'VIDEO', AUDIO: 'AUDIO', ZIP: 'ZIP', OTHER: 'OTHER' },
  DocumentStatus: { DRAFT: 'DRAFT', PUBLISHED: 'PUBLISHED', UNDER_REVIEW: 'UNDER_REVIEW', APPROVED: 'APPROVED', ARCHIVED: 'ARCHIVED', DEPRECATED: 'DEPRECATED' }
}))

vi.mock('vue', async () => {
  const actual = await vi.importActual<typeof import('vue')>('vue')
  return {
    ...actual,
    onMounted: vi.fn()
  }
})

vi.mock('ant-design-vue', async () => {
  const actual = await vi.importActual<typeof import('ant-design-vue')>('ant-design-vue')
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
      warning: vi.fn(),
      info: vi.fn()
    },
    Modal: {
      confirm: vi.fn(),
      info: vi.fn()
    }
  }
})

let documentList = ref<any[]>([])
let loading = ref(false)
let pagination = ref({ page: 1, pageSize: 20, total: 0, totalPages: 0 })
let queryParams = ref<Record<string, any>>({ keyword: '', sort: 'createdAt', order: 'desc' })
let viewMode = ref<'list' | 'grid' | 'tree'>('list')
let selectedDocumentIds = ref<number[]>([])
let folders = ref<any[]>([])

const createMockDocumentStore = () => {
  documentList = ref([])
  loading = ref(false)
  pagination = ref({ page: 1, pageSize: 20, total: 0, totalPages: 0 })
  queryParams = ref({ keyword: '', sort: 'createdAt', order: 'desc' })
  viewMode = ref('list')
  selectedDocumentIds = ref([])
  folders = ref([])

  return reactive({
    documentList,
    loading,
    pagination,
    queryParams,
    viewMode,
    selectedDocumentIds,
    selectedCount: computed(() => selectedDocumentIds.value.length),
    folders,
    hasDocuments: computed(() => documentList.value.length > 0),
    setQueryParams: vi.fn(),
    setPagination: vi.fn(),
    fetchDocuments: vi.fn(),
    fetchFolders: vi.fn(),
    toggleDocumentSelect: vi.fn(),
    downloadDocument: vi.fn().mockResolvedValue({ success: true }),
    deleteDocument: vi.fn().mockResolvedValue({ success: true }),
    batchDeleteDocuments: vi.fn().mockResolvedValue({ success: true }),
    restoreViewMode: vi.fn(),
    setViewMode: vi.fn(),
    resetQueryParams: vi.fn()
  })
}

let mockDocumentStore = createMockDocumentStore()

vi.mock('@/stores/modules/document', () => ({
  useDocumentStore: vi.fn(() => mockDocumentStore)
}))

import { useDocumentView } from '@/composables/useDocumentView'

describe('useDocumentView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    mockDocumentStore = createMockDocumentStore()
    vi.clearAllMocks()
  })

  it('exposes documentList, loading, and pagination from store', () => {
    const view = useDocumentView()
    expect(view.documentList).toBeDefined()
    expect(view.loading).toBeDefined()
    expect(view.pagination).toBeDefined()
  })

  it('handleSearch sets keyword query and resets pagination', () => {
    const view = useDocumentView()
    view.searchKeyword.value = 'test query'
    view.searchScope.value = 'title'

    view.handleSearch()

    expect(mockDocumentStore.setQueryParams).toHaveBeenCalledWith({ keyword: 'test query' })
    expect(mockDocumentStore.setPagination).toHaveBeenCalledWith(1)
    expect(mockDocumentStore.fetchDocuments).toHaveBeenCalled()
  })

  it('handleSearch with content scope adds searchInContent', () => {
    const view = useDocumentView()
    view.searchKeyword.value = 'content query'
    view.searchScope.value = 'content'

    view.handleSearch()

    expect(mockDocumentStore.setQueryParams).toHaveBeenCalledWith({
      keyword: 'content query',
      searchInContent: true
    })
  })

  it('handleSearch with all scope adds both search flags', () => {
    const view = useDocumentView()
    view.searchKeyword.value = 'all query'
    view.searchScope.value = 'all'

    view.handleSearch()

    expect(mockDocumentStore.setQueryParams).toHaveBeenCalledWith({
      keyword: 'all query',
      searchInContent: true,
      searchInTags: true
    })
  })

  it('handlePageChange updates pagination and fetches documents', () => {
    const view = useDocumentView()
    view.handlePageChange(3, 50)

    expect(mockDocumentStore.setPagination).toHaveBeenCalledWith(3, 50)
    expect(mockDocumentStore.fetchDocuments).toHaveBeenCalled()
  })

  it('handleTableChange with sorter sets sort params and fetches', () => {
    const view = useDocumentView()
    view.handleTableChange({}, {}, { field: 'name', order: 'ascend' })

    expect(mockDocumentStore.setQueryParams).toHaveBeenCalledWith({
      sort: 'name',
      order: 'asc'
    })
    expect(mockDocumentStore.fetchDocuments).toHaveBeenCalled()
  })

  it('handleTableChange with descend order', () => {
    const view = useDocumentView()
    view.handleTableChange({}, {}, { field: 'createdAt', order: 'descend' })

    expect(mockDocumentStore.setQueryParams).toHaveBeenCalledWith({
      sort: 'createdAt',
      order: 'desc'
    })
  })

  it('handleDownload calls store downloadDocument', async () => {
    const view = useDocumentView()
    const doc = {
      id: 1,
      name: 'Test.pdf',
      fileType: 'PDF',
      size: 1024,
      version: '1.0',
      tags: [],
      author: { id: 1, name: 'Author' },
      status: 'PUBLISHED',
      url: 'http://example.com/test.pdf',
      downloadCount: 0,
      viewCount: 0,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    } as any

    await view.handleDownload(doc)

    expect(mockDocumentStore.downloadDocument).toHaveBeenCalledWith(1, 'Test.pdf')
  })

  it('handleDelete shows confirm modal and deletes on confirm', async () => {
    const view = useDocumentView()
    const doc = {
      id: 2,
      name: 'Delete Me',
      fileType: 'WORD',
      size: 2048,
      version: '1.0',
      tags: [],
      author: { id: 1, name: 'Author' },
      status: 'DRAFT',
      url: 'http://example.com/doc.docx',
      downloadCount: 0,
      viewCount: 0,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    } as any

    mockDocumentStore.deleteDocument.mockResolvedValue({ success: true })

    view.handleDelete(doc)

    expect(Modal.confirm).toHaveBeenCalledOnce()
    const confirmConfig = (Modal.confirm as any).mock.calls[0][0]
    expect(confirmConfig.title).toBe('确认删除')
    expect(confirmConfig.content).toContain('Delete Me')

    await confirmConfig.onOk()

    expect(mockDocumentStore.deleteDocument).toHaveBeenCalledWith(2)
    expect(message.success).toHaveBeenCalledWith('文档删除成功')
  })

  it('handleDelete shows error message on failure', async () => {
    const view = useDocumentView()
    const doc = {
      id: 3,
      name: 'Fail Doc',
      fileType: 'EXCEL',
      size: 512,
      version: '1.0',
      tags: [],
      author: { id: 1, name: 'Author' },
      status: 'PUBLISHED',
      url: 'http://example.com/doc.xlsx',
      downloadCount: 0,
      viewCount: 0,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01'
    } as any

    mockDocumentStore.deleteDocument.mockResolvedValue({ success: false, error: '删除失败' })

    view.handleDelete(doc)
    const confirmConfig = (Modal.confirm as any).mock.calls[0][0]
    await confirmConfig.onOk()

    expect(message.error).toHaveBeenCalledWith('删除失败')
  })

  it('currentFolder local state works', () => {
    const view = useDocumentView()
    expect(view.currentFolder.value).toBeNull()

    view.currentFolder.value = { id: 1, name: 'New Folder' }
    expect(view.currentFolder.value).toEqual({ id: 1, name: 'New Folder' })
  })

  it('uploadModalVisible can be toggled', () => {
    const view = useDocumentView()
    expect(view.uploadModalVisible.value).toBe(false)

    view.showUploadModal()
    expect(view.uploadModalVisible.value).toBe(true)
  })

  it('createModalVisible can be toggled', () => {
    const view = useDocumentView()
    expect(view.createModalVisible.value).toBe(false)

    view.showCreateModal()
    expect(view.createModalVisible.value).toBe(true)
  })

  it('folderTreeData computed builds tree from folders and total', () => {
    const view = useDocumentView()
    pagination.value = { page: 1, pageSize: 20, total: 10, totalPages: 1 }
    folders.value = [
      { id: 1, name: 'Folder A', children: [] },
      { id: 2, name: 'Folder B', children: [] }
    ]

    const tree = view.folderTreeData.value
    expect(tree).toHaveLength(1)
    expect(tree[0].id).toBe(0)
    expect(tree[0].name).toBe('全部文档')
    expect(tree[0].documentCount).toBe(10)
    expect(tree[0].children).toHaveLength(2)
    expect(tree[0].children[0].name).toBe('Folder A')
  })

  it('clearAllFilters resets query params and keyword', () => {
    const view = useDocumentView()
    view.searchKeyword.value = 'some search'

    view.clearAllFilters()

    expect(mockDocumentStore.resetQueryParams).toHaveBeenCalled()
    expect(view.searchKeyword.value).toBe('')
    expect(mockDocumentStore.fetchDocuments).toHaveBeenCalled()
  })
})
