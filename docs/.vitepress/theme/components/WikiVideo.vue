<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const props = defineProps<{
  src: string
  webm?: string
  poster?: string
  caption?: string
  title?: string
  duration?: string
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const resolvedSrc = computed(() => withBase(props.src))
const resolvedWebm = computed(() => (props.webm ? withBase(props.webm) : ''))
const resolvedPoster = computed(() => (props.poster ? withBase(props.poster) : ''))

const mimeType = computed(() => {
  const path = props.src.split(/[?#]/)[0].toLowerCase()
  if (path.endsWith('.webm')) return 'video/webm'
  if (path.endsWith('.ogv') || path.endsWith('.ogg')) return 'video/ogg'
  if (path.endsWith('.mov')) return 'video/quicktime'
  return 'video/mp4'
})
</script>

<template>
  <figure class="wiki-figure wiki-video">
    <div v-if="title || duration" class="wiki-video__bar">
      <strong v-if="title" class="wiki-video__title">{{ title }}</strong>
      <span v-if="duration" class="wiki-video__dur">{{ duration }}</span>
    </div>
    <video controls playsinline preload="metadata" :poster="resolvedPoster || undefined">
      <source v-if="resolvedWebm" :src="resolvedWebm" type="video/webm" />
      <source :src="resolvedSrc" :type="mimeType" />
      {{ isZh ? '你的浏览器不支持视频播放。' : 'Your browser does not support video playback.' }}
    </video>
    <figcaption>
      <span v-if="caption" class="wiki-figure__caption">{{ caption }}</span>
      <a class="wiki-figure__open" :href="resolvedSrc" target="_blank" rel="noopener noreferrer">
        {{ isZh ? '打开原视频 ↗' : 'Open video ↗' }}
      </a>
    </figcaption>
  </figure>
</template>
