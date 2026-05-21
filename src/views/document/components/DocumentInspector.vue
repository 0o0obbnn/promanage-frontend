<template>
  <aside class="doc-inspector">
    <!-- Outline -->
    <BentoCell class="doc-inspector__cell doc-inspector__cell--outline" :col-span="12">
      <div class="cell-header">
        <span class="cell-header__label">OUTLINE · {{ outline.length }} SECTIONS</span>
        <UnorderedListOutlined class="cell-header__icon" />
      </div>
      <div class="outline-list">
        <a
          v-for="(section, idx) in outline"
          :key="idx"
          class="outline-item"
          :class="{
            'outline-item--active': activeIndex === idx,
            [`outline-item--level-${section.level}`]: true,
          }"
          :href="`#${section.anchor}`"
          @click.prevent="handleOutlineClick(idx, section)"
        >
          <span class="outline-item__index">{{ idx + 1 }}.</span>
          <span class="outline-item__text">{{ section.text }}</span>
        </a>
        <p v-if="outline.length === 0" class="outline-empty">尚未识别到章节标题</p>
      </div>
    </BentoCell>

    <!-- Hermes Copilot -->
    <BentoCell class="doc-inspector__cell doc-inspector__cell--hermes" :col-span="12">
      <div class="cell-header">
        <span class="cell-header__label">HERMES_COPILOT</span>
        <span class="cell-header__status">
          <span class="cell-header__dot"></span>
          在线
        </span>
      </div>
      <div class="hermes-intro">
        <div class="hermes-avatar">
          <ThunderboltOutlined />
        </div>
        <div>
          <h4 class="hermes-intro__title">AI 写作助手</h4>
          <p class="hermes-intro__sub">随时为您提供灵感</p>
        </div>
      </div>
      <div class="hermes-actions">
        <button
          v-for="action in hermesActions"
          :key="action.key"
          class="hermes-action"
          @click="handleHermesAction(action)"
        >
          <span class="hermes-action__label">{{ action.label }}</span>
          <ArrowRightOutlined class="hermes-action__arrow" />
        </button>
      </div>
      <div class="hermes-templates">
        <span class="hermes-templates__label">TEMPLATES</span>
        <div class="hermes-templates__tags">
          <span
            v-for="tpl in hermesTemplates"
            :key="tpl"
            class="hermes-tpl"
            @click="$emit('insert-template', tpl)"
          >
            {{ tpl }}
          </span>
        </div>
      </div>
    </BentoCell>

    <!-- WordCount Telemetry -->
    <BentoCell class="doc-inspector__cell doc-inspector__cell--telemetry" :col-span="12">
      <div class="cell-header">
        <span class="cell-header__label">WORD_COUNT</span>
        <BarChartOutlined class="cell-header__icon" />
      </div>
      <div class="telemetry-metric">
        <span class="telemetry-metric__value">{{ formattedWordCount }}</span>
        <span class="telemetry-metric__unit">字</span>
      </div>
      <div class="telemetry-grid">
        <div class="telemetry-grid__item">
          <span class="telemetry-grid__label">预计阅读时间</span>
          <p class="telemetry-grid__value">
            <ReadOutlined />
            {{ readingMinutes }} 分钟
          </p>
        </div>
        <div class="telemetry-grid__item">
          <span class="telemetry-grid__label">总段落数</span>
          <p class="telemetry-grid__value">
            <AlignLeftOutlined />
            {{ paragraphCount }}
          </p>
        </div>
      </div>
      <div class="telemetry-progress">
        <div class="telemetry-progress__head">
          <span>完成进度</span>
          <span class="telemetry-progress__pct">{{ completionPct }}%</span>
        </div>
        <div class="telemetry-progress__track">
          <div class="telemetry-progress__bar" :style="{ width: `${completionPct}%` }" />
        </div>
      </div>
    </BentoCell>
  </aside>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { message } from 'ant-design-vue'
import {
  UnorderedListOutlined,
  ThunderboltOutlined,
  ArrowRightOutlined,
  BarChartOutlined,
  ReadOutlined,
  AlignLeftOutlined,
} from '@ant-design/icons-vue'
import BentoCell from '@/components/bento/BentoCell.vue'

interface Props {
  content: string
  contentType: 'richtext' | 'markdown'
  /** 目标字数，用于完成进度估算，默认 2000 */
  wordTarget?: number
}

const props = withDefaults(defineProps<Props>(), {
  wordTarget: 2000,
})

const emit = defineEmits<{
  'jump-to-section': [anchor: string]
  'hermes-action': [key: string]
  'insert-template': [name: string]
}>()

const activeIndex = ref(0)

interface OutlineSection {
  text: string
  level: number
  anchor: string
}

const stripHtml = (html: string): string =>
  html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[^\w一-龥]+/g, '-')
    .replace(/^-|-$/g, '')

const outline = computed<OutlineSection[]>(() => {
  if (!props.content) return []
  const sections: OutlineSection[] = []

  if (props.contentType === 'markdown') {
    const lines = props.content.split('\n')
    for (const raw of lines) {
      const match = /^(#{1,3})\s+(.+?)\s*$/.exec(raw)
      if (match) {
        const hashSymbol = match[1] ?? ''
        const headingText = match[2] ?? ''
        const text = headingText.trim()
        sections.push({ text, level: hashSymbol.length, anchor: slugify(text) })
      }
    }
  } else {
    const re = /<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi
    let m: RegExpExecArray | null
    while ((m = re.exec(props.content))) {
      const headingLevel = m[1] ?? '1'
      const headingText = m[2] ?? ''
      const text = stripHtml(headingText).trim()
      if (text) sections.push({ text, level: Number(headingLevel), anchor: slugify(text) })
    }
  }
  return sections
})

const plainText = computed(() =>
  props.contentType === 'markdown'
    ? props.content.replace(/[#*_>`~\-]+/g, '').replace(/\[(.+?)\]\(.+?\)/g, '$1')
    : stripHtml(props.content),
)

const wordCount = computed(() => {
  const text = plainText.value.trim()
  if (!text) return 0
  const cjk = (text.match(/[一-龥]/g) || []).length
  const words = (text.replace(/[一-龥]/g, ' ').match(/\b[\w']+\b/g) || []).length
  return cjk + words
})

const formattedWordCount = computed(() => wordCount.value.toLocaleString())

const readingMinutes = computed(() => Math.max(1, Math.round(wordCount.value / 300)))

const paragraphCount = computed(() => {
  const text = plainText.value
  if (!text.trim()) return 0
  return text.split(/\n{2,}|\r\n\r\n/).filter((p) => p.trim().length > 0).length
})

const completionPct = computed(() => {
  if (!props.wordTarget) return 0
  return Math.min(100, Math.round((wordCount.value / props.wordTarget) * 100))
})

const hermesActions = [
  { key: 'continue', label: '✨ 续写下一段' },
  { key: 'rewrite', label: '🔄 改写更专业' },
  { key: 'summarize', label: '📋 生成摘要' },
]

const hermesTemplates = ['PRD 模板', '技术文档', '周报模板']

const handleOutlineClick = (idx: number, section: OutlineSection) => {
  activeIndex.value = idx
  emit('jump-to-section', section.anchor)
}

const handleHermesAction = (action: { key: string; label: string }) => {
  emit('hermes-action', action.key)
  message.info(`Hermes: ${action.label}（接入中…）`)
}
</script>

<style scoped lang="scss">
.doc-inspector {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  height: 100%;
  overflow-y: auto;

  &__cell {
    padding: var(--space-5);
    background: var(--surface);
    border: 1px solid var(--outline-variant);
    border-radius: var(--radius-lg);
  }
}

.cell-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--space-4);

  &__label {
    font-family: var(--font-mono-label);
    font-size: 11px;
    letter-spacing: 0.18em;
    color: var(--text-tertiary);
    text-transform: uppercase;
  }

  &__icon {
    color: var(--text-tertiary);
    font-size: 14px;
  }

  &__status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 10px;
    color: var(--info);
  }

  &__dot {
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--info);
    box-shadow: 0 0 8px var(--info);
    animation: pulse 1.6s ease-in-out infinite;
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* ─── Outline ─── */
.outline-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 220px;
  overflow-y: auto;
}

.outline-item {
  display: flex;
  gap: 8px;
  padding: 6px 10px;
  font-size: 12px;
  color: var(--text-tertiary);
  text-decoration: none;
  border-left: 2px solid transparent;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  transition: all var(--duration-fast) var(--ease-out);

  &:hover {
    color: var(--text-primary);
    background: rgba(167, 139, 250, 0.06);
  }

  &--active {
    color: var(--info);
    background: rgba(167, 139, 250, 0.1);
    border-left-color: var(--info);
    font-weight: var(--font-weight-bold);
  }

  &--level-2 {
    padding-left: 20px;
  }

  &--level-3 {
    padding-left: 30px;
  }

  &__index {
    font-family: var(--font-mono-label);
    color: var(--text-muted);
  }

  &__text {
    flex: 1;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.outline-empty {
  font-size: 12px;
  color: var(--text-muted);
  margin: 0;
  padding: 8px 0;
}

/* ─── Hermes ─── */
.hermes-intro {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: var(--space-5);
}

.hermes-avatar {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, var(--info), var(--primary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 18px;
  border: 1px solid rgba(167, 139, 250, 0.5);
}

.hermes-intro__title {
  font-size: 13px;
  color: var(--text-primary);
  margin: 0 0 2px;
  font-weight: var(--font-weight-bold);
}

.hermes-intro__sub {
  font-size: 11px;
  color: var(--text-muted);
  margin: 0;
}

.hermes-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: var(--space-5);
}

.hermes-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  font-size: 12px;
  color: var(--text-primary);
  background: var(--surface-container-low);
  border: 1px solid rgba(167, 139, 250, 0.3);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);

  &:hover {
    border-color: var(--info);

    .hermes-action__arrow {
      opacity: 1;
      transform: translateX(2px);
    }
  }

  &__arrow {
    color: var(--info);
    opacity: 0;
    transition: all var(--duration-fast) var(--ease-out);
  }
}

.hermes-templates {
  &__label {
    display: block;
    font-family: var(--font-mono-label);
    font-size: 10px;
    letter-spacing: 0.16em;
    color: var(--text-muted);
    margin-bottom: 8px;
    text-transform: uppercase;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
}

.hermes-tpl {
  font-size: 10px;
  color: var(--text-tertiary);
  background: var(--surface-variant);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  cursor: pointer;
  transition: all var(--duration-fast) var(--ease-out);

  &:hover {
    background: rgba(167, 139, 250, 0.2);
    color: var(--info);
  }
}

/* ─── Telemetry ─── */
.telemetry-metric {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-bottom: var(--space-4);

  &__value {
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
    letter-spacing: -0.02em;
  }

  &__unit {
    font-size: 13px;
    color: var(--text-tertiary);
  }
}

.telemetry-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: var(--space-4);

  &__item {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  &__label {
    font-size: 10px;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    text-transform: uppercase;
  }

  &__value {
    margin: 0;
    font-size: 12px;
    font-weight: var(--font-weight-bold);
    color: var(--text-primary);
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.telemetry-progress {
  &__head {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
    font-size: 10px;
    color: var(--text-muted);
  }

  &__pct {
    font-family: var(--font-mono-data);
    color: var(--info);
  }

  &__track {
    height: 2px;
    background: var(--color-cyber-track);
    border-radius: var(--radius-full);
    overflow: hidden;
  }

  &__bar {
    height: 100%;
    background: var(--info);
    box-shadow: 0 0 8px rgba(167, 139, 250, 0.6);
    transition: width var(--duration-base) var(--ease-out);
  }
}
</style>
