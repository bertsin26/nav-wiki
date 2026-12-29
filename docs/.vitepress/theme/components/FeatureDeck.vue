<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useData } from 'vitepress'

export interface FeatureCardItem {
  num: string
  tag: string
  title: string
  summary: string
  useCase: string
}

const props = withDefaults(defineProps<{
  items: FeatureCardItem[]
  pageSize?: number
}>(), {
  pageSize: 3
})

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const page = ref(0)

const pageCount = computed(() => Math.max(1, Math.ceil(props.items.length / props.pageSize)))
const pageItems = computed(() => {
  const start = page.value * props.pageSize
  return props.items.slice(start, start + props.pageSize)
})
const firstIndex = computed(() => (props.items.length ? page.value * props.pageSize + 1 : 0))
const lastIndex = computed(() => Math.min(props.items.length, (page.value + 1) * props.pageSize))
const canPrev = computed(() => page.value > 0)
const canNext = computed(() => page.value < pageCount.value - 1)

watch([() => props.items.length, () => props.pageSize], () => {
  if (page.value > pageCount.value - 1) page.value = pageCount.value - 1
})

function goTo(index: number) {
  page.value = index
}
function prev() {
  if (canPrev.value) page.value -= 1
}
function next() {
  if (canNext.value) page.value += 1
}
</script>

<template>
  <div class="feature-deck">
    <div class="feature-deck__grid">
      <article v-for="item in pageItems" :key="item.num" class="feature-deck__card">
        <div class="feature-deck__top">
          <span class="feature-deck__num">{{ item.num }}</span>
          <span class="feature-deck__tag">{{ item.tag }}</span>
        </div>
        <h3 class="feature-deck__title">{{ item.title }}</h3>
        <p class="feature-deck__summary">{{ item.summary }}</p>
        <div class="feature-deck__footer">
          <span class="feature-deck__use-label">{{ isZh ? '适用：' : 'Typical use:' }}</span>
          <span>{{ item.useCase }}</span>
        </div>
      </article>
    </div>

    <div v-if="pageCount > 1" class="feature-deck__controls">
      <div class="feature-deck__progress">
        <span class="feature-deck__range">{{ firstIndex }}–{{ lastIndex }} / {{ items.length }}</span>
        <button
          v-for="index in pageCount"
          :key="index"
          type="button"
          class="feature-deck__dot"
          :class="{ 'is-active': page === index - 1 }"
          :aria-label="isZh ? `第 ${index} 页` : `Page ${index}`"
          :aria-current="page === index - 1 ? 'page' : undefined"
          @click="goTo(index - 1)"
        ></button>
      </div>
      <div class="feature-deck__nav">
        <button
          type="button"
          class="feature-deck__arrow"
          :disabled="!canPrev"
          :aria-label="isZh ? '上一页' : 'Previous page'"
          @click="prev"
        >←</button>
        <button
          type="button"
          class="feature-deck__arrow"
          :disabled="!canNext"
          :aria-label="isZh ? '下一页' : 'Next page'"
          @click="next"
        >→</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.feature-deck {
  margin: 20px 0 28px;
}

.feature-deck__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.feature-deck__card {
  display: flex;
  min-height: 188px;
  flex-direction: column;
  padding: 18px 18px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  transition: border-color 0.16s ease, background-color 0.16s ease;
}

.feature-deck__card:hover {
  border-color: var(--vp-c-brand-1);
  background: var(--vp-c-bg);
}

.feature-deck__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}

.feature-deck__num {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--vp-c-text-3);
}

.feature-deck__tag {
  max-width: 58%;
  overflow: hidden;
  padding: 3px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-2);
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.3;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.feature-deck__title {
  margin: 0 0 8px;
  padding: 0;
  border: 0;
  color: var(--vp-c-text-1);
  font-size: 15px;
  font-weight: 700;
  line-height: 1.35;
}

.feature-deck__summary {
  flex: 1;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 13.5px;
  line-height: 1.6;
}

.feature-deck__footer {
  margin-top: 14px;
  padding-top: 11px;
  border-top: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-3);
  font-size: 12.5px;
  line-height: 1.5;
}

.feature-deck__use-label {
  font-weight: 600;
}

.feature-deck__controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 14px;
}

.feature-deck__progress,
.feature-deck__nav {
  display: flex;
  align-items: center;
  gap: 8px;
}

.feature-deck__range {
  margin-right: 3px;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-text-3);
}

.feature-deck__dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--vp-c-divider);
  cursor: pointer;
  transition: width 0.16s ease, background-color 0.16s ease;
}

.feature-deck__dot:hover,
.feature-deck__dot.is-active {
  width: 20px;
  background: var(--vp-c-brand-1);
}

.feature-deck__arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  transition: border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease;
}

.feature-deck__arrow:hover:not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
  background: var(--vp-c-bg-soft);
}

.feature-deck__arrow:disabled {
  opacity: 0.36;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .feature-deck__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .feature-deck__grid {
    grid-template-columns: 1fr;
  }

  .feature-deck__card {
    min-height: 0;
  }
}
</style>
