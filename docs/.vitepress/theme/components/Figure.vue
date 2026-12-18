<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const props = defineProps<{
  src: string
  alt: string
  caption: string
  n?: number
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const resolvedSrc = computed(() => withBase(props.src))
</script>

<template>
  <figure class="wiki-figure">
    <img :src="resolvedSrc" :alt="alt" loading="lazy" decoding="async" />
    <figcaption>
      <span v-if="n" class="wiki-figure__n">Figure {{ n }}</span>
      <span class="wiki-figure__caption">{{ caption }}</span>
      <a class="wiki-figure__open" :href="resolvedSrc" target="_blank" rel="noopener noreferrer">
        {{ isZh ? '查看原图 ↗' : 'Open full-size image ↗' }}
      </a>
    </figcaption>
  </figure>
</template>
