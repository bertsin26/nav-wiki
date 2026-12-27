<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { useFloating, offset, flip, shift, arrow, autoUpdate } from '@floating-ui/vue'
import manifest from '../image-manifest.json'

export interface HotspotPin {
  id: number
  x: number
  y: number
  title: string
  body: string
}

type ImageMeta = {
  width: number
  height: number
  variants: { src: string; width: number }[]
}

const props = defineProps<{
  src: string
  alt: string
  caption?: string
  hotspots: HotspotPin[]
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))

const activeId = ref<number | null>(null)
const pinEls = new Map<number, HTMLElement>()
const referenceEl = ref<HTMLElement | null>(null)
const floatingEl = ref<HTMLElement | null>(null)
const arrowEl = ref<HTMLElement | null>(null)

const { floatingStyles, placement, middlewareData } = useFloating(referenceEl, floatingEl, {
  placement: 'top',
  whileElementsMounted: autoUpdate,
  middleware: [
    offset(10),
    flip({ fallbackPlacements: ['bottom', 'right', 'left'] }),
    shift({ padding: 10 }),
    arrow({ element: arrowEl })
  ]
})

function setPinRef(id: number, el: unknown) {
  if (el instanceof HTMLElement) {
    pinEls.set(id, el)
    if (activeId.value === id) referenceEl.value = el
  } else {
    pinEls.delete(id)
  }
}

function selectPin(id: number) {
  activeId.value = id
  referenceEl.value = pinEls.get(id) ?? null
}

function togglePin(id: number) {
  if (activeId.value === id) {
    activeId.value = null
    referenceEl.value = null
  } else {
    selectPin(id)
  }
}

const activeSpot = computed(() => props.hotspots.find((h) => h.id === activeId.value) ?? null)

const arrowStyle = computed(() => {
  const data = middlewareData.value.arrow
  const side = placement.value.split('-')[0]
  const staticSide = ({ top: 'bottom', right: 'left', bottom: 'top', left: 'right' } as Record<string, string>)[side] || 'bottom'
  return {
    left: data?.x != null ? `${data.x}px` : '',
    top: data?.y != null ? `${data.y}px` : '',
    [staticSide]: '-5px'
  }
})

const meta = computed<ImageMeta | undefined>(
  () => (manifest as Record<string, ImageMeta>)[props.src]
)
const srcset = computed(() => {
  const info = meta.value
  if (!info) return undefined
  return [
    ...info.variants.map((v) => `${withBase(v.src)} ${v.width}w`),
    `${withBase(props.src)} ${info.width}w`
  ].join(', ')
})
</script>

<template>
  <figure class="nw-hotspot" @mouseleave="activeId = null">
    <div class="nw-hotspot__stage">
      <img
        :src="withBase(src)"
        :srcset="srcset"
        sizes="(min-width: 960px) 760px, calc(100vw - 48px)"
        :width="meta?.width"
        :height="meta?.height"
        :alt="alt"
        loading="lazy"
        decoding="async"
      />

      <button
        v-for="spot in hotspots"
        :key="spot.id"
        :ref="(el) => setPinRef(spot.id, el)"
        type="button"
        class="nw-hotspot__pin"
        :class="{ 'is-active': activeId === spot.id }"
        :style="{ left: `${spot.x}%`, top: `${spot.y}%` }"
        :aria-label="`${spot.id}. ${spot.title}`"
        @mouseenter="selectPin(spot.id)"
        @focus="selectPin(spot.id)"
        @click="togglePin(spot.id)"
      >
        <span>{{ spot.id }}</span>
      </button>

      <div
        v-if="activeSpot"
        ref="floatingEl"
        class="nw-hotspot__popover"
        :style="floatingStyles"
        role="tooltip"
      >
        <div ref="arrowEl" class="nw-hotspot__arrow" :style="arrowStyle" />
        <div class="nw-hotspot__pop-head">
          <span class="nw-hotspot__pop-num">{{ activeSpot.id }}</span>
          <strong>{{ activeSpot.title }}</strong>
        </div>
        <p class="nw-hotspot__pop-body">{{ activeSpot.body }}</p>
      </div>
    </div>

    <div class="nw-hotspot__legend">
      <button
        v-for="spot in hotspots"
        :key="spot.id"
        type="button"
        class="nw-hotspot__chip"
        :class="{ 'is-active': activeId === spot.id }"
        @mouseenter="selectPin(spot.id)"
        @click="togglePin(spot.id)"
      >
        <span class="nw-hotspot__chip-num">{{ spot.id }}</span>
        <span>{{ spot.title }}</span>
      </button>
    </div>

    <figcaption v-if="caption" class="nw-hotspot__caption">
      <span>{{ caption }}</span>
      <a :href="withBase(src)" target="_blank" rel="noopener noreferrer">
        {{ isZh ? '查看原图 ↗' : 'Full image ↗' }}
      </a>
    </figcaption>
  </figure>
</template>
