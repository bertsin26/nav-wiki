<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { useData, useRoute, inBrowser } from 'vitepress'
import { onMounted, watch, nextTick } from 'vue'

const { lang } = useData()
const route = useRoute()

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
  <DefaultTheme.Layout />
</template>
