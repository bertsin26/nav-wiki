<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import manifest from '../image-manifest.json'

type ImageMeta = {
  width: number
  height: number
  variants: { src: string; width: number }[]
}

const props = defineProps<{
  src: string
  alt: string
  caption: string
  n?: number
  priority?: boolean
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const resolvedSrc = computed(() => withBase(props.src))
const meta = computed<ImageMeta | undefined>(
  () => (manifest as Record<string, ImageMeta>)[props.src]
)
const srcset = computed(() => {
  const info = meta.value
  if (!info) return undefined
  return [
    ...info.variants.map((v) => `${withBase(v.src)} ${v.width}w`),
    `${resolvedSrc.value} ${info.width}w`
  ].join(', ')
})
</script>

<template>
  <figure class="wiki-figure">
    <img
      :src="resolvedSrc"
      :srcset="srcset"
      sizes="(min-width: 768px) 688px, calc(100vw - 48px)"
      :width="meta?.width"
      :height="meta?.height"
      :alt="alt"
      :loading="priority ? 'eager' : 'lazy'"
      :fetchpriority="priority ? 'high' : undefined"
      decoding="async"
    />
    <figcaption>
      <span v-if="n" class="wiki-figure__n">Figure {{ n }}</span>
      <span class="wiki-figure__caption">{{ caption }}</span>
      <a class="wiki-figure__open" :href="resolvedSrc" target="_blank" rel="noopener noreferrer">
        {{ isZh ? '查看原图 ↗' : 'Open full-size image ↗' }}
      </a>
    </figcaption>
  </figure>
</template>
