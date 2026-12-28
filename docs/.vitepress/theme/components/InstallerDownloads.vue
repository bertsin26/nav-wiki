<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useData } from 'vitepress'

interface InstallerArtifact {
  id: string
  platformZh: string
  platformEn: string
  arch: string
  hintZh: string
  hintEn: string
  file: string
}

const DOWNLOAD_URL_ZH = 'https://version.manifoldtech.cn/download/od?lang=zh'
const DOWNLOAD_URL_EN = 'https://version.manifoldtech.cn/download/od?lang=en'

const artifacts: InstallerArtifact[] = [
  {
    id: 'windows-amd64',
    platformZh: 'Windows',
    platformEn: 'Windows',
    arch: 'x86_64 (amd64)',
    hintZh: 'Windows 10 / 11（64 位），下载后双击运行',
    hintEn: 'Windows 10 / 11 (64-bit), double-click to launch',
    file: 'odin-installer-windows-amd64.exe'
  },
  {
    id: 'darwin-arm64',
    platformZh: 'macOS（Apple Silicon）',
    platformEn: 'macOS (Apple Silicon)',
    arch: 'arm64 (M1 / M2 / M3 / M4)',
    hintZh: 'M 系列芯片 Mac，终端赋权后运行',
    hintEn: 'Apple Silicon Macs, chmod +x then launch',
    file: 'odin-installer-darwin-arm64'
  },
  {
    id: 'darwin-amd64',
    platformZh: 'macOS（Intel）',
    platformEn: 'macOS (Intel)',
    arch: 'x86_64 (amd64)',
    hintZh: 'Intel 芯片 Mac，终端赋权后运行',
    hintEn: 'Intel Macs, chmod +x then launch',
    file: 'odin-installer-darwin-amd64'
  },
  {
    id: 'linux-amd64',
    platformZh: 'Linux',
    platformEn: 'Linux',
    arch: 'x86_64 (amd64)',
    hintZh: '常见 x64 桌面 / 笔记本 Linux 发行版',
    hintEn: 'Standard x86_64 Linux desktops and laptops',
    file: 'odin-installer-linux-amd64'
  },
  {
    id: 'linux-arm64',
    platformZh: 'Linux',
    platformEn: 'Linux',
    arch: 'arm64 (aarch64)',
    hintZh: 'ARM64 Linux 主机或嵌入式工作站',
    hintEn: 'ARM64 Linux hosts and embedded workstations',
    file: 'odin-installer-linux-arm64'
  }
]

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const downloadUrl = computed(() => (isZh.value ? DOWNLOAD_URL_ZH : DOWNLOAD_URL_EN))
const detectedId = ref<string>('')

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
        </div>

        <div class="installer-card__actions">
          <a
            class="installer-card__btn"
            :href="downloadUrl"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ isZh ? '前往下载安装包 ↗' : 'Go to Download ↗' }}
          </a>
        </div>
      </div>
    </div>

    <div class="installer-footer">
      <span>
        {{
          isZh
            ? '官方下载通道：全平台单文件安装包由留形科技云端版本管理系统统一提供'
            : 'Official download portal: all platform installers are provided via Manifold Tech Cloud Version Center'
        }}
      </span>
      <span class="installer-footer__links">
        <a :href="downloadUrl" target="_blank" rel="noopener noreferrer">
          {{ isZh ? '前往留形科技下载中心 ↗' : 'Open Manifold Tech Download Center ↗' }}
        </a>
      </span>
    </div>
  </div>
</template>
