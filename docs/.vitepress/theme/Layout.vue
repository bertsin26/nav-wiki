<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, inBrowser } from 'vitepress'
import { computed, onMounted, watch, nextTick } from 'vue'
import type { WikiMeta } from '../shared'
import BrandLogo from './components/BrandLogo.vue'

const { lang, theme } = useData()
const route = useRoute()

const meta = computed<WikiMeta | undefined>(() => (theme.value as { dw?: WikiMeta }).dw)
const repoShort = computed(() => meta.value?.repo.split('/').pop() ?? '')
const isZh = computed(() => lang.value.startsWith('zh'))

// VitePress 1.x bakes the copy-button tooltip into the HTML at build time, so
// it cannot differ per locale through config. Patch it on the client instead.
function applyCopyTitles() {
  if (!inBrowser) return
  const title = lang.value.startsWith('zh') ? '复制代码' : 'Copy code'
  document.querySelectorAll<HTMLButtonElement>('button.copy').forEach((button) => {
    button.title = title
  })
}

onMounted(applyCopyTitles)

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
        :href="`https://github.com/${meta.repo}`"
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub
      </a>
    </template>

    <template #sidebar-nav-before>
      <p v-if="meta?.updated" class="dw-indexed">
        {{ isZh ? '最后更新' : 'Updated' }}: {{ meta.updated }}
        <span v-if="meta.commit">({{ meta.commit }})</span>
      </p>
    </template>

    <template #layout-bottom>
      <AskAi />
    </template>
  </DefaultTheme.Layout>
</template>
