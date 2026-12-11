<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{
  paths: string[]
}>()

const { frontmatter, lang } = useData()

const isZh = computed(() => lang.value.startsWith('zh'))
const repo = computed<string>(() => (frontmatter.value.upstream_repo ?? '').replace(/\/+$/, ''))
const ref = computed<string>(() => frontmatter.value.upstream_commit ?? '')

function href(path: string) {
  return `${repo.value}/blob/${ref.value}/${path}`
}
</script>

<template>
  <details class="dw-sources">
    <summary>{{ isZh ? '相关源文件' : 'Relevant source files' }}</summary>
    <ul>
      <li v-for="path in props.paths" :key="path">
        <a :href="href(path)" target="_blank" rel="noopener noreferrer">{{ path }}</a>
      </li>
    </ul>
  </details>
</template>
