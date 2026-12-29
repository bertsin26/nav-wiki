<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { inBrowser, useData } from 'vitepress'

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))

const visible = ref(false)
const imageSrc = ref('')
const caption = ref('')
let previousOverflow = ''

function open(img: HTMLImageElement) {
  imageSrc.value = img.dataset.fullSrc || img.currentSrc || img.src
  caption.value = img.dataset.caption || img.alt || ''
  if (!imageSrc.value) return
  visible.value = true
  if (inBrowser) {
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
}

function close() {
  visible.value = false
  if (inBrowser) {
    document.body.style.overflow = previousOverflow
  }
}

function handleDocumentClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null
  if (!target || !(target instanceof HTMLImageElement)) return
  if (!target.closest('.vp-doc')) return
  if (target.closest('a, button') || target.hasAttribute('data-no-zoom')) return
  e.preventDefault()
  open(target)
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && visible.value) close()
}

onMounted(() => {
  if (!inBrowser) return
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  if (!inBrowser) return
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleKeydown)
  document.body.style.overflow = previousOverflow
})
</script>

<template>
  <Transition name="nw-lightbox-fade">
    <div
      v-if="visible"
      class="nw-lightbox"
      role="dialog"
      aria-modal="true"
      :aria-label="isZh ? '图片预览' : 'Image preview'"
      @click="close"
    >
      <div class="nw-lightbox__actions" @click.stop>
        <a
          class="nw-lightbox__action"
          :href="imageSrc"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="isZh ? '在新标签页打开原图' : 'Open original image in a new tab'"
          :title="isZh ? '打开原图' : 'Open original'"
        >↗</a>
        <button
          type="button"
          class="nw-lightbox__action"
          :aria-label="isZh ? '关闭图片预览' : 'Close image preview'"
          :title="isZh ? '关闭' : 'Close'"
          @click="close"
        >×</button>
      </div>
      <img class="nw-lightbox__image" :src="imageSrc" :alt="caption" @click="close" />
      <div v-if="caption" class="nw-lightbox__caption" @click.stop>{{ caption }}</div>
    </div>
  </Transition>
</template>

<style scoped>
.nw-lightbox {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 5vh 4vw;
  background: rgba(15, 23, 42, 0.84);
  backdrop-filter: blur(6px);
  cursor: zoom-out;
}

.nw-lightbox__actions {
  position: absolute;
  top: 18px;
  right: 20px;
  display: flex;
  gap: 8px;
  cursor: default;
}

.nw-lightbox__action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.92);
  font-size: 21px;
  line-height: 1;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s, border-color 0.15s;
}

.nw-lightbox__action:hover {
  background: rgba(255, 255, 255, 0.18);
  border-color: rgba(255, 255, 255, 0.34);
}

.nw-lightbox__image {
  display: block;
  max-width: 92vw;
  max-height: 84vh;
  object-fit: contain;
  border-radius: 8px;
  background: #ffffff;
  cursor: zoom-out;
  box-shadow: 0 18px 60px rgba(0, 0, 0, 0.35);
}

.nw-lightbox__caption {
  max-width: min(860px, 92vw);
  margin-top: 14px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 13.5px;
  line-height: 1.55;
  text-align: center;
  cursor: default;
}

.nw-lightbox-fade-enter-active,
.nw-lightbox-fade-leave-active {
  transition: opacity 0.18s ease;
}

.nw-lightbox-fade-enter-from,
.nw-lightbox-fade-leave-to {
  opacity: 0;
}
</style>
