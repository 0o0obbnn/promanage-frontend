<template>
  <div class="bug-detail-page">
    <!-- Top Navigation -->
    <header class="bug-detail-header">
      <div class="bug-detail-header__left">
        <div class="bug-detail-header__brand">
          <span class="bug-detail-header__logo">DEFECT LOG</span>
        </div>
        <nav class="bug-detail-header__nav">
          <button class="bug-detail-header__nav-btn bug-detail-header__nav-btn--active">OVERVIEW</button>
          <button class="bug-detail-header__nav-btn">RELATED</button>
          <button class="bug-detail-header__nav-btn">ATTACHMENTS</button>
          <button class="bug-detail-header__nav-btn">HISTORY</button>
        </nav>
      </div>
      <div class="bug-detail-header__right">
        <div class="bug-detail-header__search">
          <SearchOutlined />
          <input type="text" placeholder="Search defects..." />
        </div>
        <button class="bug-detail-header__icon-btn">
          <BellOutlined />
        </button>
        <div class="bug-detail-header__avatar">
          <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Yibin" alt="User" />
        </div>
      </div>
    </header>

    <!-- Bug Title Bar -->
    <div class="bug-title-bar">
      <div class="bug-title-bar__left">
        <div class="bug-title-bar__id">
          <MonoLabel size="sm" primary>#BUG-{{ bug?.id || '204' }}</MonoLabel>
        </div>
        <h1 class="bug-title-bar__title">{{ bug?.title || 'Document Editor Concurrent Save Content Loss' }}</h1>
        <div class="bug-title-bar__tags">
          <span class="bug-tag bug-tag--critical">P1 CRITICAL</span>
          <span class="bug-tag bug-tag--open">OPEN</span>
        </div>
      </div>
      <div class="bug-title-bar__actions">
        <button class="bug-action-btn bug-action-btn--secondary">
          <EditOutlined /> Edit
        </button>
        <button class="bug-action-btn bug-action-btn--primary">
          <CheckOutlined /> Resolve
        </button>
        <button class="bug-action-btn bug-action-btn--ghost">
          <MoreOutlined />
        </button>
      </div>
    </div>

    <!-- Main Content -->
    <div class="bug-detail-content">
      <!-- Left: Main Area -->
      <div class="bug-detail-main">
        <!-- Description -->
        <BentoCell class="bug-panel" :hoverable="false">
          <div class="bug-panel__header">
            <MonoLabel size="xs" muted>DESCRIPTION</MonoLabel>
          </div>
          <div class="bug-panel__body">
            <div class="bug-description" v-html="renderedDescription" />
          </div>
        </BentoCell>

        <!-- Steps to Reproduce -->
        <BentoCell class="bug-panel" :hoverable="false">
          <div class="bug-panel__header">
            <MonoLabel size="xs" muted>STEPS TO REPRODUCE</MonoLabel>
          </div>
          <div class="bug-panel__body">
            <div class="repro-steps">
              <div
                v-for="(step, index) in reproSteps"
                :key="index"
                class="repro-step"
                :class="{ 'repro-step--checked': step.checked }"
              >
                <label class="repro-step__checkbox">
                  <input v-model="step.checked" type="checkbox" />
                  <span class="repro-step__checkmark" />
                </label>
                <span class="repro-step__number">{{ index + 1 }}.</span>
                <span class="repro-step__text">{{ step.text }}</span>
              </div>
            </div>
          </div>
        </BentoCell>

        <!-- Expected vs Actual -->
        <div class="bug-grid-2">
          <BentoCell class="bug-panel bug-panel--expected" :hoverable="false">
            <div class="bug-panel__header bug-panel__header--success">
              <MonoLabel size="xs" success>EXPECTED BEHAVIOR</MonoLabel>
            </div>
            <div class="bug-panel__body">
              <p class="bug-expected-text">{{ expectedBehavior }}</p>
            </div>
          </BentoCell>
          <BentoCell class="bug-panel bug-panel--actual" :hoverable="false">
            <div class="bug-panel__header bug-panel__header--danger">
              <MonoLabel size="xs" danger>ACTUAL RESULT</MonoLabel>
            </div>
            <div class="bug-panel__body">
              <p class="bug-actual-text">{{ actualResult }}</p>
            </div>
          </BentoCell>
        </div>

        <!-- Stack Trace -->
        <BentoCell class="bug-panel bug-panel--trace" :hoverable="false">
          <div class="trace-header">
            <MonoLabel size="xs" muted>CORE_ENGINE_TRACE.LOG</MonoLabel>
            <div class="trace-header__actions">
              <button type="button" class="trace-icon-btn" aria-label="复制堆栈" @click="copyStackTrace">
                <CopyOutlined />
              </button>
              <button
                type="button"
                class="trace-icon-btn"
                :aria-label="traceCollapsed ? '展开' : '折叠'"
                @click="traceCollapsed = !traceCollapsed"
              >
                <component :is="traceCollapsed ? DownOutlined : UpOutlined" />
              </button>
            </div>
          </div>
          <div v-show="!traceCollapsed" class="trace-body">
            <div
              v-for="(line, index) in stackTrace"
              :key="index"
              class="trace-row"
              :class="{
                'trace-row--critical': line.level === 'critical',
                'trace-row--warning': line.level === 'warning',
              }"
            >
              <span class="trace-row__num">{{ (index + 1).toString().padStart(2, '0') }}</span>
              <span class="trace-row__text">
                <template v-if="line.level === 'critical'">⚠ [CRITICAL] </template>
                <template v-else-if="line.level === 'warning'">⚠ [WARNING] </template>
                {{ line.text }}
              </span>
            </div>
          </div>
        </BentoCell>

        <!-- Attachments -->
        <BentoCell class="bug-panel" :hoverable="false">
          <div class="bug-panel__header">
            <MonoLabel size="xs" muted>ATTACHMENTS</MonoLabel>
          </div>
          <div class="bug-panel__body">
            <div class="attachments">
              <div
                v-for="att in attachments"
                :key="att.id"
                class="attachment"
              >
                <FileImageOutlined class="attachment__icon" />
                <div class="attachment__info">
                  <span class="attachment__name">{{ att.name }}</span>
                  <span class="attachment__size">{{ att.size }}</span>
                </div>
                <DownloadOutlined class="attachment__action" />
              </div>
            </div>
          </div>
        </BentoCell>

        <!-- Activity Timeline -->
        <BentoCell class="bug-panel" :hoverable="false">
          <div class="bug-panel__header">
            <MonoLabel size="xs" muted>ACTIVITY</MonoLabel>
          </div>
          <div class="bug-panel__body">
            <BugActivityTimeline :activities="activities" />
          </div>
        </BentoCell>

        <!-- Comment Composer -->
        <BentoCell class="bug-panel bug-panel--composer" :hoverable="false">
          <div class="composer-toolbar">
            <button type="button" class="composer-icon-btn" aria-label="加粗">
              <BoldOutlined />
            </button>
            <button type="button" class="composer-icon-btn" aria-label="斜体">
              <ItalicOutlined />
            </button>
            <button type="button" class="composer-icon-btn" aria-label="链接">
              <LinkOutlined />
            </button>
            <span class="composer-divider" />
            <button type="button" class="composer-icon-btn" aria-label="附件">
              <PaperClipOutlined />
            </button>
            <button type="button" class="composer-icon-btn" aria-label="@提及">
              <MailOutlined />
            </button>
          </div>
          <textarea
            v-model="newComment"
            class="composer-textarea"
            placeholder="添加评论或 @mention 团队成员..."
            rows="4"
          />
          <div class="composer-footer">
            <a-button
              type="primary"
              :disabled="!newComment.trim()"
              class="composer-send"
              @click="handlePostComment"
            >
              发送
            </a-button>
          </div>
        </BentoCell>
      </div>

      <!-- Right: Sidebar -->
      <aside class="bug-detail-sidebar">
        <BentoCell class="sidebar-panel" :hoverable="false">
          <div class="sidebar-panel__header">
            <MonoLabel size="xs" muted>PROPERTIES</MonoLabel>
          </div>
          <div class="sidebar-panel__body">
            <BugProperties :bug="bug || defaultBug" />
          </div>
        </BentoCell>

        <BentoCell class="sidebar-panel" :hoverable="false">
          <div class="sidebar-panel__header">
            <MonoLabel size="xs" muted>TRACEABILITY</MonoLabel>
          </div>
          <div class="sidebar-panel__body">
            <div class="traceability">
              <div class="traceability__group">
                <MonoLabel size="xs" muted>LINKED TEST CASES</MonoLabel>
                <div class="traceability__chips">
                  <span
                    v-for="tc in linkedTestCases"
                    :key="tc"
                    class="traceability__chip"
                  >
                    {{ tc }}
                  </span>
                </div>
              </div>
              <div class="traceability__group">
                <MonoLabel size="xs" muted>REQUIREMENTS</MonoLabel>
                <a class="traceability__req" href="#">
                  {{ requirementLabel }}
                </a>
              </div>
            </div>
          </div>
        </BentoCell>

        <BentoCell class="sidebar-panel" :hoverable="false">
          <div class="sidebar-panel__header sidebar-panel__header--with-tag">
            <MonoLabel size="xs" muted>FIX PROGRESS</MonoLabel>
            <span class="fix-progress__tag">{{ fixProgressTag }}</span>
          </div>
          <div class="sidebar-panel__body">
            <div class="fix-progress">
              <div
                v-for="(step, index) in fixProgress"
                :key="step.key"
                class="fix-progress__step"
                :class="[
                  `fix-progress__step--${step.state}`,
                  { 'fix-progress__step--last': index === fixProgress.length - 1 },
                ]"
              >
                <div class="fix-progress__rail">
                  <span class="fix-progress__dot" :class="`fix-progress__dot--${step.state}`">
                    <CheckOutlined v-if="step.state === 'done'" />
                  </span>
                  <span v-if="index < fixProgress.length - 1" class="fix-progress__line" />
                </div>
                <div class="fix-progress__body">
                  <p class="fix-progress__title">{{ step.label }}</p>
                  <span class="fix-progress__meta">{{ step.meta }}</span>
                </div>
              </div>
            </div>
          </div>
        </BentoCell>

        <BentoCell class="sidebar-panel" :hoverable="false">
          <div class="sidebar-panel__header">
            <MonoLabel size="xs" muted>LINKED ISSUES</MonoLabel>
          </div>
          <div class="sidebar-panel__body">
            <div class="sidebar-issues">
              <div
                v-for="issue in linkedIssues.slice(0, 3)"
                :key="issue.id"
                class="sidebar-issue"
              >
                <span class="sidebar-issue__id">{{ issue.id }}</span>
                <span class="sidebar-issue__title">{{ issue.title }}</span>
              </div>
            </div>
          </div>
        </BentoCell>

        <BentoCell class="sidebar-panel" :hoverable="false">
          <div class="sidebar-panel__header">
            <MonoLabel size="xs" muted>ATTACHMENTS</MonoLabel>
          </div>
          <div class="sidebar-panel__body">
            <div class="sidebar-attachments">
              <div
                v-for="att in attachments.slice(0, 3)"
                :key="att.id"
                class="sidebar-attachment"
              >
                <FileOutlined class="sidebar-attachment__icon" />
                <span class="sidebar-attachment__name">{{ att.name }}</span>
              </div>
            </div>
          </div>
        </BentoCell>

        <BentoCell class="sidebar-panel sidebar-panel--hermes" :hoverable="false">
          <HermesBugPanel />
        </BentoCell>
      </aside>
    </div>

    <!-- Bottom Actions -->
    <div class="bug-detail-footer">
      <div class="bug-detail-footer__left">
        <a-button @click="goBack">
          <ArrowLeftOutlined /> Back to List
        </a-button>
      </div>
      <div class="bug-detail-footer__right">
        <a-button type="primary" @click="handleResolve">
          <CheckOutlined /> Mark Resolved
        </a-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  SearchOutlined,
  BellOutlined,
  EditOutlined,
  CheckOutlined,
  MoreOutlined,
  FileImageOutlined,
  DownloadOutlined,
  FileOutlined,
  ArrowLeftOutlined,
  CopyOutlined,
  DownOutlined,
  UpOutlined,
  BoldOutlined,
  ItalicOutlined,
  LinkOutlined,
  PaperClipOutlined,
  MailOutlined,
} from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import BentoCell from '@/components/bento/BentoCell.vue'
import MonoLabel from '@/components/bento/MonoLabel.vue'
import BugProperties from './components/BugProperties.vue'
import BugActivityTimeline from './components/BugActivityTimeline.vue'
import HermesBugPanel from './components/HermesBugPanel.vue'
import { useTestStore } from '@/stores/modules/test'
import type { Bug } from '@/types/test'

const router = useRouter()
const route = useRoute()
const testStore = useTestStore()

const bugId = computed(() => {
  const id = route.query.id
  return id ? Number(id) : null
})

const bug = computed<Bug | null>(() => {
  if (bugId.value && testStore.currentBug?.id === bugId.value) {
    return testStore.currentBug
  }
  return null
})

const defaultBug: Bug = {
  id: 204,
  title: 'Document Editor Concurrent Save Content Loss',
  description: '',
  severity: 'CRITICAL' as any,
  priority: 'CRITICAL' as any,
  status: 'OPEN' as any,
  projectId: 1,
  projectName: 'ProManage Core',
  stepsToReproduce: [],
  reporter: { id: 1, name: 'Yibin Liu' },
  tags: [],
  createdAt: '2024-01-15T10:30:00Z',
  updatedAt: '2024-01-15T14:22:00Z'
}

const renderedDescription = computed(() => {
  const desc = bug.value?.description || `
    <p>When multiple users edit the same document simultaneously, the last save overwrites previous changes without warning.</p>
    <p>This results in <strong>data loss</strong> for users who saved earlier.</p>
    <pre><code>// Relevant code snippet
async function saveDocument(docId, content) {
  await db.documents.update(docId, { content });
  // No version check or conflict handling
}</code></pre>
  `
  return desc
})

const reproSteps = ref([
  { text: 'Open the same document in two browser tabs', checked: true },
  { text: 'Make changes in Tab 1 and click Save', checked: true },
  { text: 'Make changes in Tab 2 and click Save', checked: false },
  { text: 'Refresh Tab 1 — changes from Step 2 are lost', checked: false }
])

const linkedIssues = ref([
  { id: 'BUG-198', title: 'Race condition in file upload', status: 'resolved' },
  { id: 'BUG-156', title: 'Concurrent edit lock not released', status: 'open' },
  { id: 'TASK-442', title: 'Implement optimistic locking', status: 'in-progress' }
])

const attachments = ref([
  { id: 1, name: 'screenshot_error.png', size: '245 KB' },
  { id: 2, name: 'console_logs.txt', size: '12 KB' },
  { id: 3, name: 'network_trace.har', size: '1.2 MB' }
])

const activities = ref([
  { type: 'create' as const, text: 'Bug reported by Yibin Liu', time: 'Jan 15, 10:30' },
  { type: 'status' as const, text: 'Status set to OPEN', time: 'Jan 15, 10:31' },
  { type: 'comment' as const, text: 'Added screenshot and logs', time: 'Jan 15, 11:15' },
  { type: 'update' as const, text: 'Priority raised to P1 Critical', time: 'Jan 15, 14:22' }
])

// TODO: 后端接口就绪后替换 mock
const expectedBehavior =
  '系统应检测到 Version ID 不一致并提示"文档已过时，请合并"，或通过 CRDT 算法保留双方的有效修改。'

const actualResult =
  '旧版本无声覆盖新版本，没有任何版本冲突警告，用户侧数据发生永久性丢失且无法在历史记录中找回。'

type StackLevel = 'info' | 'critical' | 'warning'
interface StackLine {
  text: string
  level: StackLevel
}

const traceCollapsed = ref(false)

const stackTrace = ref<StackLine[]>([
  { text: 'at doc-editor.worker.js:142:5', level: 'info' },
  { text: 'at commitTransaction (core/vdom.js:1204)', level: 'info' },
  { text: 'ConcurrentStateError: VectorClock mismatch at node_id:882', level: 'critical' },
  { text: 'at applyPatch (lib/crdt/yjs-impl.ts:441)', level: 'info' },
  { text: 'at processSyncQueue (network/transport.ts:220)', level: 'info' },
  { text: 'at Timer.onNetworkReconnect (core/lifecycle.ts:89)', level: 'info' },
  { text: 'at notifyListeners (events/emitter.ts:12)', level: 'info' },
  { text: 'at handleWebSocketMessage (ws/client.ts:55)', level: 'info' },
  { text: 'DataLossDetected: Snapshot buffer overwrote active memory range [0x4F2..0x5A1]', level: 'warning' },
])

const linkedTestCases = ref(['#TC-1042', '#TC-1058', '#TC-1156'])

const requirementLabel = 'PRD-402: Collaborative Real-time Sync (v2.4)'

type FixState = 'done' | 'active' | 'pending'
interface FixStep {
  key: string
  label: string
  meta: string
  state: FixState
}

const fixProgress = ref<FixStep[]>([
  {
    key: 'investigation',
    label: 'Investigation Complete',
    meta: '#PR-342 (sha: a9f2d1e)',
    state: 'done',
  },
  {
    key: 'hotfix',
    label: 'Applying Hotfix',
    meta: '#PR-358 (Active Branch)',
    state: 'active',
  },
  {
    key: 'verify',
    label: 'Testing & Verification',
    meta: 'Wait for Build #892',
    state: 'pending',
  },
])

const fixProgressTag = computed(() => {
  const active = fixProgress.value.find((s) => s.state === 'active')
  if (active) return 'IN_PROGRESS'
  if (fixProgress.value.every((s) => s.state === 'done')) return 'RESOLVED'
  return 'PENDING'
})

const newComment = ref('')

const copyStackTrace = async () => {
  const text = stackTrace.value
    .map((line, idx) => {
      const num = (idx + 1).toString().padStart(2, '0')
      const tag = line.level === 'critical' ? ' [CRITICAL]' : line.level === 'warning' ? ' [WARNING]' : ''
      return `${num}${tag} ${line.text}`
    })
    .join('\n')
  try {
    await navigator.clipboard.writeText(text)
    message.success('Stack trace copied')
  } catch {
    message.error('Copy failed — clipboard unavailable')
  }
}

const handlePostComment = () => {
  if (!newComment.value.trim()) return
  // TODO: 接入 testStore.addBugComment
  message.success('Comment posted')
  newComment.value = ''
}

const goBack = () => {
  router.push({ name: 'Bug' })
}

const handleResolve = async () => {
  if (bug.value) {
    const result = await testStore.updateBugStatus(bug.value.id, 'RESOLVED')
    if (result.success) {
      message.success('Bug marked as resolved')
    }
  }
}
</script>

<style scoped lang="scss">
.bug-detail-page {
  min-height: 100vh;
  background: var(--surface-container-lowest);
  color: var(--text-primary);
}

.bug-detail-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-5);
  background: var(--surface);
  border-bottom: 1px solid var(--outline-variant);

  &__left {
    display: flex;
    align-items: center;
    gap: var(--space-6);
  }

  &__right {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }

  &__logo {
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.12em;
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }

  &__nav-btn {
    padding: 4px 14px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.08em;
    border-radius: var(--radius-xs);
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      color: var(--text-secondary);
    }

    &--active {
      background: var(--surface-container);
      color: var(--primary);
    }
  }

  &__search {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-md);
    padding: 6px 12px;
    min-width: 200px;

    input {
      border: none;
      background: transparent;
      color: var(--text-primary);
      font-size: var(--font-size-sm);
      outline: none;
      width: 100%;

      &::placeholder {
        color: var(--text-muted);
      }
    }
  }

  &__icon-btn {
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid var(--outline-variant);
    background: var(--surface-container);
    border-radius: var(--radius-md);
    color: var(--text-secondary);
    cursor: pointer;

    &:hover {
      border-color: var(--outline);
      color: var(--text-primary);
    }
  }

  &__avatar {
    width: 32px;
    height: 32px;
    border-radius: var(--radius-full);
    overflow: hidden;
    border: 2px solid var(--outline-variant);

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}

.bug-title-bar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: var(--space-5) var(--space-5) var(--space-4);
  gap: var(--space-4);

  &__left {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    flex: 1;
  }

  &__id {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  &__title {
    font-family: var(--font-headline);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold);
    color: var(--text-primary);
    margin: 0;
    letter-spacing: -0.01em;
  }

  &__tags {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-top: var(--space-1);
  }

  &__actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    flex-shrink: 0;
  }
}

.bug-tag {
  padding: 3px 10px;
  border-radius: var(--radius-sm);
  font-family: var(--font-mono-label);
  font-size: 10px;
  letter-spacing: 0.06em;
  font-weight: var(--font-weight-semibold);

  &--critical {
    background: var(--accent-error-dim);
    color: var(--accent-error);
    border: 1px solid var(--accent-error);
  }

  &--open {
    background: var(--accent-warning-dim);
    color: var(--accent-warning);
    border: 1px solid var(--accent-warning);
  }
}

.bug-action-btn {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: 8px 16px;
  border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid transparent;

  &--primary {
    background: var(--accent-success);
    color: white;
    border-color: var(--accent-success);

    &:hover {
      box-shadow: 0 0 12px var(--accent-success-dim);
    }
  }

  &--secondary {
    background: var(--surface-container);
    color: var(--text-secondary);
    border-color: var(--outline-variant);

    &:hover {
      border-color: var(--outline);
      color: var(--text-primary);
    }
  }

  &--ghost {
    background: transparent;
    color: var(--text-muted);
    border-color: var(--outline-variant);
    padding: 8px 10px;

    &:hover {
      color: var(--text-primary);
      border-color: var(--outline-variant);
    }
  }
}

.bug-detail-content {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: var(--space-4);
  padding: 0 var(--space-5) var(--space-5);
}

.bug-detail-main {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.bug-detail-sidebar {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.bug-panel {
  padding: var(--space-4);

  &__header {
    margin-bottom: var(--space-3);
    padding-bottom: var(--space-2);
    border-bottom: 1px solid var(--outline-variant);
  }

  &__body {
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
    line-height: 1.7;
  }
}

.bug-description {
  :deep(p) {
    margin: 0 0 var(--space-3);
    color: var(--text-secondary);

    &:last-child {
      margin-bottom: 0;
    }
  }

  :deep(strong) {
    color: var(--text-primary);
    font-weight: var(--font-weight-semibold);
  }

  :deep(pre) {
    background: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-md);
    padding: var(--space-3);
    overflow-x: auto;
    margin: var(--space-3) 0;

    code {
      font-family: var(--font-mono);
      font-size: 12px;
      color: var(--text-secondary);
      background: transparent;
      padding: 0;
    }
  }
}

.repro-steps {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.repro-step {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--surface-container);
  border-radius: var(--radius-md);
  border: 1px solid var(--outline-variant);
  transition: all 0.2s ease;

  &--checked {
    opacity: 0.6;
    text-decoration: line-through;
  }

  &__checkbox {
    position: relative;
    width: 18px;
    height: 18px;
    cursor: pointer;
    flex-shrink: 0;
    margin-top: 1px;

    input {
      position: absolute;
      opacity: 0;
      cursor: pointer;
    }

    input:checked + .repro-step__checkmark {
      background: var(--accent-success);
      border-color: var(--accent-success);

      &::after {
        opacity: 1;
      }
    }
  }

  &__checkmark {
    position: absolute;
    top: 0;
    left: 0;
    width: 18px;
    height: 18px;
    background: var(--surface-container-high);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-xs);
    transition: all 0.2s ease;

    &::after {
      content: '';
      position: absolute;
      left: 5px;
      top: 2px;
      width: 5px;
      height: 9px;
      border: solid white;
      border-width: 0 2px 2px 0;
      transform: rotate(45deg);
      opacity: 0;
      transition: opacity 0.2s ease;
    }
  }

  &__number {
    font-family: var(--font-mono-data);
    font-size: var(--font-size-sm);
    color: var(--text-muted);
    flex-shrink: 0;
    min-width: 20px;
  }

  &__text {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    line-height: 1.5;
  }
}

.linked-issues {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.linked-issue {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--surface-container);
  border-radius: var(--radius-md);
  border: 1px solid var(--outline-variant);

  &__id {
    font-family: var(--font-mono-data);
    font-size: 11px;
    color: var(--primary);
    font-weight: var(--font-weight-semibold);
  }

  &__title {
    flex: 1;
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  &__status {
    padding: 2px 8px;
    border-radius: var(--radius-xs);
    font-family: var(--font-mono-label);
    font-size: 9px;
    letter-spacing: 0.06em;
    text-transform: uppercase;

    &--resolved {
      background: var(--accent-success-dim);
      color: var(--accent-success);
    }

    &--open {
      background: var(--accent-error-dim);
      color: var(--accent-error);
    }

    &--in-progress {
      background: var(--accent-warning-dim);
      color: var(--accent-warning);
    }
  }
}

.attachments {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.attachment {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--surface-container);
  border-radius: var(--radius-md);
  border: 1px solid var(--outline-variant);
  min-width: 200px;

  &__icon {
    font-size: 24px;
    color: var(--primary);
  }

  &__info {
    display: flex;
    flex-direction: column;
    gap: 2px;
    flex: 1;
  }

  &__name {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }

  &__size {
    font-size: 11px;
    color: var(--text-muted);
    font-family: var(--font-mono-data);
  }

  &__action {
    color: var(--text-muted);
    cursor: pointer;
    font-size: 14px;

    &:hover {
      color: var(--primary);
    }
  }
}

.sidebar-panel {
  padding: var(--space-4);

  &__header {
    margin-bottom: var(--space-3);
    padding-bottom: var(--space-2);
    border-bottom: 1px solid var(--outline-variant);
  }

  &--hermes {
    background: linear-gradient(180deg, var(--surface) 0%, var(--surface-container-low) 100%);
  }
}

.sidebar-issues {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.sidebar-issue {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--outline-variant);

  &:last-child {
    border-bottom: none;
  }

  &__id {
    font-family: var(--font-mono-data);
    font-size: 11px;
    color: var(--primary);
    font-weight: var(--font-weight-semibold);
  }

  &__title {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
}

.sidebar-attachments {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.sidebar-attachment {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) 0;

  &__icon {
    font-size: 14px;
    color: var(--text-muted);
  }

  &__name {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
  }
}

.bug-detail-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4) var(--space-5);
  border-top: 1px solid var(--outline-variant);
  background: var(--surface);

  &__left,
  &__right {
    display: flex;
    align-items: center;
    gap: var(--space-3);
  }
}

/* ─── Expected vs Actual ─── */
.bug-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-4);
}

.bug-panel--expected {
  border-left: 3px solid var(--accent-success) !important;
}

.bug-panel--actual {
  border-left: 3px solid var(--accent-error) !important;
}

.bug-panel__header--success {
  border-bottom-color: var(--accent-success-dim) !important;
}

.bug-panel__header--danger {
  border-bottom-color: var(--accent-error-dim) !important;
}

.bug-expected-text,
.bug-actual-text {
  margin: 0;
  font-size: var(--font-size-sm);
  line-height: 1.6;
  color: var(--text-secondary);
}

/* ─── Stack Trace ─── */
.bug-panel--trace {
  padding: 0 !important;
  overflow: hidden;
}

.trace-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-2) var(--space-4);
  background: var(--surface-container-low);
  border-bottom: 1px solid var(--outline-variant);

  &__actions {
    display: flex;
    gap: var(--space-1);
  }
}

.trace-icon-btn {
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 12px;
  border-radius: var(--radius-xs);
  transition: color var(--duration-fast), background var(--duration-fast);

  &:hover {
    color: var(--text-primary);
    background: var(--surface-container);
  }
}

.trace-body {
  background: var(--surface-container-lowest);
  padding: var(--space-2) 0;
  font-family: var(--font-mono-data);
  font-size: 12px;
  line-height: 1.7;
  color: var(--text-secondary);
  max-height: 320px;
  overflow-y: auto;
}

.trace-row {
  display: flex;
  gap: var(--space-3);
  padding: 2px var(--space-4);
  transition: background var(--duration-fast);

  &:hover {
    background: var(--surface-variant);
  }

  &__num {
    flex-shrink: 0;
    width: 28px;
    color: var(--text-muted);
    user-select: none;
    text-align: right;
  }

  &__text {
    word-break: break-all;
  }

  &--critical {
    background: rgba(236, 72, 153, 0.08);
    border-left: 2px solid var(--accent-error);

    .trace-row__text {
      color: var(--accent-error);
    }
  }

  &--warning {
    background: rgba(245, 158, 11, 0.06);
    border-left: 2px solid var(--accent-warning);

    .trace-row__text {
      color: var(--accent-warning);
    }
  }
}

/* ─── Comment Composer ─── */
.bug-panel--composer {
  padding: 0 !important;
  overflow: hidden;
}

.composer-toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-4);
  border-bottom: 1px solid var(--outline-variant);
}

.composer-icon-btn {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 13px;
  border-radius: var(--radius-xs);
  transition: color var(--duration-fast), background var(--duration-fast);

  &:hover {
    color: var(--primary);
    background: var(--surface-container);
  }
}

.composer-divider {
  width: 1px;
  height: 16px;
  background: var(--outline-variant);
  margin: 0 var(--space-1);
}

.composer-textarea {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
  line-height: 1.6;
  padding: var(--space-3) var(--space-4);
  outline: none;
  resize: vertical;
  min-height: 80px;

  &::placeholder {
    color: var(--text-muted);
  }
}

.composer-footer {
  display: flex;
  justify-content: flex-end;
  padding: var(--space-2) var(--space-4);
  background: var(--surface-container-low);
  border-top: 1px solid var(--outline-variant);
}

.composer-send {
  background: var(--accent-warning) !important;
  border-color: var(--accent-warning) !important;
  color: var(--text-inverse, #fff) !important;
  font-weight: var(--font-weight-bold);
}

/* ─── Traceability ─── */
.sidebar-panel__header--with-tag {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.traceability {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);

  &__group {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  &__chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  &__chip {
    padding: 2px 8px;
    font-family: var(--font-mono-data);
    font-size: 11px;
    color: var(--primary);
    background: var(--surface-container-highest);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-sm);
    cursor: pointer;
    transition: border-color var(--duration-fast), color var(--duration-fast);

    &:hover {
      border-color: var(--primary);
      color: var(--text-primary);
    }
  }

  &__req {
    font-size: var(--font-size-sm);
    color: var(--text-secondary);
    transition: color var(--duration-fast);

    &:hover {
      color: var(--primary);
    }
  }
}

/* ─── Fix Progress ─── */
.fix-progress {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);

  &__tag {
    padding: 2px 8px;
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.06em;
    color: var(--accent-warning);
    background: var(--accent-warning-dim);
    border-radius: var(--radius-xs);
  }

  &__step {
    display: flex;
    gap: var(--space-3);
    min-height: 56px;

    &--pending {
      opacity: 0.4;
    }
  }

  &__rail {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 18px;
  }

  &__dot {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--outline-variant);
    color: var(--text-inverse, #fff);
    font-size: 9px;

    &--done {
      background: var(--accent-success);
    }

    &--active {
      background: var(--accent-warning);
      box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.2);
      animation: fix-progress-pulse 2s infinite;
    }
  }

  &__line {
    flex: 1;
    width: 2px;
    background: var(--outline-variant);
    margin-top: 2px;
  }

  &__step--done &__line {
    background: var(--accent-success);
  }

  &__body {
    padding-bottom: var(--space-3);
  }

  &__title {
    margin: 0 0 4px;
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
  }

  &__step--active &__title {
    color: var(--accent-warning);
  }

  &__meta {
    font-family: var(--font-mono-data);
    font-size: 10px;
    color: var(--text-muted);
    letter-spacing: 0.04em;
  }
}

@keyframes fix-progress-pulse {
  0%, 100% { box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.2); }
  50% { box-shadow: 0 0 0 6px rgba(245, 158, 11, 0.3); }
}
</style>
