<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

type EmbedPage = {
  label: string
  src: string
}

const props = defineProps<{
  pages: EmbedPage[]
  height?: string
}>()

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const active = ref(0)
const current = computed(() => props.pages[active.value] ?? props.pages[0])
const frameHeight = computed(() => props.height ?? 'min(78vh, 900px)')
</script>

<template>
  <div class="embed-browser" :style="{ '--embed-height': frameHeight }">
    <div class="embed-browser__tabs" role="tablist">
      <button
        v-for="(page, index) in pages"
        :key="page.src"
        type="button"
        role="tab"
        class="embed-browser__tab"
        :class="{ 'is-active': index === active }"
        :aria-selected="index === active"
        @click="active = index"
      >
        {{ page.label }}
      </button>
    </div>
    <div class="embed-browser__bar">
      <span class="embed-browser__dots" aria-hidden="true">
        <i></i><i></i><i></i>
      </span>
      <span class="embed-browser__address" :title="current.src">{{ current.src }}</span>
      <a class="embed-browser__open" :href="current.src" target="_blank" rel="noopener noreferrer">
        {{ isZh ? '新窗口打开 ↗' : 'Open in new tab ↗' }}
      </a>
    </div>
    <iframe
      :key="current.src"
      class="embed-browser__frame"
      :src="current.src"
      :title="current.label"
      loading="lazy"
      referrerpolicy="no-referrer"
      allowfullscreen
    ></iframe>
  </div>
</template>

<style scoped>
.embed-browser {
  margin: 24px 0;
  border: 1px solid var(--nw-border);
  border-radius: 12px;
  overflow: hidden;
  background: var(--nw-surface);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
}

.dark .embed-browser {
  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.38);
}

.embed-browser__tabs {
  display: flex;
  gap: 6px;
  padding: 8px 12px;
  overflow-x: auto;
  background: var(--nw-surface-2);
  border-bottom: 1px solid var(--nw-border);
}

.embed-browser__tab {
  flex: none;
  padding: 5px 11px;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.3;
  color: var(--vp-c-text-2);
  white-space: nowrap;
  cursor: pointer;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 6px;
  transition: background-color 0.14s, color 0.14s;
}

.embed-browser__tab:hover {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg-soft);
}

.embed-browser__tab.is-active {
  color: #ffffff;
  background: var(--vp-c-brand-1);
}

.embed-browser__bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  background: var(--nw-surface-2);
  border-bottom: 1px solid var(--nw-border);
}

.embed-browser__dots {
  display: inline-flex;
  gap: 6px;
  flex: none;
}

.embed-browser__dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ff5f57;
}

.embed-browser__dots i:nth-child(2) {
  background: #febc2e;
}

.embed-browser__dots i:nth-child(3) {
  background: #28c840;
}

.embed-browser__address {
  flex: 1;
  min-width: 0;
  padding: 5px 12px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
}

.embed-browser__open {
  flex: none;
  font-size: 12px;
  font-weight: 600;
  color: var(--vp-c-brand-1);
  text-decoration: none;
  white-space: nowrap;
}

.embed-browser__open:hover {
  text-decoration: underline;
}

.embed-browser__frame {
  display: block;
  width: 100%;
  height: var(--embed-height);
  border: 0;
  background: #ffffff;
}

@media (max-width: 639px) {
  .embed-browser__address {
    display: none;
  }

  .embed-browser__frame {
    height: min(72vh, 640px);
  }
}
</style>
