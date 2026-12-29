<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, inBrowser } from 'vitepress'
import { computed, onBeforeUnmount, onMounted, watch, nextTick } from 'vue'
import type { WikiMeta } from '../shared'
import BrandLogo from './components/BrandLogo.vue'
import ToasterHost from './components/ToasterHost.vue'
import ImageLightbox from './components/ImageLightbox.vue'
import { showToast } from './components/toastBus'

const { lang, theme } = useData()
const route = useRoute()

const meta = computed<WikiMeta | undefined>(() => (theme.value as { dw?: WikiMeta }).dw)
const repoShort = computed(() => meta.value?.repo.split('/').pop() ?? '')
const isZh = computed(() => lang.value.startsWith('zh'))

function applyCopyTitles() {
  if (!inBrowser) return
  const title = lang.value.startsWith('zh') ? '复制代码' : 'Copy code'
  document.querySelectorAll<HTMLButtonElement>('button.copy').forEach((button) => {
    button.title = title
  })
}

function handleDocumentClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target) return
  if (target.closest('button.copy')) {
    showToast(isZh.value ? '已复制命令' : 'Copied')
  }
}

onMounted(() => {
  applyCopyTitles()
  if (inBrowser) document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  if (inBrowser) document.removeEventListener('click', handleDocumentClick)
})

watch([lang, () => route.path], async () => {
  await nextTick()
  applyCopyTitles()
})
</script>

<template>
  <DefaultTheme.Layout>
    <template #nav-bar-title-before>
      <BrandLogo />
    </template>

    <template #nav-bar-title-after>
      <span v-if="repoShort" class="dw-repo">{{ repoShort }}</span>
    </template>

    <template #nav-bar-content-after>
      <a
        v-if="meta"
        class="dw-nav-btn"
        :href="'https://github.com/ManifoldTechLtd/Odin-Nav-Stack2'"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub
      </a>
    </template>

    <template #sidebar-nav-after>
      <p v-if="meta?.updated" class="dw-indexed">
        {{ isZh ? '最后更新' : 'Updated' }}: {{ meta.updated }}
        <span v-if="meta.commit">({{ meta.commit }})</span>
      </p>
    </template>

    <template #layout-bottom>
      <AskAi />
      <FeedbackButton />
      <ToasterHost />
      <ImageLightbox />
    </template>
  </DefaultTheme.Layout>
</template>
