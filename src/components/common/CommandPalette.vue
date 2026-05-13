<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAgentStore } from '@/stores/modules/agent'
import GenerativeView from '@/components/agent/GenerativeView.vue'
import { ThunderboltOutlined, CodeOutlined } from '@ant-design/icons-vue'

interface Command {
  id: string
  name: string
  shortcut?: string
  icon?: string
  action: () => void
}

const visible = ref(false)
const query = ref('')
const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement>()
const chatContainerRef = ref<HTMLElement>()

const router = useRouter()
const route = useRoute()
const agentStore = useAgentStore()

// 两种模式: 'command' 传统导航命令, 'agent' AI 智能体模式
const mode = ref<'command' | 'agent'>('command')

const commands = computed<Command[]>(() => [
  { id: 'dashboard', name: '工作台', shortcut: 'G D', icon: '📊', action: () => router.push('/dashboard') },
  { id: 'projects', name: '项目管理', shortcut: 'G P', icon: '📁', action: () => router.push('/projects') },
  { id: 'tasks', name: '任务管理', shortcut: 'G T', icon: '✓', action: () => router.push('/tasks') },
  { id: 'documents', name: '文档管理', shortcut: 'G D', icon: '📄', action: () => router.push('/documents') },
  { id: 'test', name: '测试管理', shortcut: 'G E', icon: '🧪', action: () => router.push('/test') },
  { id: 'changes', name: '变更管理', shortcut: 'G C', icon: '🔄', action: () => router.push('/changes') },
  { id: 'hermes', name: 'Hermes 智能体', shortcut: 'G H', icon: '✨', action: () => router.push('/hermes') },
  { id: 'notifications', name: '通知中心', shortcut: 'G N', icon: '🔔', action: () => router.push('/notifications') },
  { id: 'profile', name: '个人资料', shortcut: 'G U', icon: '👤', action: () => router.push('/profile') },
  { id: 'settings', name: '系统设置', shortcut: 'G S', icon: '⚙', action: () => router.push('/settings') },
])

const filtered = computed(() => {
  if (!query.value.trim()) return commands.value
  const q = query.value.toLowerCase()
  return commands.value.filter(c => c.name.toLowerCase().includes(q))
})

watch(filtered, () => {
  selectedIndex.value = 0
})

// 监听 AI 消息更新，自动滚动到底部
watch(() => agentStore.chatHistory.length, () => {
  nextTick(() => {
    if (chatContainerRef.value) {
      chatContainerRef.value.scrollTop = chatContainerRef.value.scrollHeight
    }
  })
})

function open() {
  visible.value = true
  query.value = ''
  selectedIndex.value = 0
  mode.value = 'command'
  
  // 更新当前上下文给 Agent
  agentStore.updateContext({
    routePath: route.path,
    routeName: route.name as string
  })
  
  nextTick(() => inputRef.value?.focus())
}

function close() {
  visible.value = false
}

function execute(cmd: Command) {
  close()
  cmd.action()
}

function toggleMode() {
  mode.value = mode.value === 'command' ? 'agent' : 'command'
  nextTick(() => inputRef.value?.focus())
}

async function handleAgentSubmit() {
  const content = query.value.trim()
  if (!content || agentStore.isThinking) return
  
  query.value = ''
  await agentStore.sendMessage(content)
}

function onKeydown(e: KeyboardEvent) {
  if (!visible.value) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      open()
    }
    return
  }

  // 快捷键切换模式 Tab
  if (e.key === 'Tab') {
    e.preventDefault()
    toggleMode()
    return
  }

  switch (e.key) {
    case 'Escape':
      e.preventDefault()
      close()
      break
    case 'ArrowDown':
      if (mode.value === 'command') {
        e.preventDefault()
        selectedIndex.value = (selectedIndex.value + 1) % filtered.value.length
      }
      break
    case 'ArrowUp':
      if (mode.value === 'command') {
        e.preventDefault()
        selectedIndex.value = (selectedIndex.value - 1 + filtered.value.length) % filtered.value.length
      }
      break
    case 'Enter':
      e.preventDefault()
      if (mode.value === 'command') {
        const cmd = filtered.value[selectedIndex.value]
        if (cmd) execute(cmd)
      } else {
        handleAgentSubmit()
      }
      break
  }
}

// Global keydown listener
document.addEventListener('keydown', onKeydown)

defineExpose({ open, close })
</script>

<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="visible" class="command-palette-overlay" @click="close">
        <div class="command-palette" :class="[`mode-${mode}`]" @click.stop>
          
          <!-- 输入区 -->
          <div class="command-input-wrapper" :class="{ 'ai-active': mode === 'agent' }">
            <span class="mode-icon" @click="toggleMode">
              <ThunderboltOutlined v-if="mode === 'agent'" class="ai-sparkle" />
              <CodeOutlined v-else />
            </span>
            <input
              ref="inputRef"
              v-model="query"
              class="command-input"
              :placeholder="mode === 'command' ? '搜索命令或导航 (按 Tab 切换 AI 模式)...' : '告诉 Agent 你的需求 (按 Tab 切换普通模式)...'"
              @keydown="onKeydown"
            >
            <div class="mode-badges">
              <span class="mode-badge" :class="{ active: mode === 'command' }" @click="mode = 'command'">Command</span>
              <span class="mode-badge" :class="{ active: mode === 'agent' }" @click="mode = 'agent'">Agent</span>
            </div>
          </div>

          <!-- 命令列表模式 -->
          <div v-if="mode === 'command'" class="command-list">
            <div
              v-for="(cmd, i) in filtered"
              :key="cmd.id"
              class="command-item"
              :class="{ 'command-item--selected': i === selectedIndex }"
              @click="execute(cmd)"
              @mouseenter="selectedIndex = i"
            >
              <span class="command-icon">{{ cmd.icon }}</span>
              <span class="command-name">{{ cmd.name }}</span>
              <kbd v-if="cmd.shortcut" class="command-shortcut">{{ cmd.shortcut }}</kbd>
            </div>
            <div v-if="filtered.length === 0" class="command-empty">
              未找到匹配命令
            </div>
          </div>

          <!-- AI 智能体模式 -->
          <div v-else class="agent-chat-area" ref="chatContainerRef">
            <div v-if="agentStore.chatHistory.length === 0" class="agent-empty-state">
              <ThunderboltOutlined class="huge-icon" />
              <h3>我是 ProManage Agent</h3>
              <p>我可以帮您处理任务、分析进度或快速导航。试试问我：</p>
              <div class="suggested-prompts">
                <span class="prompt-chip" @click="query = '把今天提的 bug 全部指派给开发'">把今天提的 bug 全部指派给开发</span>
                <span class="prompt-chip" @click="query = '当前项目有延期风险吗？'">当前项目有延期风险吗？</span>
              </div>
            </div>
            <div v-else class="chat-messages">
              <GenerativeView 
                v-for="msg in agentStore.chatHistory" 
                :key="msg.id" 
                :message="msg" 
              />
              <div v-if="agentStore.isThinking" class="agent-thinking">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped lang="scss">
.command-palette-overlay {
  position: fixed;
  inset: 0;
  background: var(--bg-overlay);
  backdrop-filter: blur(4px);
  z-index: var(--z-command-palette);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
}

.command-palette {
  width: 640px;
  max-width: 90vw;
  background: var(--bg-secondary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all var(--duration-base) var(--ease-out);

  &.mode-agent {
    border-color: var(--primary-color);
    box-shadow: 0 0 0 1px var(--primary-color), 0 20px 40px rgba(0, 0, 0, 0.1);
  }
}

.command-input-wrapper {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
  background: var(--bg-primary);
  transition: background var(--duration-base);

  &.ai-active {
    background: linear-gradient(to right, rgba(99, 102, 241, 0.05), transparent);
  }
}

.mode-icon {
  font-size: 18px;
  color: var(--text-muted);
  cursor: pointer;
  width: 24px;
  text-align: center;
  transition: color var(--duration-fast);

  &:hover {
    color: var(--text-primary);
  }

  .ai-sparkle {
    color: var(--primary-color);
    animation: pulse 2s infinite;
  }
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
  100% { transform: scale(1); opacity: 1; }
}

.command-input {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: var(--font-size-base);
  font-family: var(--font-body);
  outline: none;

  &::placeholder {
    color: var(--text-tertiary);
  }
}

.mode-badges {
  display: flex;
  gap: 4px;
  background: var(--bg-tertiary);
  padding: 2px;
  border-radius: var(--radius-sm);

  .mode-badge {
    font-size: 10px;
    padding: 2px 8px;
    border-radius: var(--radius-sm);
    color: var(--text-muted);
    cursor: pointer;
    font-weight: 500;
    transition: all var(--duration-fast);

    &.active {
      background: var(--bg-primary);
      color: var(--text-primary);
      box-shadow: var(--shadow-sm);
    }
  }
}

.command-list {
  max-height: 360px;
  overflow-y: auto;
  padding: var(--space-2);
}

.command-item {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--duration-instant) var(--ease-out);

  &:hover,
  &--selected {
    background: var(--bg-tertiary);
  }

  .command-icon {
    font-size: 16px;
    width: 20px;
    text-align: center;
  }

  .command-name {
    flex: 1;
    color: var(--text-secondary);
    font-size: var(--font-size-sm);
  }

  &:hover .command-name,
  &--selected .command-name {
    color: var(--text-primary);
  }
}

.command-shortcut {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
}

.command-empty {
  padding: var(--space-6);
  text-align: center;
  color: var(--text-muted);
  font-size: var(--font-size-sm);
}

/* Agent Mode Styles */
.agent-chat-area {
  height: 400px;
  max-height: 60vh;
  overflow-y: auto;
  padding: var(--space-4);
  background: var(--bg-secondary);
}

.agent-empty-state {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  color: var(--text-secondary);

  .huge-icon {
    font-size: 48px;
    color: var(--primary-color);
    margin-bottom: var(--space-4);
    opacity: 0.8;
  }

  h3 {
    margin-bottom: var(--space-2);
    color: var(--text-primary);
  }

  p {
    font-size: var(--font-size-sm);
    color: var(--text-muted);
    margin-bottom: var(--space-5);
  }

  .suggested-prompts {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    width: 80%;

    .prompt-chip {
      background: var(--bg-primary);
      border: 1px solid var(--border-default);
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-base);
      font-size: var(--font-size-sm);
      cursor: pointer;
      transition: all var(--duration-fast);

      &:hover {
        border-color: var(--primary-color);
        color: var(--primary-color);
        transform: translateY(-1px);
        box-shadow: var(--shadow-sm);
      }
    }
  }
}

.chat-messages {
  display: flex;
  flex-direction: column;
}

.agent-thinking {
  display: flex;
  gap: 4px;
  padding: var(--space-3);
  margin-left: 40px;

  .dot {
    width: 6px;
    height: 6px;
    background: var(--primary-color);
    border-radius: 50%;
    animation: typing 1.4s infinite ease-in-out both;

    &:nth-child(1) { animation-delay: -0.32s; }
    &:nth-child(2) { animation-delay: -0.16s; }
  }
}

@keyframes typing {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--duration-fast) var(--ease-out);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
