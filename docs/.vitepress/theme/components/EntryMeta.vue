<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { frontmatter, lang } = useData()

const isZh = computed(() => lang.value.startsWith('zh'))

const labels = computed(() =>
  isZh.value
    ? {
        repo: '上游仓库',
        branch: '分支',
        commit: '参考 commit',
        license: '许可证',
        status: '状态',
        synced: '最后同步'
      }
    : {
        repo: 'Upstream repo',
        branch: 'Branch',
        commit: 'Reference commit',
        license: 'License',
        status: 'Status',
        synced: 'Last synced'
      }
)

const repoUrl = computed<string>(() => frontmatter.value.upstream_repo ?? '')
const repoName = computed(() => repoUrl.value.replace(/\/+$/, '').split('/').pop() ?? '')
const commitUrl = computed(() =>
  repoUrl.value && frontmatter.value.upstream_commit
    ? `${repoUrl.value.replace(/\/+$/, '')}/commit/${frontmatter.value.upstream_commit}`
    : ''
)

const statusText = computed(() => {
  switch (frontmatter.value.status) {
    case 'verified':
      return isZh.value ? '已跑通' : 'Verified'
    case 'partial':
      return isZh.value ? '部分跑通' : 'Partially verified'
    default:
      return isZh.value ? '复现中' : 'In progress'
  }
})

const tags = computed<string[]>(() => frontmatter.value.tags ?? [])
</script>

<template>
  <div class="entry-meta">
    <div class="entry-meta__item">
      <span class="entry-meta__label">{{ labels.repo }}</span>
      <a class="entry-meta__value" :href="repoUrl" target="_blank" rel="noopener noreferrer">
        {{ repoName }}
      </a>
    </div>

    <div class="entry-meta__item">
      <span class="entry-meta__label">{{ labels.branch }}</span>
      <code class="entry-meta__value">{{ frontmatter.upstream_branch }}</code>
    </div>

    <div class="entry-meta__item">
      <span class="entry-meta__label">{{ labels.commit }}</span>
      <span class="entry-meta__value">
        <a :href="commitUrl" target="_blank" rel="noopener noreferrer">
          <code>{{ frontmatter.upstream_commit }}</code>
        </a>
        <span v-if="frontmatter.upstream_commit_date" class="entry-meta__hint">
          {{ frontmatter.upstream_commit_date }}
        </span>
      </span>
    </div>

    <div class="entry-meta__item">
      <span class="entry-meta__label">{{ labels.license }}</span>
      <span class="entry-meta__value">{{ frontmatter.license }}</span>
    </div>

    <div class="entry-meta__item">
      <span class="entry-meta__label">{{ labels.status }}</span>
      <span class="entry-meta__value entry-meta__status" :data-status="frontmatter.status">
        {{ statusText }}
      </span>
    </div>

    <div class="entry-meta__item">
      <span class="entry-meta__label">{{ labels.synced }}</span>
      <span class="entry-meta__value">{{ frontmatter.last_synced }}</span>
    </div>

    <div v-if="tags.length" class="entry-meta__tags">
      <span v-for="tag in tags" :key="tag" class="entry-meta__tag">{{ tag }}</span>
    </div>
  </div>
</template>
