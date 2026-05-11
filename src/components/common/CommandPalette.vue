<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'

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

const router = useRouter()

const commands = computed<Command[]>(() => [
  { id: 'dashboard', name: '工作台', shortcut: 'G D', icon: '📊', action: () => router.push('/dashboard') },
  { id: 'projects', name: '项目管理', shortcut: 'G P', icon: '📁', action: () => router.push('/projects') },
  { id: 'tasks', name: '任务管理', shortcut: 'G T', icon: '✓', action: () => router.push('/tasks') },
  { id: 'documents', name: '文档管理', shortcut: 'G D', icon: '📄', action: () => router.push('/documents') },
  { id: 'test', name: '测试管理', shortcut: 'G E', icon: '🧪', action: () => router.push('/test') },
  { id: 'changes', name: '变更管理', shortcut: 'G C', icon: '🔄', action: () => router.push('/changes') },
  { id: 'notifications', name: '通知中心', shortcut: 'G N', icon: '🔔', action: () => router.push('/notifications') },
  { id: 'profile', name: '个人资料', shortcut: 'G U', icon: '👤', action: () => router.push('/profile') },
  { id: 'settings', name: '系统设置', shortcut: 'G S', icon: '⚙', action: () => router.push('/settings') },
  { id: 'theme', name: '切换主题', shortcut: '⌘ T', icon: '🎨', action: () => { /* handled by theme store */ } },
])

const filtered = computed(() => {
  if (!query.value.trim()) return commands.value
  const q = query.value.toLowerCase()
  return commands.value.filter(c => c.name.toLowerCase().includes(q))
})

watch(filtered, () => {
  selectedIndex.value = 0
})

function open() {
  visible.value = true
  query.value = ''
  selectedIndex.value = 0
  nextTick(() => inputRef.value?.focus())
}

function close() {
  visible.value = false
}

function execute(cmd: Command) {
  close()
  cmd.action()
}

function onKeydown(e: KeyboardEvent) {
  if (!visible.value) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault()
      open()
    }
    return
  }

  switch (e.key) {
    case 'Escape':
      e.preventDefault()
      close()
      break
    case 'ArrowDown':
      e.preventDefault()
      selectedIndex.value = (selectedIndex.value + 1) % filtered.value.length
      break
    case 'ArrowUp':
      e.preventDefault()
      selectedIndex.value = (selectedIndex.value - 1 + filtered.value.length) % filtered.value.length
      break
    case 'Enter':
      e.preventDefault()
      const cmd = filtered.value[selectedIndex.value]
      if (cmd) {
        execute(cmd)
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
        <div class="command-palette" @click.stop>
          <div class="command-input-wrapper">
            <span class="search-icon">⌘</span>
            <input
              ref="inputRef"
              v-model="query"
              class="command-input"
              placeholder="搜索命令或导航..."
              @keydown="onKeydown"
            >
            <kbd class="kbd-shortcut">ESC</kbd>
          </div>

          <div class="command-list">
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
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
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
  width: 560px;
  max-width: 90vw;
  background: var(--bg-secondary);
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}

.command-input-wrapper {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  border-bottom: 1px solid var(--border-subtle);
}

.search-icon {
  color: var(--text-muted);
  font-size: 16px;
}

.command-input {
  flex: 1;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: var(--font-size-base);
  font-family: var(--font-body);
  outline: none;
}

.command-input::placeholder {
  color: var(--text-muted);
}

.kbd-shortcut {
  font-family: var(--font-mono);
  font-size: var(--font-size-xs);
  padding: 2px 6px;
  border-radius: var(--radius-sm);
  background: var(--bg-tertiary);
  color: var(--text-tertiary);
  border: 1px solid var(--border-subtle);
}

.command-list {
  max-height: 320px;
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
}

.command-item:hover,
.command-item--selected {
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

.command-item:hover .command-name,
.command-item--selected .command-name {
  color: var(--text-primary);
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

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--duration-fast) var(--ease-out);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
