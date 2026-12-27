<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import { showToast } from './toastBus'

interface InstallerArtifact {
  id: string
  platformZh: string
  platformEn: string
  arch: string
  hintZh: string
  hintEn: string
  file: string
  size: string
  sha256: string
}

const RELEASE_TAG = 'odin-installer-v1.0.1'
const RELEASE_BASE = `https://github.com/bertsin26/nav-wiki/releases/download/${RELEASE_TAG}`
const RELEASE_PAGE = `https://github.com/bertsin26/nav-wiki/releases/tag/${RELEASE_TAG}`

const artifacts: InstallerArtifact[] = [
  {
    id: 'windows-amd64',
    platformZh: 'Windows',
    platformEn: 'Windows',
    arch: 'x86_64 (amd64)',
    hintZh: 'Windows 10 / 11（64 位），下载后双击运行',
    hintEn: 'Windows 10 / 11 (64-bit), double-click to launch',
    file: 'odin-installer-windows-amd64.exe',
    size: '7.2 MB',
    sha256: '001288bbf0801fc2c5804217b3a5d2f418f7e193d6d0a55e5168256c3181f6e6'
  },
  {
    id: 'darwin-arm64',
    platformZh: 'macOS（Apple Silicon）',
    platformEn: 'macOS (Apple Silicon)',
    arch: 'arm64 (M1 / M2 / M3 / M4)',
    hintZh: 'M 系列芯片 Mac，终端赋权后运行',
    hintEn: 'Apple Silicon Macs, chmod +x then launch',
    file: 'odin-installer-darwin-arm64',
    size: '6.9 MB',
    sha256: '3e23ee05337a49febab9b687c825711de273952bdb7f2c94760753a67e29189b'
  },
  {
    id: 'darwin-amd64',
    platformZh: 'macOS（Intel）',
    platformEn: 'macOS (Intel)',
    arch: 'x86_64 (amd64)',
    hintZh: 'Intel 芯片 Mac，终端赋权后运行',
    hintEn: 'Intel Macs, chmod +x then launch',
    file: 'odin-installer-darwin-amd64',
    size: '7.2 MB',
    sha256: '530fc06f8eb6204da452a37aad8cc759a8c849ee71aebbe937d65edf34dfb98c'
  },
  {
    id: 'linux-amd64',
    platformZh: 'Linux',
    platformEn: 'Linux',
    arch: 'x86_64 (amd64)',
    hintZh: '常见 x64 桌面 / 笔记本 Linux 发行版',
    hintEn: 'Standard x86_64 Linux desktops and laptops',
    file: 'odin-installer-linux-amd64',
    size: '7.0 MB',
    sha256: '17d555e5e9b67eba4af4608858bd64a62072c92520266cedc5655f7acb9d7d25'
  },
  {
    id: 'linux-arm64',
    platformZh: 'Linux',
    platformEn: 'Linux',
    arch: 'arm64 (aarch64)',
    hintZh: 'ARM64 Linux 主机或嵌入式工作站',
    hintEn: 'ARM64 Linux hosts and embedded workstations',
    file: 'odin-installer-linux-arm64',
    size: '6.8 MB',
    sha256: '577f8d9ed1487a2a87271d29564fabcbc75e49a54aaefb52d4d9121061ef320b'
  }
]

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const detectedId = ref<string>('')
const copiedId = ref<string>('')

onMounted(() => {
  const ua = navigator.userAgent.toLowerCase()
  const plat = (navigator.platform || '').toLowerCase()
  if (ua.includes('windows')) {
    detectedId.value = 'windows-amd64'
  } else if (ua.includes('mac os') || plat.includes('mac')) {
    detectedId.value = 'darwin-arm64'
  } else if (ua.includes('linux')) {
    detectedId.value = ua.includes('aarch64') || ua.includes('arm64') ? 'linux-arm64' : 'linux-amd64'
  }
})

async function copySha(item: InstallerArtifact) {
  try {
    await navigator.clipboard.writeText(item.sha256)
    copiedId.value = item.id
    showToast(
      isZh.value ? '已复制 SHA256 校验值' : 'SHA256 checksum copied',
      item.file
    )
    window.setTimeout(() => {
      if (copiedId.value === item.id) copiedId.value = ''
    }, 1800)
  } catch {
    // Clipboard API unavailable in non-secure context.
  }
}
</script>

<template>
  <div class="installer-downloads">
    <div class="installer-grid">
      <div
        v-for="item in artifacts"
        :key="item.id"
        class="installer-card"
        :class="{ 'installer-card--detected': detectedId === item.id }"
      >
        <div class="installer-card__head">
          <div>
            <div class="installer-card__title">
              {{ isZh ? item.platformZh : item.platformEn }}
            </div>
            <div class="installer-card__arch">{{ item.arch }}</div>
          </div>
          <span v-if="detectedId === item.id" class="installer-card__badge">
            {{ isZh ? '当前平台' : 'Detected' }}
          </span>
        </div>

        <p class="installer-card__hint">{{ isZh ? item.hintZh : item.hintEn }}</p>

        <div class="installer-card__meta">
          <code class="installer-card__file">{{ item.file }}</code>
          <span class="installer-card__size">{{ item.size }}</span>
        </div>

        <div class="installer-card__actions">
          <a
            class="installer-card__btn"
            :href="`${RELEASE_BASE}/${item.file}`"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ isZh ? '下载单文件安装包' : 'Download binary' }}
          </a>
          <button type="button" class="installer-card__copy" @click="copySha(item)">
            {{
              copiedId === item.id
                ? isZh
                  ? '已复制 SHA256'
                  : 'SHA256 copied'
                : isZh
                  ? '复制 SHA256'
                  : 'Copy SHA256'
            }}
          </button>
        </div>

        <div class="installer-card__sha" :title="item.sha256">
          <span>SHA256:</span> <code>{{ item.sha256.slice(0, 16) }}…{{ item.sha256.slice(-8) }}</code>
        </div>
      </div>
    </div>

    <div class="installer-footer">
      <span>
        {{ isZh ? '发布版本：' : 'Release: ' }}
        <code>{{ RELEASE_TAG }}</code>
      </span>
      <span class="installer-footer__links">
        <a :href="`${RELEASE_BASE}/SHA256SUMS.txt`" target="_blank" rel="noopener noreferrer">
          SHA256SUMS.txt
        </a>
        <a :href="RELEASE_PAGE" target="_blank" rel="noopener noreferrer">
          {{ isZh ? 'GitHub Release 详情 ↗' : 'GitHub Release ↗' }}
        </a>
      </span>
    </div>
  </div>
</template>
