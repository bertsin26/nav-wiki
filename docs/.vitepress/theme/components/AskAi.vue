<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useData } from 'vitepress'
import type { WikiMeta } from '../../shared'
import { renderAnswer } from './askAiMarkdown'

const ENDPOINT = 'https://mcp.deepwiki.com/mcp'
const TIMEOUT_MS = 90_000

const { lang, theme, page, frontmatter } = useData()

const isZh = computed(() => lang.value.startsWith('zh'))
const repo = computed(() => (theme.value as { dw?: WikiMeta }).dw?.repo ?? 'bertsin26/nav-wiki')
const repoShort = computed(() => repo.value.split('/').pop() ?? repo.value)
const pageTitle = computed(() => frontmatter.value.title ?? page.value.relativePath)

const labels = computed(() =>
  isZh.value
    ? {
        placeholder: `向 AI 提问关于 ${repoShort.value}`,
        ask: 'Ask',
        scopePage: '基于当前页面',
        scopeRepo: '整个 wiki',
        sending: '生成中…',
        failed: '请求失败：',
        note: '答案由 DeepWiki（Devin）根据本仓库索引生成，可能落后于页面。',
        clear: '清空对话',
        collapse: '收起对话',
        expand: '展开对话',
        send: '发送'
      }
    : {
        placeholder: `Ask AI about ${repoShort.value}`,
        ask: 'Ask',
        scopePage: 'This page',
        scopeRepo: 'Whole wiki',
        sending: 'Thinking…',
        failed: 'Request failed: ',
        note: 'Answers come from DeepWiki (Devin) indexing this repository and may lag behind the pages.',
        clear: 'Clear conversation',
        collapse: 'Collapse conversation',
        expand: 'Expand conversation',
        send: 'Send'
      }
)

interface Message {
  role: 'user' | 'ai'
  text?: string
  html?: string
}

type Scope = 'page' | 'repo'

const scope = ref<Scope>('page')
const scopeOpen = ref(false)
const scopeEl = ref<HTMLElement | null>(null)
const collapsed = ref(false)
const question = ref('')
const loading = ref(false)
const error = ref('')
const messages = ref<Message[]>([])
const body = ref<HTMLElement | null>(null)
const input = ref<HTMLTextAreaElement | null>(null)

const scopeLabel = computed(() => (scope.value === 'page' ? labels.value.scopePage : labels.value.scopeRepo))

function setScope(next: Scope) {
  scope.value = next
  scopeOpen.value = false
}

function onDocumentClick(event: MouseEvent) {
  if (scopeOpen.value && !scopeEl.value?.contains(event.target as Node)) scopeOpen.value = false
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))

function autoGrow() {
  const el = input.value
  if (!el) return
  el.style.height = 'auto'
  el.style.height = `${Math.min(el.scrollHeight, 160)}px`
}

watch(question, () => nextTick(autoGrow))

function reset() {
  messages.value = []
  error.value = ''
  collapsed.value = false
}

async function scrollToBottom() {
  await nextTick()
  if (body.value) body.value.scrollTop = body.value.scrollHeight
}

/** Long answers start at the top of the thread instead of being cut off by the scroll. */
async function revealAnswer() {
  await nextTick()
  const el = body.value
  if (!el) return
  const answers = el.querySelectorAll<HTMLElement>('.ask-ai__msg--ai')
  const last = answers[answers.length - 1]
  if (!last) {
    el.scrollTop = el.scrollHeight
    return
  }
  el.scrollTop += last.getBoundingClientRect().top - el.getBoundingClientRect().top - 8
}

/** The MCP endpoint answers with server-sent events, one JSON-RPC message per data line. */
function extractText(raw: string): string {
  const trimmed = raw.trim()
  const payloads: any[] = []

  if (trimmed.startsWith('{')) {
    payloads.push(JSON.parse(trimmed))
  } else {
    for (const line of trimmed.split('\n')) {
      const data = line.trim()
      if (!data.startsWith('data:')) continue
      const json = data.slice(5).trim()
      if (!json || json === '[DONE]') continue
      payloads.push(JSON.parse(json))
    }
  }

  const texts: string[] = []
  for (const payload of payloads) {
    if (payload.error) throw new Error(payload.error.message || 'MCP error')
    const text = payload.result?.structuredContent?.result ?? payload.result?.content?.[0]?.text
    if (typeof text === 'string' && text.trim()) texts.push(text)
  }
  return texts.join('\n\n').trim()
}

async function askDeepWiki(q: string): Promise<string> {
  const context =
    scope.value === 'page'
      ? `${isZh.value ? '当前页面' : 'Current page'}: ${pageTitle.value} (${page.value.relativePath})\n`
      : ''
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'tools/call',
        params: {
          name: 'ask_wiki_question',
          arguments: { repoName: repo.value, question: `${context}${q}` }
        }
      }),
      signal: controller.signal
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const text = extractText(await response.text())
    if (!text) throw new Error('empty answer')
    return text
  } finally {
    clearTimeout(timer)
  }
}

async function ask() {
  const q = question.value.trim()
  if (!q || loading.value) return

  messages.value.push({ role: 'user', text: q })
  question.value = ''
  error.value = ''
  collapsed.value = false
  loading.value = true
  await scrollToBottom()

  try {
    messages.value.push({ role: 'ai', html: renderAnswer(await askDeepWiki(q)) })
    await revealAnswer()
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e)
    await scrollToBottom()
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="ask-ai">
    <div
      v-if="messages.length || loading || error"
      ref="body"
      class="ask-ai__thread"
      :class="{ collapsed }"
    >
      <div class="ask-ai__thread-head">
        <button
          type="button"
          class="ask-ai__toggle"
          :aria-expanded="!collapsed"
          :aria-label="collapsed ? labels.expand : labels.collapse"
          @click="collapsed = !collapsed"
        >
          <span aria-hidden="true">✦</span>
          {{ labels.ask }}
          <span class="ask-ai__chevron" aria-hidden="true">{{ collapsed ? '⌃' : '⌄' }}</span>
        </button>
        <button type="button" class="ask-ai__clear" @click="reset">{{ labels.clear }}</button>
      </div>

      <div v-show="!collapsed" class="ask-ai__thread-body">
        <template v-for="(message, index) in messages" :key="index">
          <p v-if="message.role === 'user'" class="ask-ai__msg ask-ai__msg--user">
            {{ message.text }}
          </p>
          <div v-else class="ask-ai__msg ask-ai__msg--ai" v-html="message.html"></div>
        </template>

        <p v-if="loading" class="ask-ai__status">{{ labels.sending }}</p>
        <p v-if="error" class="ask-ai__status ask-ai__status--error">{{ labels.failed }}{{ error }}</p>

        <p class="ask-ai__note">
          {{ labels.note }}
          <a :href="`https://deepwiki.com/${repo}`" target="_blank" rel="noopener noreferrer">
            DeepWiki ↗
          </a>
        </p>
      </div>
    </div>

    <form class="ask-ai__composer" @submit.prevent="ask">
      <textarea
        ref="input"
        v-model="question"
        rows="1"
        :placeholder="labels.placeholder"
        @keydown.enter.exact.prevent="ask"
        @input="autoGrow"
      ></textarea>

      <div class="ask-ai__bar">
        <div ref="scopeEl" class="ask-ai__scope">
          <button
            type="button"
            class="ask-ai__scope-btn"
            :aria-expanded="scopeOpen"
            @click="scopeOpen = !scopeOpen"
          >
            <span aria-hidden="true">✦</span>
            {{ labels.ask }}
            <span class="ask-ai__scope-current">{{ scopeLabel }}</span>
            <span class="ask-ai__chevron" aria-hidden="true">⌄</span>
          </button>

          <div v-if="scopeOpen" class="ask-ai__scope-menu" role="menu">
            <button
              type="button"
              role="menuitem"
              :class="{ active: scope === 'page' }"
              @click="setScope('page')"
            >
              <span class="ask-ai__check" aria-hidden="true">{{ scope === 'page' ? '✓' : '' }}</span>
              {{ labels.scopePage }}
            </button>
            <button
              type="button"
              role="menuitem"
              :class="{ active: scope === 'repo' }"
              @click="setScope('repo')"
            >
              <span class="ask-ai__check" aria-hidden="true">{{ scope === 'repo' ? '✓' : '' }}</span>
              {{ labels.scopeRepo }}
            </button>
          </div>
        </div>

        <button
          class="ask-ai__send"
          type="submit"
          :disabled="loading || !question.trim()"
          :aria-label="labels.send"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path
              d="M12 19V5M5 12l7-7 7 7"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </button>
      </div>
    </form>
  </div>
</template>
