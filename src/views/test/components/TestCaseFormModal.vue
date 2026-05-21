<template>
  <a-modal
    :open="visible"
    :title="isEdit ? '编辑测试用例' : '创建测试用例'"
    width="900px"
    :confirm-loading="submitting"
    @ok="handleSubmit"
    @cancel="handleCancel"
  >
    <a-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 20 }"
    >
      <a-form-item label="标题" name="title">
        <a-input
          v-model:value="formData.title"
          placeholder="请输入测试用例标题"
          :max-length="200"
        />
      </a-form-item>

      <a-form-item label="描述" name="description">
        <a-textarea
          v-model:value="formData.description"
          placeholder="请输入测试用例描述"
          :rows="3"
          :max-length="1000"
        />
      </a-form-item>

      <a-row>
        <a-col :span="12">
          <a-form-item label="类型" name="type" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
            <a-select v-model:value="formData.type" placeholder="选择类型">
              <a-select-option value="FUNCTIONAL">功能测试</a-select-option>
              <a-select-option value="PERFORMANCE">性能测试</a-select-option>
              <a-select-option value="SECURITY">安全测试</a-select-option>
              <a-select-option value="INTEGRATION">集成测试</a-select-option>
              <a-select-option value="UNIT">单元测试</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="优先级" name="priority" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
            <a-select v-model:value="formData.priority" placeholder="选择优先级">
              <a-select-option value="CRITICAL">紧急</a-select-option>
              <a-select-option value="HIGH">高</a-select-option>
              <a-select-option value="MEDIUM">中</a-select-option>
              <a-select-option value="LOW">低</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <a-row>
        <a-col :span="12">
          <a-form-item label="项目" name="projectId" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
            <a-select
              v-model:value="formData.projectId"
              placeholder="选择项目"
              @change="handleProjectChange"
            >
              <a-select-option :value="1">示例项目</a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
        <a-col :span="12">
          <a-form-item label="模块" name="moduleId" :label-col="{ span: 8 }" :wrapper-col="{ span: 16 }">
            <a-select
              v-model:value="formData.moduleId"
              placeholder="选择模块"
              allow-clear
            >
              <a-select-option
                v-for="module in modules"
                :key="module.id"
                :value="module.id"
              >
                {{ module.name }}
              </a-select-option>
            </a-select>
          </a-form-item>
        </a-col>
      </a-row>

      <a-form-item label="执行人" name="assigneeId">
        <a-select
          v-model:value="formData.assigneeId"
          placeholder="选择执行人"
          allow-clear
          show-search
          :filter-option="filterOption"
        >
          <a-select-option :value="1">张三</a-select-option>
          <a-select-option :value="2">李四</a-select-option>
        </a-select>
      </a-form-item>

      <a-form-item label="前置条件">
        <a-textarea
          v-model:value="formData.preconditions"
          placeholder="请输入前置条件"
          :rows="2"
          :max-length="500"
        />
      </a-form-item>

      <a-form-item label="测试步骤" required>
        <div class="test-steps">
          <TransitionGroup name="step-list">
            <div
              v-for="(step, index) in formData.steps"
              :key="index"
              class="test-step-item"
              :class="{ 'is-dragging': draggedIndex === index }"
              :data-step-index="index"
              @dragstart="handleStepDragStart($event, index)"
              @dragover.prevent="handleStepDragOver($event, index)"
              @dragend="handleStepDragEnd"
              @drop.prevent="handleStepDrop($event, index)"
            >
              <!-- Step Number Badge & Drag Handle -->
              <div class="step-header">
                <div class="step-info">
                  <div
                    class="step-drag-handle"
                    title="拖拽排序"
                    @mouseup="activeStepIndex = index"
                  >
                    <HolderOutlined />
                  </div>
                  <div class="step-badge">
                    <span class="step-badge-number">{{ index + 1 }}</span>
                    <span class="step-badge-label">步骤</span>
                  </div>
                </div>
                <div class="step-actions">
                  <a-space>
                    <a-tooltip title="上移" :open="index === 0 ? false : undefined">
                      <a-button
                        type="text"
                        size="small"
                        :disabled="index === 0"
                        @click="moveStepUp(index)"
                      >
                        <template #icon><UpOutlined /></template>
                      </a-button>
                    </a-tooltip>
                    <a-tooltip title="下移" :open="index === formData.steps.length - 1 ? false : undefined">
                      <a-button
                        type="text"
                        size="small"
                        :disabled="index === formData.steps.length - 1"
                        @click="moveStepDown(index)"
                      >
                        <template #icon><DownOutlined /></template>
                      </a-button>
                    </a-tooltip>
                    <a-popconfirm
                      title="确定删除此步骤?"
                      ok-text="确定"
                      cancel-text="取消"
                      :disabled="formData.steps.length === 1"
                      @confirm="removeStep(index)"
                    >
                      <a-tooltip title="删除步骤" :open="formData.steps.length === 1 ? false : undefined">
                        <a-button
                          type="text"
                          size="small"
                          danger
                          :disabled="formData.steps.length === 1"
                        >
                          <template #icon><DeleteOutlined /></template>
                        </a-button>
                      </a-tooltip>
                    </a-popconfirm>
                  </a-space>
                </div>
              </div>

              <!-- Step Content -->
              <div class="step-content">
                <!-- Operation Description -->
                <div class="step-field">
                  <div class="step-field-label">
                    <AimOutlined class="field-icon" />
                    <span>操作描述</span>
                  </div>
                  <a-input
                    v-model:value="step.description"
                    placeholder="输入步骤操作描述..."
                    :max-length="500"
                    show-count
                    @focus="activeStepIndex = index"
                  />
                </div>

                <!-- Expected Result -->
                <div class="step-field">
                  <div class="step-field-label">
                    <CheckCircleOutlined class="field-icon expected" />
                    <span>预期结果</span>
                  </div>
                  <a-input
                    v-model:value="step.expectedResult"
                    placeholder="输入预期结果..."
                    :max-length="500"
                    show-count
                    @focus="activeStepIndex = index"
                  />
                </div>

                <!-- Screenshots -->
                <div
                  class="step-screenshots"
                  @focus="activeStepIndex = index"
                >
                  <div class="screenshots-header">
                    <div class="step-field-label">
                      <CameraOutlined class="field-icon" />
                      <span>截图</span>
                      <span v-if="step.screenshots?.length" class="screenshots-count">
                        ({{ step.screenshots.length }})
                      </span>
                    </div>
                  </div>

                  <!-- Screenshot Grid -->
                  <div v-if="step.screenshots && step.screenshots.length > 0" class="screenshot-grid">
                    <div
                      v-for="(screenshot, imgIndex) in step.screenshots"
                      :key="imgIndex"
                      class="screenshot-item"
                    >
                      <img :src="screenshot.thumbnailUrl || screenshot.url" alt="截图" />
                      <div class="screenshot-overlay">
                        <a-button
                          type="text"
                          size="small"
                          class="screenshot-preview-btn"
                          @click="openScreenshotPreview(step.screenshots, imgIndex)"
                        >
                          <template #icon><EyeOutlined /></template>
                        </a-button>
                        <a-popconfirm
                          title="确定删除此截图?"
                          ok-text="确定"
                          cancel-text="取消"
                          @confirm="removeScreenshot(index, imgIndex)"
                        >
                          <a-button
                            type="text"
                            size="small"
                            danger
                            class="screenshot-delete-btn"
                          >
                            <template #icon><DeleteOutlined /></template>
                          </a-button>
                        </a-popconfirm>
                      </div>
                    </div>
                  </div>

                  <!-- Upload Area -->
                  <div
                    class="screenshot-upload-area"
                    :class="{ 'is-active': activeStepIndex === index }"
                    @dragover.prevent="handleScreenshotDragOver"
                    @dragleave="handleScreenshotDragLeave"
                    @drop.prevent="(e) => handleScreenshotDrop(e, index)"
                  >
                    <a-upload
                      :show-upload-list="false"
                      :before-upload="(file: File) => handleScreenshotUpload(file, index)"
                      accept="image/*"
                      multiple
                    >
                      <div class="upload-content">
                        <CloudUploadOutlined class="upload-icon" />
                        <span class="upload-text">
                          {{ activeStepIndex === index ? '拖拽图片到此处或点击上传' : '点击上传截图' }}
                        </span>
                        <span class="upload-hint">支持 Ctrl+V 粘贴截图</span>
                      </div>
                    </a-upload>
                  </div>
                </div>
              </div>
            </div>
          </TransitionGroup>

          <!-- Add Step Button -->
          <div class="add-step-wrapper">
            <a-button type="dashed" block class="add-step-btn" @click="addStep">
              <template #icon><PlusOutlined /></template>
              添加测试步骤
            </a-button>
            <span class="steps-count">共 {{ formData.steps.length }} 个步骤</span>
          </div>
        </div>
      </a-form-item>

      <a-form-item label="测试数据">
        <a-textarea
          v-model:value="formData.testData"
          placeholder="请输入测试数据"
          :rows="2"
          :max-length="1000"
        />
      </a-form-item>

      <a-form-item label="标签">
        <a-select
          v-model:value="formData.tags"
          mode="tags"
          placeholder="添加标签"
          :max-tag-count="5"
        >
          <a-select-option v-for="tag in tags" :key="tag" :value="tag">
            {{ tag }}
          </a-select-option>
        </a-select>
      </a-form-item>
    </a-form>
  </a-modal>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useTestStore } from '@/stores/modules/test'
import { storeToRefs } from 'pinia'
import type { TestCase, TestCaseFormData, TestCaseType, TestCasePriority } from '@/types/test'
import type { Rule } from 'ant-design-vue/es/form'
import { message } from 'ant-design-vue'
import {
  PlusOutlined,
  DeleteOutlined,
  UpOutlined,
  DownOutlined,
  CameraOutlined,
  HolderOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  CloudUploadOutlined,
  AimOutlined
} from '@ant-design/icons-vue'

const activeStepIndex = ref<number | null>(null)
const draggedIndex = ref<number | null>(null)

const handlePaste = (e: ClipboardEvent) => {
  const items = e.clipboardData?.items
  if (!items) return
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile()
      if (file && activeStepIndex.value !== null) {
        handleScreenshotUpload(file, activeStepIndex.value)
      }
      break
    }
  }
}

const handleDrop = (e: DragEvent) => {
  e.preventDefault()
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return
  for (const file of files) {
    if (file.type.startsWith('image/') && activeStepIndex.value !== null) {
      handleScreenshotUpload(file, activeStepIndex.value)
    }
  }
}

const handleDragOver = (e: DragEvent) => {
  e.preventDefault()
}

const handleStepDragStart = (e: DragEvent, index: number) => {
  draggedIndex.value = index
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(index))
  }
}

const handleStepDragOver = (e: DragEvent, index: number) => {
  if (draggedIndex.value === null || draggedIndex.value === index) return
  e.preventDefault()
}

const handleStepDrop = (e: DragEvent, dropIndex: number) => {
  e.preventDefault()
  if (draggedIndex.value === null || draggedIndex.value === dropIndex) return

  const steps = formData.value.steps
  const [draggedItem] = steps.splice(draggedIndex.value, 1)
  if (draggedItem) {
    steps.splice(dropIndex, 0, draggedItem)
  }

  // Update step numbers
  steps.forEach((step, idx) => {
    step.stepNumber = idx + 1
  })

  draggedIndex.value = null
}

const handleStepDragEnd = () => {
  draggedIndex.value = null
}

const handleScreenshotDragOver = (e: DragEvent) => {
  e.preventDefault()
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy'
  }
}

const handleScreenshotDragLeave = (e: DragEvent) => {
  e.preventDefault()
}

const handleScreenshotDrop = (e: DragEvent, stepIndex: number) => {
  e.preventDefault()
  e.stopPropagation()
  const files = e.dataTransfer?.files
  if (!files || files.length === 0) return
  for (const file of files) {
    if (file.type.startsWith('image/')) {
      handleScreenshotUpload(file, stepIndex)
    }
  }
}

const openScreenshotPreview = (screenshots: any[], index: number) => {
  // Could implement a custom preview modal here
  console.log('Preview screenshot at index:', index)
}

const TestCaseTypeValue = {
  FUNCTIONAL: 'FUNCTIONAL' as TestCaseType
}

const TestCasePriorityValue = {
  MEDIUM: 'MEDIUM' as TestCasePriority
}

interface Props {
  visible: boolean
  testCase?: TestCase | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'update:visible': [value: boolean]
  'success': []
}>()

const testStore = useTestStore()
const { modules, tags } = storeToRefs(testStore)

const formRef = ref()
const submitting = ref(false)

const isEdit = computed(() => !!props.testCase)

const formData = ref<TestCaseFormData>({
  title: '',
  description: '',
  type: TestCaseTypeValue.FUNCTIONAL,
  priority: TestCasePriorityValue.MEDIUM,
  projectId: 1,
  moduleId: undefined,
  preconditions: '',
  steps: [
    {
      stepNumber: 1,
      description: '',
      expectedResult: ''
    }
  ],
  testData: '',
  assigneeId: undefined,
  tags: []
})

const rules: Record<string, Rule[]> = {
  title: [
    { required: true, message: '请输入标题', trigger: 'blur' },
    { min: 5, max: 200, message: '标题长度在 5 到 200 个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入描述', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择类型', trigger: 'change' }
  ],
  priority: [
    { required: true, message: '请选择优先级', trigger: 'change' }
  ],
  projectId: [
    { required: true, message: '请选择项目', trigger: 'change' }
  ]
}

const addStep = () => {
  formData.value.steps.push({
    stepNumber: formData.value.steps.length + 1,
    description: '',
    expectedResult: '',
    screenshots: []
  })
}

const removeStep = (index: number) => {
  formData.value.steps.splice(index, 1)
  formData.value.steps.forEach((step, idx) => {
    step.stepNumber = idx + 1
  })
}

const handleScreenshotUpload = (file: File, stepIndex: number) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('只能上传图片文件！')
    return false
  }
  const reader = new FileReader()
  reader.onload = (e) => {
    const step = formData.value.steps[stepIndex]
    if (!step) return
    if (!step.screenshots) {
      step.screenshots = []
    }
    step.screenshots.push({
      id: Date.now(),
      stepId: step.stepNumber || 0,
      fileName: file.name,
      fileSize: file.size,
      mimeType: file.type,
      url: e.target?.result as string,
      thumbnailUrl: e.target?.result as string,
      capturedAt: new Date().toISOString()
    })
  }
  reader.readAsDataURL(file)
  return false
}

const removeScreenshot = (stepIndex: number, screenshotIndex: number) => {
  const step = formData.value.steps[stepIndex]
  if (step && step.screenshots) {
    step.screenshots.splice(screenshotIndex, 1)
  }
}

const moveStepUp = (index: number) => {
  if (index === 0) return
  const steps = formData.value.steps
  const temp = steps[index]
  steps[index] = steps[index - 1]!
  steps[index - 1] = temp!
  steps.forEach((step, idx) => {
    step.stepNumber = idx + 1
  })
}

const moveStepDown = (index: number) => {
  const steps = formData.value.steps
  if (index === steps.length - 1) return
  const temp = steps[index]
  steps[index] = steps[index + 1]!
  steps[index + 1] = temp!
  steps.forEach((step, idx) => {
    step.stepNumber = idx + 1
  })
}

const handleProjectChange = async (projectId: number) => {
  formData.value.moduleId = undefined
  try {
    await testStore.fetchModules(projectId)
  } catch (error) {
    console.error('Fetch modules failed:', error)
  }
}

const filterOption = (input: string, option: any) => {
  return option.children[0].children.toLowerCase().indexOf(input.toLowerCase()) >= 0
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    submitting.value = true

    let result
    if (isEdit.value && props.testCase) {
      result = await testStore.updateTestCase(props.testCase.id, formData.value)
    } else {
      result = await testStore.createTestCase(formData.value)
    }

    if (result.success) {
      message.success(isEdit.value ? '测试用例更新成功' : '测试用例创建成功')
      emit('success')
    } else {
      message.error(result.error)
    }
  } catch (error) {
    console.error('Submit failed:', error)
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  emit('update:visible', false)
}

const resetForm = () => {
  formData.value = {
    title: '',
    description: '',
    type: TestCaseTypeValue.FUNCTIONAL,
    priority: TestCasePriorityValue.MEDIUM,
    projectId: 1,
    moduleId: undefined,
    preconditions: '',
    steps: [
      {
        stepNumber: 1,
        description: '',
        expectedResult: ''
      }
    ],
    testData: '',
    assigneeId: undefined,
    tags: []
  }
  formRef.value?.clearValidate()
}

watch(
  () => props.visible,
  (val) => {
    if (val) {
      if (props.testCase) {
        formData.value = {
          title: props.testCase.title,
          description: props.testCase.description,
          type: props.testCase.type,
          priority: props.testCase.priority,
          projectId: props.testCase.projectId,
          moduleId: props.testCase.moduleId,
          preconditions: props.testCase.preconditions,
          steps: props.testCase.steps.map(s => ({
            stepNumber: s.stepNumber,
            description: s.description,
            expectedResult: s.expectedResult,
            screenshots: s.screenshots || []
          })),
          testData: props.testCase.testData,
          assigneeId: props.testCase.assignee?.id,
          tags: props.testCase.tags
        }
        if (props.testCase.projectId) {
          testStore.fetchModules(props.testCase.projectId)
        }
      } else {
        resetForm()
      }
      testStore.fetchTags()
    }
  }
)

onMounted(() => {
  document.addEventListener('paste', handlePaste)
  document.addEventListener('drop', handleDrop)
  document.addEventListener('dragover', handleDragOver)
})

onUnmounted(() => {
  document.removeEventListener('paste', handlePaste)
  document.removeEventListener('drop', handleDrop)
  document.removeEventListener('dragover', handleDragOver)
})
</script>

<style scoped lang="scss">
.test-steps {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.test-step-item {
  position: relative;
  background: var(--surface-container-low, #171c20);
  border: 1px solid var(--outline-variant, #3e4850);
  border-radius: 12px;
  padding: 16px;
  transition: all 0.25s ease;

  &:hover {
    border-color: var(--accent-secondary, #06b6d4);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  }

  &.is-dragging {
    opacity: 0.6;
    border-style: dashed;
    border-color: var(--accent-secondary, #06b6d4);
    background: var(--surface-container-high, #252b2f);
  }

  .step-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;

    .step-info {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .step-drag-handle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 28px;
      height: 28px;
      color: var(--text-tertiary, #94a3b8);
      cursor: grab;
      border-radius: 6px;
      transition: all 0.2s;

      &:hover {
        color: var(--accent-secondary, #06b6d4);
        background: var(--surface-container-high, #252b2f);
      }

      &:active {
        cursor: grabbing;
      }
    }

    .step-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      background: linear-gradient(135deg, var(--accent-secondary, #06b6d4) 0%, var(--accent-primary, #22c55e) 100%);
      border-radius: 20px;
      color: white;

      .step-badge-number {
        font-size: 16px;
        font-weight: 700;
      }

      .step-badge-label {
        font-size: 12px;
        opacity: 0.9;
      }
    }
  }

  .step-content {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .step-field {
    .step-field-label {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
      font-size: 13px;
      font-weight: 500;
      color: var(--text-secondary, #cbd5e1);

      .field-icon {
        font-size: 14px;
        color: var(--text-tertiary, #94a3b8);

        &.expected {
          color: var(--accent-success, #22c55e);
        }
      }
    }
  }

  .step-screenshots {
    .screenshots-header {
      margin-bottom: 12px;

      .screenshots-count {
        color: var(--text-tertiary, #94a3b8);
        font-weight: 400;
      }
    }
  }

  .screenshot-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(90px, 1fr));
    gap: 10px;
    margin-bottom: 12px;
  }

  .screenshot-item {
    position: relative;
    aspect-ratio: 16 / 9;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid var(--outline-variant, #3e4850);
    background: var(--surface-container-low, #171c20);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .screenshot-overlay {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background: rgba(0, 0, 0, 0.5);
      opacity: 0;
      transition: opacity 0.2s;

      &:hover {
        opacity: 1;
      }
    }

    .screenshot-preview-btn,
    .screenshot-delete-btn {
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.15) !important;
      border-radius: 6px;
      color: white !important;

      &:hover {
        background: rgba(255, 255, 255, 0.25) !important;
      }
    }

    .screenshot-delete-btn:hover {
      background: var(--accent-error, #ec4899) !important;
    }
  }

  .screenshot-upload-area {
    border: 2px dashed var(--outline-variant, #3e4850);
    border-radius: 8px;
    padding: 20px;
    text-align: center;
    transition: all 0.2s;
    cursor: pointer;

    &:hover,
    &.is-active {
      border-color: var(--accent-secondary, #06b6d4);
      background: rgba(6, 182, 212, 0.05);
    }

    &.is-active {
      border-style: solid;
    }

    .upload-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      pointer-events: none;

      .upload-icon {
        font-size: 28px;
        color: var(--text-tertiary, #94a3b8);
      }

      .upload-text {
        font-size: 13px;
        color: var(--text-secondary, #cbd5e1);
      }

      .upload-hint {
        font-size: 11px;
        color: var(--text-tertiary, #94a3b8);
      }
    }
  }

  .add-step-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin-top: 8px;

    .add-step-btn {
      height: 44px;
      font-size: 14px;
      border-radius: 10px;
      border-color: var(--outline-variant, #3e4850);
      color: var(--text-secondary, #cbd5e1);

      &:hover {
        border-color: var(--accent-secondary, #06b6d4);
        color: var(--accent-secondary, #06b6d4);
      }
    }

    .steps-count {
      font-size: 12px;
      color: var(--text-tertiary, #94a3b8);
    }
  }
}

// ============================================
// Test Steps Section - Modern Card Design
// ============================================

:deep(.test-steps) {
  display: flex;
  flex-direction: column;
  gap: 16px;

  .test-step-item {
    background: var(--surface-container-low, #f8fafc);
    border: 1px solid var(--outline-variant, #e2e8f0);
    border-radius: 16px;
    padding: 20px;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 4px;
      height: 100%;
      background: linear-gradient(180deg, #06b6d4 0%, #8b5cf6 100%);
      opacity: 0;
      transition: opacity 0.25s;
    }

    &:hover {
      border-color: #06b6d4;
      box-shadow: 0 4px 20px rgba(6, 182, 212, 0.1);
      transform: translateY(-1px);

      &::before {
        opacity: 1;
      }
    }

    &.is-dragging {
      opacity: 0.6;
      border-style: dashed;
      border-color: #8b5cf6;
    }

    // Step Header
    .step-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px dashed var(--outline-variant, #e2e8f0);

      .step-info {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .step-drag-handle {
        cursor: grab;
        padding: 6px;
        border-radius: 8px;
        color: var(--text-tertiary, #94a3b8);
        transition: all 0.2s;

        &:hover {
          background: var(--surface-container-hover, #e2e8f0);
          color: var(--text-secondary, #64748b);
        }

        &:active {
          cursor: grabbing;
        }
      }

      .step-badge {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 12px 4px 8px;
        background: linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%);
        border-radius: 20px;
        color: white;

        .step-badge-number {
          font-weight: 700;
          font-size: 16px;
        }

        .step-badge-label {
          font-size: 12px;
          opacity: 0.9;
        }
      }

      .step-actions {
        .ant-space {
          gap: 4px;
        }

        .ant-btn-text {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          color: var(--text-tertiary, #94a3b8);

          &:hover:not(:disabled) {
            background: var(--surface-container-hover, #e2e8f0);
            color: var(--text-primary, #1e293b);
          }

          &:disabled {
            opacity: 0.3;
          }
        }
      }
    }

    // Step Content
    .step-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    // Step Fields
    .step-field {
      .step-field-label {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 8px;
        font-size: 13px;
        font-weight: 600;
        color: var(--text-secondary, #64748b);

        .field-icon {
          font-size: 14px;
          color: #06b6d4;

          &.expected {
            color: #10b981;
          }
        }
      }

      :deep(.ant-input) {
        border-radius: 10px;
        padding: 12px 14px;
        font-size: 14px;
        border-color: var(--outline-variant, #e2e8f0);
        background: white;
        transition: all 0.2s;

        &:hover {
          border-color: #06b6d4;
        }

        &:focus {
          border-color: #06b6d4;
          box-shadow: 0 0 0 3px rgba(6, 182, 212, 0.15);
        }
      }
    }

    // Screenshots Section
    .step-screenshots {
      background: var(--surface-container, white);
      border-radius: 12px;
      padding: 16px;
      border: 1px dashed var(--outline-variant, #e2e8f0);
      transition: all 0.2s;

      &:hover {
        border-color: #06b6d4;
        background: rgba(6, 182, 212, 0.02);
      }

      .screenshots-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .step-field-label {
          margin-bottom: 0;
        }

        .screenshots-count {
          font-size: 12px;
          color: #8b5cf6;
          font-weight: 600;
        }
      }

      .screenshot-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        gap: 12px;
        margin-bottom: 12px;
      }

      .screenshot-item {
        position: relative;
        aspect-ratio: 16 / 10;
        border-radius: 10px;
        overflow: hidden;
        border: 2px solid transparent;
        transition: all 0.2s;

        &:hover {
          border-color: #06b6d4;
          transform: scale(1.02);

          .screenshot-overlay {
            opacity: 1;
          }
        }

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .screenshot-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, rgba(0, 0, 0, 0.6) 0%, rgba(0, 0, 0, 0.4) 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          opacity: 0;
          transition: opacity 0.2s;

          .ant-btn-text {
            color: white;
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.2);

            &:hover {
              background: rgba(255, 255, 255, 0.3);
            }
          }
        }
      }

      // Upload Area
      .screenshot-upload-area {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 16px;
        border: 2px dashed var(--outline-variant, #e2e8f0);
        border-radius: 10px;
        transition: all 0.2s;
        cursor: pointer;

        &:hover, &.is-active {
          border-color: #06b6d4;
          background: rgba(6, 182, 212, 0.05);
        }

        &.is-active {
          border-style: solid;
        }

        .ant-btn {
          border-radius: 20px;
          height: 36px;
          padding: 0 20px;
          background: linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%);
          border: none;
          color: white;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(6, 182, 212, 0.3);

          &:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 16px rgba(6, 182, 212, 0.4);
          }
        }

        .upload-hint {
          font-size: 12px;
          color: var(--text-tertiary, #94a3b8);
        }
      }
    }
  }

  // Add Step Button
  .add-step-btn {
    height: 52px;
    border-radius: 14px;
    border: 2px dashed var(--outline-variant, #e2e8f0);
    background: transparent;
    font-weight: 600;
    color: var(--text-tertiary, #94a3b8);
    transition: all 0.25s;

    &:hover {
      border-color: #06b6d4;
      color: #06b6d4;
      background: rgba(6, 182, 212, 0.05);
    }

    .steps-count {
      margin-left: 8px;
      padding-left: 8px;
      border-left: 1px solid var(--outline-variant, #e2e8f0);
    }
  }
}
</style>
