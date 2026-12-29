<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useData, withBase } from 'vitepress'
import emblaCarouselVue from 'embla-carousel-vue'
import manifest from '../image-manifest.json'

export interface CarouselStep {
  tag?: string
  title: string
  summary: string
  image: string
  alt: string
}

type ImageMeta = {
  width: number
  height: number
  variants: { src: string; width: number }[]
}

const props = defineProps<{
  steps: CarouselStep[]
  title?: string
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))

const [emblaRef, emblaApi] = emblaCarouselVue({ loop: false, align: 'start', dragFree: false })
const selected = ref(0)
const canPrev = ref(false)
const canNext = ref(true)

function syncState() {
  const api = emblaApi.value
  if (!api) return
  selected.value = api.selectedScrollSnap()
  canPrev.value = api.canScrollPrev()
  canNext.value = api.canScrollNext()
}

watch(emblaApi, (api) => {
  if (!api) return
  syncState()
  api.on('select', syncState)
  api.on('reInit', syncState)
})

onBeforeUnmount(() => {
  const api = emblaApi.value
  if (!api) return
  api.off('select', syncState)
  api.off('reInit', syncState)
})

function goTo(index: number) {
  emblaApi.value?.scrollTo(index)
}
function prev() {
  emblaApi.value?.scrollPrev()
}
function next() {
  emblaApi.value?.scrollNext()
}

function resolveSrcset(src: string) {
  const info = (manifest as Record<string, ImageMeta>)[src]
  if (!info) return undefined
  return [
    ...info.variants.map((v) => `${withBase(v.src)} ${v.width}w`),
    `${withBase(src)} ${info.width}w`
  ].join(', ')
}

function resolveMeta(src: string) {
  return (manifest as Record<string, ImageMeta>)[src]
}

const currentStep = computed(() => props.steps[selected.value] ?? props.steps[0])
</script>

<template>
  <div class="nw-carousel">
    <div class="nw-carousel__header">
      <div class="nw-carousel__tabs" role="tablist">
        <button
          v-for="(step, idx) in steps"
          :key="idx"
          type="button"
          role="tab"
          class="nw-carousel__tab"
          :class="{ 'is-active': selected === idx }"
          :aria-selected="selected === idx"
          @click="goTo(idx)"
        >
          <span class="nw-carousel__step-num">{{ idx + 1 }}</span>
          <span class="nw-carousel__tab-label">{{ step.tag || step.title }}</span>
        </button>
      </div>
      <div class="nw-carousel__nav">
        <button
          type="button"
          class="nw-icon-btn"
          :disabled="!canPrev"
          :aria-label="isZh ? '上一步' : 'Previous step'"
          @click="prev"
        >
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 15l-5-5 5-5"/></svg>
        </button>
        <span class="nw-carousel__counter">{{ selected + 1 }} / {{ steps.length }}</span>
        <button
          type="button"
          class="nw-icon-btn"
          :disabled="!canNext"
          :aria-label="isZh ? '下一步' : 'Next step'"
          @click="next"
        >
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 5l5 5-5 5"/></svg>
        </button>
      </div>
    </div>

    <div ref="emblaRef" class="nw-carousel__viewport">
      <div class="nw-carousel__track">
        <div v-for="(step, idx) in steps" :key="idx" class="nw-carousel__slide">
          <div class="nw-carousel__media">
            <img
              :src="withBase(step.image)"
              :srcset="resolveSrcset(step.image)"
              sizes="(min-width: 960px) 760px, calc(100vw - 48px)"
              :width="resolveMeta(step.image)?.width"
              :height="resolveMeta(step.image)?.height"
              :alt="step.alt"
              :data-full-src="withBase(step.image)"
              :data-caption="step.title + ' — ' + step.summary"
              :loading="idx === 0 ? 'eager' : 'lazy'"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </div>

    <div v-if="currentStep" class="nw-carousel__footer">
      <div class="nw-carousel__copy">
        <span class="nw-carousel__pill">{{ selected + 1 }} / {{ steps.length }}</span>
        <div>
          <div class="nw-carousel__title">{{ currentStep.title }}</div>
          <p class="nw-carousel__summary">{{ currentStep.summary }}</p>
        </div>
      </div>
      <a
        class="nw-carousel__open"
        :href="withBase(currentStep.image)"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ isZh ? '查看原图 ↗' : 'Full image ↗' }}
      </a>
    </div>
  </div>
</template>
