import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import Detail from '@/views/document/Detail.vue'
import { createPinia, setActivePinia } from 'pinia'
import { useDocumentStore } from '@/stores/modules/document'
import { FileType, DocumentStatus } from '@/types/document'
import { nextTick } from 'vue'

// Mock components that might cause issues
vi.mock('@/components/document/DocumentPreview.vue', () => ({
  default: {
    name: 'DocumentPreview',
    template: '<div class="document-preview-stub">Document Preview Component</div>',
    props: ['fileUrl', 'fileName']
  }
}))

describe('Document Detail View', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('uses DocumentPreview component for Word documents when URL is available', async () => {
    const store = useDocumentStore()
    
    const mockDocument = {
      id: 1,
      name: 'test.docx',
      projectId: 1,
      fileType: FileType.WORD,
      size: 1024,
      version: '1.0.0',
      tags: [],
      author: { id: 1, name: 'Admin' },
      status: DocumentStatus.PUBLISHED,
      url: 'http://example.com/test.docx',
      downloadCount: 0,
      viewCount: 0,
      createdAt: '2026-05-19T00:00:00Z',
      updatedAt: '2026-05-19T00:00:00Z'
    } as any

    store.currentDocument = mockDocument
    store.loading = false

    const wrapper = mount(Detail, {
      global: {
        stubs: {
          'a-spin': { template: '<div><slot /></div>' },
          'ArrowLeftOutlined': true,
          'DownloadOutlined': true,
          'ShareAltOutlined': true,
          'EditOutlined': true,
          'DownOutlined': true,
          'UploadOutlined': true,
          'FolderOutlined': true,
          'CopyOutlined': true,
          'DeleteOutlined': true,
          'FileWordOutlined': true,
          'FilePdfOutlined': true,
          'FileExcelOutlined': true,
          'FilePptOutlined': true,
          'FileImageOutlined': true,
          'FileOutlined': true,
          'FileZipOutlined': true
        }
      }
    })

    await nextTick()
    await nextTick()

    const previewComponent = wrapper.findComponent({ name: 'DocumentPreview' })
    expect(previewComponent.exists()).toBe(true)
    expect(previewComponent.props('fileUrl')).toBe('http://example.com/test.docx')
    expect(previewComponent.props('fileName')).toBe('test.docx')
    expect(wrapper.text()).not.toContain('Word文档预览功能开发中')
  })

  it('shows placeholder when document has no URL', async () => {
    const store = useDocumentStore()
    
    const mockDocument = {
      id: 2,
      name: 'no-url.pdf',
      projectId: 1,
      fileType: FileType.PDF,
      size: 1024,
      version: '1.0.0',
      tags: [],
      author: { id: 1, name: 'Admin' },
      status: DocumentStatus.PUBLISHED,
      url: '',
      downloadCount: 0,
      viewCount: 0,
      createdAt: '2026-05-19T00:00:00Z',
      updatedAt: '2026-05-19T00:00:00Z'
    } as any

    store.currentDocument = mockDocument
    store.loading = false

    const wrapper = mount(Detail, {
      global: {
        stubs: {
          'a-spin': { template: '<div><slot /></div>' },
          'ArrowLeftOutlined': true,
          'DownloadOutlined': true,
          'ShareAltOutlined': true,
          'EditOutlined': true,
          'DownOutlined': true,
          'UploadOutlined': true,
          'FolderOutlined': true,
          'CopyOutlined': true,
          'DeleteOutlined': true,
          'FileWordOutlined': true,
          'FilePdfOutlined': true,
          'FileExcelOutlined': true,
          'FilePptOutlined': true,
          'FileImageOutlined': true,
          'FileOutlined': true,
          'FileZipOutlined': true
        }
      }
    })

    await nextTick()
    await nextTick()

    expect(wrapper.findComponent({ name: 'DocumentPreview' }).exists()).toBe(false)
    expect(wrapper.find('.preview-placeholder').exists()).toBe(true)
    expect(wrapper.text()).toContain('PDF文档预览功能开发中')
  })
})
