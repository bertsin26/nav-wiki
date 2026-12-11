<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { useData } from 'vitepress'
import type { WikiMeta } from '../../shared'
import { renderAnswer } from './askAiMarkdown'

const ENDPOINT = 'https://mcp.deepwiki.com/mcp'
const TIMEOUT_MS = 90_000

const { lang, theme, page, frontmatter } = useData()

const isZh = computed(() => lang.value.startsWith('zh'))
const repo = computed(() => (theme.value as { dw?: WikiMeta }).dw?.repo ?? 'bertsin26/nav-wiki')
const pageTitle = computed(() => frontmatter.value.title ?? page.value.relativePath)

const labels = computed(() =>
  isZh.value
    ? {
        title: 'Ask AI',
        placeholder: '问点什么，比如：ONS2 的局部规划用的什么？',
        send: '发送',
        sending: '生成中…',
        empty: '还没有提问。',
        failed: '请求失败：',
        note: '答案由 DeepWiki（Devin）根据本仓库索引生成，可能落后于页面。',
        close: '关闭'
      }
    : {
        title: 'Ask AI',
        placeholder: 'Ask anything, e.g. what local planner does ONS2 use?',
        send: 'Send',
        sending: 'Thinking…',
        empty: 'No questions yet.',
        failed: 'Request failed: ',
        note: 'Answers come from DeepWiki (Devin) indexing this repository and may lag behind the pages.',
        close: 'Close'
      }
)

interface Message {
  role: 'user' | 'ai'
  text?: string
  html?: string
}

const open = ref(false)
const question = ref('')
const loading = ref(false)
const error = ref('')
const messages = ref<Message[]>([])
const body = ref<HTMLElement | null>(null)

async function scrollToBottom() {
  await nextTick()
  if (body.value) body.value.scrollTop = body.value.scrollHeight
}

/** Long answers start at the top of the panel instead of being cut off by the scroll. */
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
  const context = `${isZh.value ? '当前页面' : 'Current page'}: ${pageTitle.value} (${page.value.relativePath})`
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
          arguments: { repoName: repo.value, question: `${context}\n${q}` }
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
    <button v-if="!open" class="ask-ai__fab" type="button" @click="open = true">
      <span aria-hidden="true">✦</span>
      {{ labels.title }}
    </button>

    <section v-else class="ask-ai__panel" role="dialog" :aria-label="labels.title">
      <header class="ask-ai__head">
        <span class="ask-ai__title">
          <span aria-hidden="true">✦</span>
          {{ labels.title }}
        </span>
        <button class="ask-ai__close" type="button" :aria-label="labels.close" @click="open = false">
          ×
        </button>
      </header>

      <div ref="body" class="ask-ai__body">
        <p v-if="!messages.length" class="ask-ai__empty">{{ labels.empty }}</p>

        <template v-for="(message, index) in messages" :key="index">
          <p v-if="message.role === 'user'" class="ask-ai__msg ask-ai__msg--user">
            {{ message.text }}
          </p>
          <div v-else class="ask-ai__msg ask-ai__msg--ai" v-html="message.html"></div>
        </template>

        <p v-if="loading" class="ask-ai__status">{{ labels.sending }}</p>
        <p v-if="error" class="ask-ai__status ask-ai__status--error">{{ labels.failed }}{{ error }}</p>
      </div>

      <p class="ask-ai__note">
        {{ labels.note }}
        <a :href="`https://deepwiki.com/${repo}`" target="_blank" rel="noopener noreferrer">DeepWiki ↗</a>
      </p>

      <form class="ask-ai__form" @submit.prevent="ask">
        <textarea
          v-model="question"
          rows="2"
          :placeholder="labels.placeholder"
          @keydown.enter.exact.prevent="ask"
        ></textarea>
        <button type="submit" :disabled="loading || !question.trim()">
          {{ loading ? labels.sending : labels.send }}
        </button>
      </form>
    </section>
  </div>
</template>
