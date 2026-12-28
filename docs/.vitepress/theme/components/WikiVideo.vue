<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'

const props = defineProps<{
  src: string
  webm?: string
  poster?: string
  caption?: string
  title?: string
  duration?: string
  subtitleSrc?: string
  subtitleLang?: string
  subtitleLabel?: string
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const resolvedSrc = computed(() => withBase(props.src))
const resolvedWebm = computed(() => (props.webm ? withBase(props.webm) : ''))
const resolvedPoster = computed(() => (props.poster ? withBase(props.poster) : ''))
const resolvedSubtitle = computed(() => (props.subtitleSrc ? withBase(props.subtitleSrc) : ''))

const mimeType = computed(() => {
  const path = props.src.split(/[?#]/)[0].toLowerCase()
  if (path.endsWith('.webm')) return 'video/webm'
  if (path.endsWith('.ogv') || path.endsWith('.ogg')) return 'video/ogg'
  if (path.endsWith('.mov')) return 'video/quicktime'
  return 'video/mp4'
})

// Progressive loading: nothing until the figure nears the viewport, then metadata,
// then a full pre-buffer once the reader hovers or presses on the player.
const preloadMode = ref<'none' | 'metadata' | 'auto'>('none')
const figureEl = ref<HTMLElement | null>(null)
const videoEl = ref<HTMLVideoElement | null>(null)
const isBuffering = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!figureEl.value || typeof IntersectionObserver === 'undefined') {
    preloadMode.value = 'metadata'
    return
  }
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        if (preloadMode.value === 'none') preloadMode.value = 'metadata'
        observer?.disconnect()
        observer = undefined
      }
    },
    { rootMargin: '300px' }
  )
  observer.observe(figureEl.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = undefined
})

function prebuffer() {
  if (preloadMode.value !== 'auto') preloadMode.value = 'auto'
}

function onWaiting() {
  if (videoEl.value && !videoEl.value.paused) isBuffering.value = true
}

function clearBuffering() {
  isBuffering.value = false
}

function showSubtitleTrack() {
  if (!resolvedSubtitle.value || !videoEl.value) return
  const tracks = videoEl.value.textTracks
  for (let i = 0; i < tracks.length; i++) {
    tracks[i].mode = 'showing'
  }
}
</script>

<template>
  <figure ref="figureEl" class="wiki-figure wiki-video">
    <div v-if="title || duration" class="wiki-video__bar">
      <strong v-if="title" class="wiki-video__title">{{ title }}</strong>
      <span v-if="duration" class="wiki-video__dur">{{ duration }}</span>
    </div>
    <div class="wiki-video__stage">
      <video
        :key="resolvedSrc"
        ref="videoEl"
        controls
        playsinline
        :preload="preloadMode"
        :poster="resolvedPoster || undefined"
        @mouseenter="prebuffer"
        @pointerdown="prebuffer"
        @waiting="onWaiting"
        @playing="clearBuffering"
        @canplay="clearBuffering"
        @pause="clearBuffering"
        @ended="clearBuffering"
        @error="clearBuffering"
        @loadedmetadata="showSubtitleTrack"
      >
        <source :src="resolvedSrc" :type="mimeType" />
        <source v-if="resolvedWebm" :src="resolvedWebm" type="video/webm" />
        <track
          v-if="resolvedSubtitle"
          kind="subtitles"
          :src="resolvedSubtitle"
          :srclang="subtitleLang || 'en'"
          :label="subtitleLabel || 'English'"
          default
        />
        {{ isZh ? '你的浏览器不支持视频播放。' : 'Your browser does not support video playback.' }}
      </video>
      <span v-if="isBuffering" class="wiki-video__loading">{{ isZh ? '缓冲中…' : 'Buffering…' }}</span>
    </div>
    <figcaption>
      <span v-if="caption" class="wiki-figure__caption">{{ caption }}</span>
      <a class="wiki-figure__open" :href="resolvedSrc" target="_blank" rel="noopener noreferrer">
        {{ isZh ? '打开原视频 ↗' : 'Open video ↗' }}
      </a>
    </figcaption>
  </figure>
</template>
