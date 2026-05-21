<template>
  <div class="project-document-list">
    <!-- 工具栏 -->
    <div class="document-toolbar">
      <div class="toolbar-left">
        <a-button type="primary" @click="handleCreateDocument">
          <template #icon><FileAddOutlined /></template>
          新建文档
        </a-button>
        <a-button @click="handleUploadDocument">
          <template #icon><UploadOutlined /></template>
          上传文档
        </a-button>
        <a-radio-group v-model:value="currentViewMode" button-style="solid">
          <a-radio-button value="list">
            <UnorderedListOutlined /> 列表
          </a-radio-button>
          <a-radio-button value="grid">
            <AppstoreOutlined /> 网格
          </a-radio-button>
        </a-radio-group>
      </div>

      <div class="toolbar-right">
        <a-input-search
          v-model:value="searchKeyword"
          placeholder="搜索文档..."
          style="width: 240px"
          @search="handleSearch"
        />
        <a-select
          v-model:value="filterType"
          placeholder="类型筛选"
          style="width: 140px"
          allow-clear
          @change="handleFilterChange"
        >
          <a-select-option value="">全部</a-select-option>
          <a-select-option value="PDF">PDF</a-select-option>
          <a-select-option value="DOCX">Word</a-select-option>
          <a-select-option value="XLSX">Excel</a-select-option>
          <a-select-option value="PPT">PPT</a-select-option>
          <a-select-option value="PNG">图片</a-select-option>
          <a-select-option value="JPG">图片</a-select-option>
          <a-select-option value="OTHER">其他</a-select-option>
        </a-select>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="document-content">
      <!-- 列表视图 -->
      <div v-if="currentViewMode === 'list'" class="list-view">
        <a-table
          v-if="filteredDocuments.length > 0"
          :columns="columns"
          :data-source="filteredDocuments"
          :loading="loading"
          :pagination="paginationConfig"
          :row-key="(record: any) => record.id"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'title'">
              <div class="title-cell">
                <FileTextOutlined class="file-icon" />
                <a @click="handleViewDocument(record)">{{ record.name }}</a>
              </div>
            </template>

            <template v-else-if="column.key === 'type'">
              <a-tag :color="getTypeColor(record.fileType)">
                {{ getTypeText(record.fileType) }}
              </a-tag>
            </template>

            <template v-else-if="column.key === 'creator'">
              <div v-if="record.author" class="creator-cell">
                <a-avatar :src="record.author.avatar" :size="24">
                  {{ record.author.name.charAt(0) }}
                </a-avatar>
                <span>{{ record.author.name }}</span>
              </div>
            </template>

            <template v-else-if="column.key === 'updatedAt'">
              {{ formatDate(record.updatedAt) }}
            </template>

            <template v-else-if="column.key === 'size'">
              {{ formatFileSize(record.size) }}
            </template>

            <template v-else-if="column.key === 'actions'">
              <a-space>
                <a-button type="link" size="small" @click="handleViewDocument(record)">
                  预览
                </a-button>
                <a-button type="link" size="small" @click="handleEditDocument(record)">
                  编辑
                </a-button>
                <a-dropdown>
                  <a-button type="link" size="small">
                    更多
                    <DownOutlined />
                  </a-button>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item @click="handleDownloadDocument(record)">
                        <DownloadOutlined /> 下载
                      </a-menu-item>
                      <a-menu-item @click="handleShareDocument(record)">
                        <ShareAltOutlined /> 分享
                      </a-menu-item>
                      <a-menu-divider />
                      <a-menu-item danger @click="handleDeleteDocument(record)">
                        <DeleteOutlined /> 删除
                      </a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-space>
            </template>
          </template>
        </a-table>
        <a-empty
          v-else-if="!loading"
          description="暂无文档"
        >
          <a-button type="primary" @click="handleCreateDocument">
            <FileAddOutlined /> 创建第一个文档
          </a-button>
        </a-empty>
      </div>

      <!-- 网格视图 -->
      <div v-else-if="currentViewMode === 'grid'" class="grid-view">
        <a-spin :spinning="loading">
          <a-row :gutter="[16, 16]">
            <a-col
              v-for="doc in filteredDocuments"
              :key="doc.id"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
            >
              <a-card
                hoverable
                class="document-card"
                @click="handleViewDocument(doc)"
              >
                <template #cover>
                  <div class="document-cover">
                    <FileTextOutlined class="document-icon" />
                  </div>
                </template>
                <a-card-meta :title="doc.name">
                  <template #description>
                    <div class="document-meta">
                      <a-tag :color="getTypeColor(doc.fileType)" size="small">
                        {{ getTypeText(doc.fileType) }}
                      </a-tag>
                      <div class="document-info">
                        <span>{{ formatDate(doc.updatedAt) }}</span>
                        <span>{{ formatFileSize(doc.size) }}</span>
                      </div>
                    </div>
                  </template>
                </a-card-meta>
              </a-card>
            </a-col>
          </a-row>

          <!-- 空状态 -->
          <a-empty
            v-if="filteredDocuments.length === 0 && !loading"
            description="暂无文档"
          >
            <a-button type="primary" @click="handleCreateDocument">
              创建第一个文档
            </a-button>
          </a-empty>
        </a-spin>
      </div>
    </div>

    <!-- 创建文档弹窗 -->
    <CreateDocumentModal
      v-model:visible="createModalVisible"
      :project-id="projectId"
      @success="handleCreateSuccess"
    />

    <!-- 上传文档弹窗 -->
    <UploadModal
      v-model:visible="uploadModalVisible"
      :project-id="projectId"
      @success="handleUploadSuccess"
    />

    <!-- 文档预览弹窗 -->
    <a-modal
      v-model:open="previewModalVisible"
      :title="selectedDocument?.name"
      width="80vw"
      :footer="null"
      destroy-on-close
      body-style="height: 80vh; padding: 0;"
    >
      <DocumentPreview
        v-if="selectedDocument && selectedDocumentUrl"
        :file-name="selectedDocument.name"
        :file-url="selectedDocumentUrl"
      />
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import {
  FileAddOutlined,
  UploadOutlined,
  UnorderedListOutlined,
  AppstoreOutlined,
  FileTextOutlined,
  DownOutlined,
  DownloadOutlined,
  ShareAltOutlined,
  DeleteOutlined
} from '@ant-design/icons-vue'
import { useDocumentStore } from '@/stores/modules/document'
import CreateDocumentModal from '@/components/document/CreateDocumentModal.vue'
import UploadModal from '@/components/document/UploadModal.vue'
import DocumentPreview from '@/components/document/DocumentPreview.vue' // 引入预览组件
import type { Document } from '@/types/document'
import type { TableColumnsType, TableProps } from 'ant-design-vue'
import dayjs from 'dayjs'

interface Props {
  projectId: number
}

const props = defineProps<Props>()

const router = useRouter()
const documentStore = useDocumentStore()

// 响应式数据
const loading = ref(false)
const currentViewMode = ref<'list' | 'grid'>('list')
const searchKeyword = ref('')
const filterType = ref<string>('')
const createModalVisible = ref(false)
const uploadModalVisible = ref(false)
const documents = ref<Document[]>([])
const pagination = ref({
  current: 1,
  pageSize: 20,
  total: 0
})

// 预览弹窗
const previewModalVisible = ref(false)
const selectedDocument = ref<Document | null>(null)
const selectedDocumentUrl = ref<string>('')

// 表格列定义
const columns: TableColumnsType = [
  {
    title: '文档名称',
    key: 'title',
    dataIndex: 'name',
    width: 300,
    ellipsis: true
  },
  {
    title: '类型',
    key: 'type',
    dataIndex: 'fileType',
    width: 100
  },
  {
    title: '创建者',
    key: 'creator',
    dataIndex: 'author',
    width: 150
  },
  {
    title: '更新时间',
    key: 'updatedAt',
    dataIndex: 'updatedAt',
    width: 180
  },
  {
    title: '大小',
    key: 'size',
    dataIndex: 'size',
    width: 100
  },
  {
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right'
  }
]

// 计算属性
const filteredDocuments = computed(() => {
  let result = documents.value || []

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(doc =>
      doc.name.toLowerCase().includes(keyword) ||
      doc.description?.toLowerCase().includes(keyword)
    )
  }

  if (filterType.value) {
    result = result.filter(doc => doc.fileType === filterType.value)
  }

  return result
})

const paginationConfig = computed(() => ({
  current: pagination.value.current,
  pageSize: pagination.value.pageSize,
  total: pagination.value.total,
  showSizeChanger: true,
  showQuickJumper: true,
  showTotal: (total: number) => `共 ${total} 条`
}))

// 方法
const loadDocuments = async () => {
  try {
    loading.value = true
    // HACK: Simulating document file types and urls
    const rawDocs = [
      { id: 1, name: '产品需求文档.docx', fileType: 'DOCX', size: 234567, author: { name: '产品经理A', avatar: '' }, updatedAt: '2023-10-27T10:00:00Z', url: '/mock/files/sample.docx' },
      { id: 2, name: '项目排期表.xlsx', fileType: 'XLSX', size: 12345, author: { name: '项目经理B', avatar: '' }, updatedAt: '2023-10-26T14:30:00Z', url: '/mock/files/sample.xlsx' },
      { id: 3, name: '设计稿-V3.pdf', fileType: 'PDF', size: 1234567, author: { name: '设计师C', avatar: '' }, updatedAt: '2023-10-25T18:00:00Z', url: '/mock/files/sample.pdf' },
      { id: 4, name: '系统LOGO.png', fileType: 'PNG', size: 56789, author: { name: '设计师C', avatar: '' }, updatedAt: '2023-10-24T11:00:00Z', url: '/mock/files/sample.png' },
      { id: 5, name: '会议纪要.txt', fileType: 'OTHER', size: 1024, author: { name: '实习生D', avatar: '' }, updatedAt: '2023-10-23T16:00:00Z', url: '/mock/files/sample.txt' },
    ];
    documents.value = rawDocs as any;
    pagination.value.total = rawDocs.length;
  } catch (error) {
    console.error('Load documents failed:', error)
    message.error('加载文档列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => { /* ... */ }
const handleFilterChange = () => { /* ... */ }

const handleTableChange: TableProps['onChange'] = (pag) => {
  if (pag.current && pag.pageSize) {
    pagination.value.current = pag.current
    pagination.value.pageSize = pag.pageSize
    loadDocuments()
  }
}

const handleCreateDocument = () => {
  createModalVisible.value = true
}

const handleUploadDocument = () => {
  uploadModalVisible.value = true
}

const handleViewDocument = async (doc: Document & { url: string }) => {
  // NOTE: In a real app, you would fetch a temporary URL from the store/API
  // For this example, we use the mock URL directly from the data
  const hide = message.loading('正在准备预览...', 0);
  try {
    // const previewUrl = await documentStore.getPreviewUrl(doc.id);
    // This is a mocked URL for demonstration purposes.
    const previewUrl = doc.url; 
    
    // Check if the file exists before showing the modal
    const response = await fetch(previewUrl);
    if (!response.ok) {
      throw new Error(`文件获取失败: ${response.statusText}`);
    }

    selectedDocument.value = doc;
    selectedDocumentUrl.value = previewUrl;
    previewModalVisible.value = true;
  } catch (error: any) {
    console.error('Failed to get document preview:', error);
    message.error(`无法预览文件: ${error.message}`);
  } finally {
    hide();
  }
}

const handleEditDocument = (doc: Document) => {
  router.push(`/documents/${doc.id}/edit`)
}

const handleDownloadDocument = async (doc: Document) => {
  // This would use the store method in a real app.
  // For now, we link directly to the mock url.
  const link = document.createElement('a');
  link.href = (doc as any).url;
  link.download = doc.name;
  document.body.appendChild(link);
link.click();
  document.body.removeChild(link);
  message.success('文档开始下载');
}

const handleShareDocument = (doc: Document) => {
  const shareUrl = `${window.location.origin}/documents/${doc.id}`
  navigator.clipboard.writeText(shareUrl).then(() => {
    message.success('分享链接已复制到剪贴板')
  }).catch(() => {
    message.error('复制失败，请手动复制链接')
  })
}

const handleDeleteDocument = (doc: Document) => {
  Modal.confirm({
    title: '确认删除',
    content: `确定要删除文档"${doc.name}"吗?`,
    okText: '确定',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      // const result = await documentStore.deleteDocument(doc.id)
      message.success('文档删除成功（模拟）');
      await loadDocuments();
    }
  })
}

const handleCreateSuccess = () => {
  createModalVisible.value = false
  loadDocuments()
}

const handleUploadSuccess = () => {
  uploadModalVisible.value = false
  loadDocuments()
}

// 辅助函数
const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    PDF: 'red',
    DOCX: 'blue',
    WORD: 'blue',
    XLSX: 'green',
    EXCEL: 'green',
    PPT: 'orange',
    PNG: 'purple',
    JPG: 'purple',
    IMAGE: 'purple',
    OTHER: 'default'
  }
  return colors[type] || 'default'
}

const getTypeText = (type: string) => {
  const texts: Record<string, string> = {
    PDF: 'PDF',
    DOCX: 'Word',
    WORD: 'Word',
    XLSX: 'Excel',
    EXCEL: 'Excel',
    PPT: 'PPT',
    PNG: '图片',
    JPG: '图片',
    IMAGE: '图片',
    OTHER: '其他'
  }
  return texts[type] || type
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

const formatFileSize = (size: number) => {
  if (!size) return '-'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(2)} KB`
  return `${(size / 1024 / 1024).toFixed(2)} MB`
}

// 生命周期
onMounted(() => {
  loadDocuments()
})

watch(() => props.projectId, () => {
  loadDocuments()
})
</script>

<style lang="scss" scoped>
.project-document-list {
  .document-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding: 16px;
    background: #fafafa;
    border-radius: 4px;

    .toolbar-left,
    .toolbar-right {
      display: flex;
      gap: 12px;
      align-items: center;
    }
  }

  .document-content {
    min-height: 400px;
  }

  .title-cell {
    display: flex;
    align-items: center;
    gap: 8px;

    .file-icon {
      color: #1890ff;
      font-size: 16px;
    }

    a {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      cursor: pointer;
    }
  }

  .creator-cell {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .grid-view {
    .document-card {
      height: 100%;

      .document-cover {
        height: 120px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);

        .document-icon {
          font-size: 48px;
          color: white;
        }
      }

      .document-meta {
        .document-info {
          display: flex;
          justify-content: space-between;
          margin-top: 8px;
          font-size: 12px;
          color: #8c8c8c;
        }
      }
    }
  }
}
</style>
