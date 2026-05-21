<template>
  <div class="document-preview-wrapper">
    <div v-if="loading" class="preview-placeholder">
      <a-spin size="large" />
      <p>正在加载预览...</p>
    </div>
    <div v-else-if="error" class="preview-placeholder">
      <a-alert
        type="error"
        message="预览加载失败"
        :description="error"
        show-icon
      />
    </div>
    <div v-else-if="unsupported" class="preview-placeholder">
       <a-alert
        type="warning"
        message="不支持的预览文件格式"
        description="该文件格式不支持在线预览，您可以尝试下载后查看。"
        show-icon
      />
      <a-button type="primary" :href="fileUrl" target="_blank" download class="download-button">
        <template #icon><DownloadOutlined /></template>
        下载文件
      </a-button>
    </div>
    <div v-else class="preview-content">
      <vue-pdf-embed
        v-if="fileType === 'pdf'"
        :source="fileUrl"
        class="preview-pdf"
      />
      <div
        v-else-if="fileType === 'docx'"
        ref="docxContainer"
        class="preview-docx"
      ></div>
      <div
        v-else-if="fileType === 'xlsx'"
        ref="xlsxContainer"
        class="preview-xlsx"
      ></div>
      <img
        v-else-if="isImage"
        :src="fileUrl"
        class="preview-image"
        alt="Image preview"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, nextTick } from 'vue';
import { Alert as AAlert, Spin as ASpin, Button as AButton } from 'ant-design-vue';
import { DownloadOutlined } from '@ant-design/icons-vue';
import VuePdfEmbed from 'vue-pdf-embed';
import { renderAsync } from 'docx-preview';
import * as XLSX from 'xlsx';

const props = defineProps<{
  fileUrl: string;
  fileName: string;
}>();

const loading = ref(true);
const error = ref<string | null>(null);
const unsupported = ref(false);
const fileType = ref('');
const isImage = ref(false);

const docxContainer = ref<HTMLDivElement | null>(null);
const xlsxContainer = ref<HTMLDivElement | null>(null);

const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'svg'];

const getFileType = (name: string) => {
  const extension = name.split('.').pop()?.toLowerCase() || '';
  if (imageExtensions.includes(extension)) {
    isImage.value = true;
    return 'image';
  }
  isImage.value = false;
  return extension;
};

const renderDocument = async () => {
  loading.value = true;
  error.value = null;
  unsupported.value = false;
  fileType.value = getFileType(props.fileName);

  try {
    if (!props.fileUrl) {
      throw new Error('文件URL无效');
    }

    if (fileType.value === 'image' || fileType.value === 'pdf') {
       // Images and PDFs are handled directly by their respective components
    } else if (fileType.value === 'docx') {
      await nextTick();
      if (docxContainer.value) {
        const response = await fetch(props.fileUrl);
        if (!response.ok) throw new Error('下载DOCX文件失败');
        const fileBlob = await response.blob();
        await renderAsync(fileBlob, docxContainer.value);
      }
    } else if (fileType.value === 'xlsx') {
      await nextTick();
      if (xlsxContainer.value) {
        const response = await fetch(props.fileUrl);
        if (!response.ok) throw new Error('下载XLSX文件失败');
        const arrayBuffer = await response.arrayBuffer();
        const data = new Uint8Array(arrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const html = XLSX.utils.sheet_to_html(worksheet);
        xlsxContainer.value.innerHTML = html;
      }
    } else {
      unsupported.value = true;
    }
  } catch (e: any) {
    console.error('Error rendering document:', e);
    error.value = e.message || '加载文档时发生未知错误。';
  } finally {
    loading.value = false;
  }
};

watch(() => [props.fileUrl, props.fileName], renderDocument, { immediate: true });

</script>

<style lang="scss">
.document-preview-wrapper {
  width: 100%;
  height: 100%;
  background-color: #f0f2f5;
  overflow: auto;
}

.preview-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 24px;
  text-align: center;

  .download-button {
    margin-top: 24px;
  }
}

.preview-content {
  width: 100%;
  height: 100%;
}

.preview-pdf {
  width: 100%;
  height: 100%;
  overflow-y: auto;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  display: block;
  margin: auto;
}

.preview-docx,
.preview-xlsx {
  padding: 24px;
  background-color: white;
}

// Styles for docx-preview
.docx-wrapper {
  background-color: white;
  padding: 20px;
  margin: 0 auto;
}

// Styles for xlsx html output
.preview-xlsx {
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 12px;
  }
  th, td {
    border: 1px solid #ddd;
    padding: 8px;
  }
  th {
    background-color: #f2f2f2;
    text-align: left;
  }
}
</style>
