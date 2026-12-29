<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

interface Category {
  id: string
  repo: string
  zh: string
  en: string
}

const categories: Category[] = [
  { id: 'ons2', repo: 'ManifoldTechLtd/Odin-Nav-Stack2', zh: 'ONS2 导航栈', en: 'ONS2 navigation stack' },
  { id: 'real2sim', repo: 'ManifoldTechLtd/MT-Real2Sim-Tutorial', zh: 'MT-Real2Sim 仿真', en: 'MT-Real2Sim simulator' },
  { id: 'sru-odin', repo: 'ManifoldTechLtd/SRU-Odin', zh: 'SRU-Odin', en: 'SRU-Odin' },
  { id: 'manifold4d', repo: 'ManifoldTechLtd/Manifold4D', zh: 'Manifold4D', en: 'Manifold4D' },
  { id: 'wiki', repo: 'bertsin26/nav-wiki', zh: '站点与文档', en: 'Site and docs' }
]

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))

const labels = computed(() =>
  isZh.value
    ? {
        fab: '问题反馈',
        heading: '问题反馈',
        category: '问题类型',
        target: '将提交到',
        title: '问题标题',
        titlePlaceholder: '一句话概括问题，例如：ONS2 装机卡在第 3 步',
        detail: '问题描述',
        detailPlaceholder: '复现步骤、报错信息、使用的版本与硬件环境',
        attachments: '附件',
        attachmentsHint: '截图、日志或录屏，提交后需在 GitHub 页面手动拖入编辑框。',
        chooseFiles: '选择文件',
        contact: '联系方式',
        contactPlaceholder: '便于回复，可填邮箱或微信号',
        note: '点击发送后会在新标签页打开对应仓库的 Issue 页面，标题与正文已自动填好；附件无法随链接携带，请在该页面拖入编辑框。',
        cancel: '取消',
        send: '发送',
        missing: '请填写问题标题、问题描述与联系方式。',
        doneTitle: '已在浏览器打开 Issue 页面',
        doneBody: '请确认内容后点击 Submit 提交。若选择了附件，请把下列文件拖入编辑框：',
        doneNoFiles: '未选择附件，可直接提交。',
        doneClose: '完成'
      }
    : {
        fab: 'Feedback',
        heading: 'Report an issue',
        category: 'Category',
        target: 'Will be filed in',
        title: 'Title',
        titlePlaceholder: 'One-line summary, e.g. ONS2 install stuck at step 3',
        detail: 'Description',
        detailPlaceholder: 'Steps to reproduce, error messages, versions and hardware',
        attachments: 'Attachments',
        attachmentsHint: 'Screenshots, logs or recordings; drag them into the GitHub editor after redirect.',
        chooseFiles: 'Choose files',
        contact: 'Contact',
        contactPlaceholder: 'So we can reply: email or chat handle',
        note: 'Sending opens the matching repository issue page in a new tab with the title and body pre-filled. Attachments cannot travel through the link, so drag them into the editor there.',
        cancel: 'Cancel',
        send: 'Send',
        missing: 'Please fill in the title, description and contact.',
        doneTitle: 'Issue page opened in your browser',
        doneBody: 'Review the content and press Submit. If you picked attachments, drag these files into the editor:',
        doneNoFiles: 'No attachment selected; you can submit right away.',
        doneClose: 'Done'
      }
)

const dialogRef = ref<HTMLDialogElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const categoryId = ref(categories[0].id)
const title = ref('')
const detail = ref('')
const contact = ref('')
const files = ref<File[]>([])
const error = ref('')
const submitted = ref(false)

const category = computed(() => categories.find((item) => item.id === categoryId.value) ?? categories[0])

function open() {
  error.value = ''
  submitted.value = false
  dialogRef.value?.showModal()
}

function close() {
  dialogRef.value?.close()
  if (submitted.value) reset()
}

function reset() {
  categoryId.value = categories[0].id
  title.value = ''
  detail.value = ''
  contact.value = ''
  files.value = []
  if (fileInput.value) fileInput.value.value = ''
}

function onFilesChange(event: Event) {
  const input = event.target as HTMLInputElement
  files.value = input.files ? Array.from(input.files) : []
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function buildBody() {
  const lines = [
    detail.value.trim(),
    '',
    isZh.value ? '### 页面' : '### Page',
    typeof window === 'undefined' ? '' : window.location.href,
    '',
    isZh.value ? '### 联系方式' : '### Contact',
    contact.value.trim()
  ]
  if (files.value.length) {
    lines.push('', isZh.value ? '### 附件' : '### Attachments')
    for (const file of files.value) lines.push(`- ${file.name} (${formatSize(file.size)})`)
  }
  return lines.join('\n')
}

function submit() {
  if (!title.value.trim() || !detail.value.trim() || !contact.value.trim()) {
    error.value = labels.value.missing
    return
  }
  error.value = ''
  const params = new URLSearchParams({ title: title.value.trim(), body: buildBody() })
  window.open(`https://github.com/${category.value.repo}/issues/new?${params.toString()}`, '_blank', 'noopener')
  submitted.value = true
}
</script>

<template>
  <button type="button" class="fb-fab" @click="open">
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path
        d="M4 5h16v11H9l-5 4V5z"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linejoin="round"
      />
    </svg>
    {{ labels.fab }}
  </button>

  <dialog ref="dialogRef" class="fb-dialog">
    <form v-if="!submitted" class="fb-form" @submit.prevent="submit">
      <header class="fb-head">
        <h2>{{ labels.heading }}</h2>
        <button type="button" class="fb-close" aria-label="close" @click="close">✕</button>
      </header>

      <div class="fb-field">
        <span>{{ labels.category }}</span>
        <div class="fb-cats" role="radiogroup">
          <button
            v-for="item in categories"
            :key="item.id"
            type="button"
            role="radio"
            :aria-checked="categoryId === item.id"
            :class="{ active: categoryId === item.id }"
            @click="categoryId = item.id"
          >
            {{ isZh ? item.zh : item.en }}
          </button>
        </div>
      </div>

      <p class="fb-target">
        {{ labels.target }}
        <code>{{ category.repo }}</code>
      </p>

      <label class="fb-field">
        <span>{{ labels.title }}</span>
        <input v-model="title" type="text" :placeholder="labels.titlePlaceholder" />
      </label>

      <label class="fb-field">
        <span>{{ labels.detail }}</span>
        <textarea v-model="detail" rows="5" :placeholder="labels.detailPlaceholder"></textarea>
      </label>

      <div class="fb-field">
        <span>{{ labels.attachments }}</span>
        <div class="fb-files">
          <button type="button" class="fb-pick" @click="fileInput?.click()">{{ labels.chooseFiles }}</button>
          <ul v-if="files.length">
            <li v-for="file in files" :key="file.name">
              {{ file.name }} · {{ formatSize(file.size) }}
            </li>
          </ul>
        </div>
        <input ref="fileInput" class="fb-hidden" type="file" multiple @change="onFilesChange" />
        <p class="fb-hint">{{ labels.attachmentsHint }}</p>
      </div>

      <label class="fb-field">
        <span>{{ labels.contact }}</span>
        <input v-model="contact" type="text" :placeholder="labels.contactPlaceholder" />
      </label>

      <p class="fb-hint">{{ labels.note }}</p>
      <p v-if="error" class="fb-error">{{ error }}</p>

      <footer class="fb-foot">
        <button type="button" class="fb-btn" @click="close">{{ labels.cancel }}</button>
        <button type="submit" class="fb-btn fb-btn--primary">{{ labels.send }}</button>
      </footer>
    </form>

    <div v-else class="fb-form">
      <header class="fb-head">
        <h2>{{ labels.doneTitle }}</h2>
        <button type="button" class="fb-close" aria-label="close" @click="close">✕</button>
      </header>

      <p>{{ files.length ? labels.doneBody : labels.doneNoFiles }}</p>
      <ul v-if="files.length" class="fb-done-files">
        <li v-for="file in files" :key="file.name">{{ file.name }}</li>
      </ul>

      <footer class="fb-foot">
        <button type="button" class="fb-btn fb-btn--primary" @click="close">{{ labels.doneClose }}</button>
      </footer>
    </div>
  </dialog>
</template>
