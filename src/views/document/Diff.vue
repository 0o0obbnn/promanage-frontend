<template>
  <div class="document-diff-view">
    <!-- Header tactical deck -->
    <div class="tactical-deck">
      <div class="deck-left">
        <a-button class="btn-back" @click="handleBack">
          <ArrowLeftOutlined />
          BACK_TO_DETAIL
        </a-button>
        <div class="doc-title-section">
          <h2 class="doc-title">{{ docName }}</h2>
          <span class="cyber-badge">VERSION_DIFF_ENGINE</span>
        </div>
      </div>
      <div class="deck-right">
        <!-- Stats summary -->
        <div v-if="diffLines.length > 0" class="diff-stats-summary">
          <div class="stat-item added">
            <span class="stat-label">ADDITIONS</span>
            <span class="stat-val">+{{ additionsCount }}</span>
          </div>
          <div class="stat-item removed">
            <span class="stat-label">DELETIONS</span>
            <span class="stat-val">-{{ deletionsCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Selectors Card -->
    <div class="glass-card-cyber selectors-card">
      <div class="selector-row">
        <div class="selector-col">
          <span class="control-label">SOURCE_VERSION (LEFT)</span>
          <a-select
            v-model:value="fromVersionId"
            class="cyber-select"
            :options="versionOptions"
            :loading="loadingVersions"
            placeholder="选择对比源版本"
            @change="handleVersionChange"
          />
        </div>
        <div class="compare-icon">
          <SwapOutlined />
        </div>
        <div class="selector-col">
          <span class="control-label">TARGET_VERSION (RIGHT)</span>
          <a-select
            v-model:value="toVersionId"
            class="cyber-select"
            :options="versionOptions"
            :loading="loadingVersions"
            placeholder="选择对比目标版本"
            @change="handleVersionChange"
          />
        </div>
      </div>
    </div>

    <!-- Main Diff Console -->
    <div class="diff-console-container glass-card-cyber">
      <a-spin :spinning="loadingDiff">
        <!-- Pane Headers -->
        <div class="diff-header-row">
          <div class="header-pane left-header">
            <span class="version-label">FROM: v{{ fromVersionNum }}</span>
            <span v-if="fromVersionAuthor" class="author-label">BY: {{ fromVersionAuthor }}</span>
          </div>
          <div class="header-pane right-header">
            <span class="version-label">TO: v{{ toVersionNum }}</span>
            <span v-if="toVersionAuthor" class="author-label">BY: {{ toVersionAuthor }}</span>
          </div>
        </div>

        <div class="diff-body">
          <div v-if="diffLines.length === 0 && !loadingDiff" class="empty-diff">
            <div class="cyber-alert">NO_DIFFERENCE_DETECTED_OR_EMPTY</div>
          </div>
          <div v-else class="diff-lines-grid">
            <div
              v-for="(line, index) in diffLines"
              :key="index"
              class="diff-row"
            >
              <!-- Left Side (Old) -->
              <div
                class="diff-cell left-cell"
                :class="line.left.type"
              >
                <div class="line-num">{{ line.left.lineNum || '' }}</div>
                <div class="line-content">{{ line.left.content }}</div>
              </div>

              <!-- Right Side (New) -->
              <div
                class="diff-cell right-cell"
                :class="line.right.type"
              >
                <div class="line-num">{{ line.right.lineNum || '' }}</div>
                <div class="line-content">{{ line.right.content }}</div>
              </div>
            </div>
          </div>
        </div>
      </a-spin>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeftOutlined, SwapOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import {
  getDocumentDetail,
  getDocumentVersions,
  diffDocumentVersions
} from '@/api/modules/document'
import { computeLineDiff } from '@/utils/diff'
import type { DocumentVersion } from '@/types/document'
import type { AlignedDiffResult } from '@/utils/diff'

const route = useRoute()
const router = useRouter()

const documentId = computed(() => Number(route.params.id))
const docName = ref('加载中...')

const versions = ref<DocumentVersion[]>([])
const fromVersionId = ref<number | null>(null)
const toVersionId = ref<number | null>(null)

const fromContent = ref('')
const toContent = ref('')

const loadingVersions = ref(false)
const loadingDiff = ref(false)

// Select options
const versionOptions = computed(() => {
  return versions.value.map(v => ({
    value: v.id,
    label: `v${v.version} - ${v.title} (${v.author.name})`
  }))
})

// Current selected version metadata
const fromVersionObj = computed(() => versions.value.find(v => v.id === fromVersionId.value))
const toVersionObj = computed(() => versions.value.find(v => v.id === toVersionId.value))

const fromVersionNum = computed(() => fromVersionObj.value?.version || '')
const fromVersionAuthor = computed(() => fromVersionObj.value?.author.name || '')
const toVersionNum = computed(() => toVersionObj.value?.version || '')
const toVersionAuthor = computed(() => toVersionObj.value?.author.name || '')

// Compute aligned line differences
const diffLines = computed<AlignedDiffResult[]>(() => {
  return computeLineDiff(fromContent.value, toContent.value)
})

// Additions/Deletions counts
const additionsCount = computed(() => {
  return diffLines.value.filter(line => line.right.type === 'added').length
})

const deletionsCount = computed(() => {
  return diffLines.value.filter(line => line.left.type === 'removed').length
})

const handleBack = () => {
  router.push(`/documents/${documentId.value}`)
}

const fetchDiff = async () => {
  if (fromVersionId.value === null || toVersionId.value === null) return
  loadingDiff.value = true
  try {
    const res = await diffDocumentVersions(documentId.value, fromVersionId.value, toVersionId.value)
    if (res) {
      fromContent.value = res.fromContent || ''
      toContent.value = res.toContent || ''
    }
  } catch (error) {
    console.error('Fetch version diff failed:', error)
    message.error('获取版本差异失败')
  } finally {
    loadingDiff.value = false
  }
}

const handleVersionChange = () => {
  fetchDiff()
}

onMounted(async () => {
  if (!documentId.value) {
    message.error('无效的文档ID')
    return
  }

  // Fetch document details
  try {
    const doc = await getDocumentDetail(documentId.value)
    if (doc) {
      docName.value = doc.name
    }
  } catch (error) {
    console.error('Fetch document detail failed:', error)
  }

  // Fetch versions
  loadingVersions.value = true
  try {
    const verList = await getDocumentVersions(documentId.value)
    versions.value = verList || []

    if (versions.value.length >= 2) {
      // By default, set left side to standard second-to-last and right to last (newest)
      // Usually, versions array comes from oldest to newest or vice versa.
      // Let's sort versions by id ascending just to be safe
      const sorted = [...versions.value].sort((a, b) => a.id - b.id)
      const prevVer = sorted[sorted.length - 2]
      const lastVer = sorted[sorted.length - 1]
      if (prevVer && lastVer) {
        fromVersionId.value = prevVer.id
        toVersionId.value = lastVer.id
      }
    } else if (versions.value.length === 1) {
      const firstVer = versions.value[0]
      if (firstVer) {
        fromVersionId.value = firstVer.id
        toVersionId.value = firstVer.id
      }
    }

    await fetchDiff()
  } catch (error) {
    console.error('Fetch document versions failed:', error)
    message.error('获取文档版本列表失败')
  } finally {
    loadingVersions.value = false
  }
})
</script>

<style scoped lang="scss">
.document-diff-view {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  padding: var(--space-md) 0;
}

.tactical-deck {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--outline-variant);
  padding-bottom: var(--space-md);

  .deck-left {
    display: flex;
    align-items: center;
    gap: var(--space-lg);

    .btn-back {
      background: transparent;
      border: 1px solid var(--outline);
      color: var(--text-secondary);
      font-family: var(--font-mono);
      font-size: 11px;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;

      &:hover {
        border-color: var(--accent-secondary);
        color: var(--accent-secondary);
        box-shadow: var(--shadow-glow-secondary);
      }
    }

    .doc-title-section {
      display: flex;
      flex-direction: column;

      .doc-title {
        margin: 0;
        font-size: 18px;
        font-weight: bold;
        color: var(--text-primary);
      }

      .cyber-badge {
        font-family: var(--font-mono);
        font-size: 10px;
        color: var(--accent-secondary);
        letter-spacing: 0.1em;
      }
    }
  }

  .deck-right {
    .diff-stats-summary {
      display: flex;
      gap: var(--space-md);

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        font-family: var(--font-mono);

        .stat-label {
          font-size: 9px;
          color: var(--text-muted);
        }

        .stat-val {
          font-size: var(--font-size-base);
          font-weight: bold;
        }

        &.added {
          .stat-val {
            color: var(--accent-primary);
            text-shadow: var(--shadow-cyber-progress);
          }
        }

        &.removed {
          .stat-val {
            color: var(--accent-error);
            text-shadow: var(--shadow-glow-error);
          }
        }
      }
    }
  }
}

.selectors-card {
  padding: var(--space-md);
  background: var(--surface-container-low);
  border: 1px solid var(--outline-variant);

  .selector-row {
    display: flex;
    align-items: center;
    gap: var(--space-lg);

    .selector-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--space-xs);

      .control-label {
        font-family: var(--font-mono);
        font-size: 10px;
        color: var(--text-tertiary);
        letter-spacing: 0.05em;
      }

      .cyber-select {
        width: 100%;
        
        :deep(.ant-select-selector) {
          background-color: var(--surface-container-lowest) !important;
          border-color: var(--outline-variant) !important;
          color: var(--text-primary) !important;
          font-family: var(--font-mono);
        }

        :deep(.ant-select-arrow) {
          color: var(--text-muted);
        }
      }
    }

    .compare-icon {
      font-size: 20px;
      color: var(--accent-secondary);
      padding-top: var(--space-md);
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}

.diff-console-container {
  background: var(--surface-container-lowest);
  border: 1px solid var(--outline-variant);
  border-radius: 4px;
  overflow: hidden;
}

.diff-header-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border-bottom: 1px solid var(--outline-variant);
  background: var(--surface-container-low);

  .header-pane {
    padding: var(--space-sm) var(--space-md);
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: var(--font-mono);

    .version-label {
      font-size: 12px;
      font-weight: bold;
      color: var(--text-primary);
    }

    .author-label {
      font-size: 10px;
      color: var(--text-muted);
    }

    &.left-header {
      border-right: 1px solid var(--outline-variant);
      .version-label {
        color: var(--accent-error);
      }
    }

    &.right-header {
      .version-label {
        color: var(--accent-primary);
      }
    }
  }
}

.diff-body {
  min-height: 350px;
  max-height: 700px;
  overflow-y: auto;
  background: var(--surface-container-lowest);

  /* Scrollbar styling */
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--outline-variant);
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: var(--outline);
  }
}

.empty-diff {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 350px;
  
  .cyber-alert {
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--text-muted);
    border: 1px dashed var(--outline-variant);
    padding: var(--space-lg);
    letter-spacing: 0.1em;
  }
}

.diff-lines-grid {
  display: flex;
  flex-direction: column;
}

.diff-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  font-family: var(--font-mono);
  font-size: 12px;
  line-height: 1.5;
  border-bottom: 1px solid rgba(255, 255, 255, 0.02);

  &:hover {
    background: rgba(255, 255, 255, 0.01);
  }
}

.diff-cell {
  display: flex;
  align-items: flex-start;
  min-height: 22px;
  white-space: pre-wrap;
  word-break: break-all;

  .line-num {
    width: 45px;
    min-width: 45px;
    padding: 2px 8px;
    text-align: right;
    color: var(--text-muted);
    user-select: none;
    border-right: 1px solid var(--outline-variant);
    background: rgba(0, 0, 0, 0.1);
  }

  .line-content {
    flex: 1;
    padding: 2px var(--space-md);
    margin: 0;
  }

  &.left-cell {
    border-right: 1px solid var(--outline-variant);

    &.removed {
      background: rgba(236, 72, 153, 0.15);
      
      .line-num {
        background: rgba(236, 72, 153, 0.25);
        color: var(--accent-error);
      }
      .line-content {
        color: #fda4af;
      }
    }
  }

  &.right-cell {
    &.added {
      background: rgba(34, 197, 94, 0.15);

      .line-num {
        background: rgba(34, 197, 94, 0.25);
        color: var(--accent-primary);
      }
      .line-content {
        color: #86efac;
      }
    }
  }

  &.empty {
    background: rgba(0, 0, 0, 0.15);
    .line-content {
      color: transparent;
    }
  }
}
</style>
