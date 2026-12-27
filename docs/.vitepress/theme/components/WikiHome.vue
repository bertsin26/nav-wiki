<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'

interface PreviewSlide {
  id: string
  tab: { zh: string; en: string }
  image: { zh: string; en: string }
  fit: 'cover' | 'contain'
  link: string
}

interface VideoCard {
  id: string
  title: { zh: string; en: string }
  meta: { zh: string; en: string }
  poster: string
  mp4: string
  webm: string
  docLink: string
}

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const prefix = computed(() => (isZh.value ? '/zh' : '/en'))
const to = (path: string) => withBase(`${prefix.value}${path}`)

const activePreview = ref(0)
const activeVideo = ref<VideoCard | null>(null)

const previews: PreviewSlide[] = [
  {
    id: 'ons2',
    tab: { zh: 'ONS2 导航', en: 'ONS2 Stack' },
    image: {
      zh: '/images/ons2/console-more-light-zh.webp',
      en: '/images/ons2/console-more-light-en.webp'
    },
    fit: 'cover',
    link: '/tutorials/ons2-web-console'
  },
  {
    id: 'real2sim',
    tab: { zh: 'Real2Sim', en: 'Real2Sim' },
    image: {
      zh: '/images/real2sim-bridge.svg',
      en: '/images/real2sim-bridge.svg'
    },
    fit: 'contain',
    link: '/entries/mt-real2sim-tutorial'
  },
  {
    id: 'lingbot',
    tab: { zh: 'Lingbot-nav', en: 'LingBot-Navi' },
    image: {
      zh: '/images/lingbot-navi/arch.webp',
      en: '/images/lingbot-navi/arch.webp'
    },
    fit: 'contain',
    link: '/reports/lingbot-navi'
  }
]

const tracks = computed(() => [
  {
    num: '01',
    title: isZh.value ? '首次装机与部署' : 'Deploy from Scratch',
    desc: isZh.value ? '拿到新机载电脑，4 步完成装机与调参。' : 'Fresh onboard PC to 3D navigation in 4 steps.',
    links: [
      { label: isZh.value ? 'ONS2 从 0 部署使用教程' : 'ONS2 Deployment Guide', href: to('/tutorials/ons2-deploy-guide'), primary: true },
      { label: isZh.value ? '下载五端一键安装程序' : 'Download 5-OS Installer', href: to('/downloads/odin-installer') },
      {
        label: isZh.value ? '可视化机器人调参 (/robot-tuner)' : 'Visual Robot Tuner (/robot-tuner)',
        href: to(isZh.value ? '/tutorials/ons2-deploy-guide#第-3-步可视化调参' : '/tutorials/ons2-deploy-guide#step-3-visual-tuning')
      }
    ]
  },
  {
    num: '02',
    title: isZh.value ? '日常操控与运维' : 'Operate & Maintain',
    desc: isZh.value ? '巡检打点、语音指令、遥控与在线 OTA。' : 'Patrol, voice commands, teleop, and OTA.',
    links: [
      { label: isZh.value ? 'ONS2 Web 端控制台使用教程' : 'ONS2 Web Console Guide', href: to('/tutorials/ons2-web-console'), primary: true },
      {
        label: isZh.value ? '在线签名 OTA 升级与一键回滚' : 'Signed OTA & Rollback',
        href: to(isZh.value ? '/tutorials/ons2-deploy-guide#第-5-步后续更新与一键回滚' : '/tutorials/ons2-deploy-guide#step-5-ota-updates-and-rollback')
      },
      {
        label: isZh.value ? '常见故障与排障速查表' : 'Troubleshooting Lookup',
        href: to(isZh.value ? '/tutorials/ons2-deploy-guide#常见问题速查' : '/tutorials/ons2-deploy-guide#troubleshooting-lookup')
      }
    ]
  },
  {
    num: '03',
    title: isZh.value ? '算法架构与评测' : 'Architecture & Benchmarks',
    desc: isZh.value ? '深入导航栈架构、仿真与前沿真机复现。' : 'Stack internals, 3DGS sim & real-robot tests.',
    links: [
      { label: isZh.value ? 'Odin-Nav-Stack2（ONS2）架构' : 'Odin-Nav-Stack2 (ONS2)', href: to('/entries/odin-nav-stack2'), primary: true },
      { label: 'MT-Real2Sim-Tutorial', href: to('/entries/mt-real2sim-tutorial') },
      { label: isZh.value ? 'Lingbot-nav / LightNav-0 评测报告' : 'LingBot-Navi & LightNav-0 Reports', href: to('/reports/lingbot-navi') },
      { label: 'Manifold4D', href: to('/entries/manifold4d') }
    ]
  }
])

const videos: VideoCard[] = [
  {
    id: 'v-install',
    title: { zh: 'ONS2 一键装机流程', en: 'ONS2 One-Click Setup' },
    meta: { zh: 'ONS2 专栏 · 0:14', en: 'ONS2 · 0:14' },
    poster: '/videos/ons2/ons2-installer-walkthrough-poster.webp',
    mp4: '/videos/ons2/ons2-installer-walkthrough.mp4',
    webm: '/videos/ons2/ons2-installer-walkthrough.webm',
    docLink: '/tutorials/ons2-deploy-guide'
  },
  {
    id: 'v-console',
    title: { zh: 'ONS2 Web 控制台导览', en: 'ONS2 Web Console Tour' },
    meta: { zh: 'ONS2 专栏 · 0:14', en: 'ONS2 · 0:14' },
    poster: '/videos/ons2/ons2-web-console-walkthrough-poster.webp',
    mp4: '/videos/ons2/ons2-web-console-walkthrough.mp4',
    webm: '/videos/ons2/ons2-web-console-walkthrough.webm',
    docLink: '/tutorials/ons2-web-console'
  },
  {
    id: 'v-lightnav-vln',
    title: { zh: 'LightNav-0 语义目标导航实测', en: 'LightNav-0 Semantic Goal VLN' },
    meta: { zh: '真机评测 · 0:34', en: 'Real-Robot Eval · 0:34' },
    poster: '/videos/lightnav-0/vln_white_trashcan_110845_34s-poster.webp',
    mp4: '/videos/lightnav-0/vln_white_trashcan_110845_34s.mp4',
    webm: '/videos/lightnav-0/vln_white_trashcan_110845_34s.webm',
    docLink: '/reports/lightnav-0'
  },
  {
    id: 'v-lightnav-follow',
    title: { zh: 'LightNav-0 行人跟随真机实测', en: 'LightNav-0 Person Following' },
    meta: { zh: '真机评测 · 0:39', en: 'Real-Robot Eval · 0:39' },
    poster: '/videos/lightnav-0/follow_han_door_114456-poster.webp',
    mp4: '/videos/lightnav-0/follow_han_door_114456.mp4',
    webm: '/videos/lightnav-0/follow_han_door_114456.webm',
    docLink: '/reports/lightnav-0'
  }
]

const currentPreview = computed(() => previews[activePreview.value] ?? previews[0])
</script>

<template>
  <div class="nw-home">
    <!-- ==================== 1. BALANCED SPLIT HERO ==================== -->
    <section class="nw-hero">
      <div class="nw-hero__left">
        <h1 class="nw-hero__title">Manifold Tech NAV WIKI</h1>
        <p class="nw-hero__sub">
          {{
            isZh
              ? 'ONS2 3D 导航栈一键部署与 Web 控制台图文指南，以及具身导航与仿真技术的复现记录和实测笔记。'
              : 'Visual guides for ONS2 3D navigation deployment and Web Console operation, alongside reproduction notes and real-robot benchmarks.'
          }}
        </p>
        <div class="nw-hero__actions">
          <a class="nw-btn nw-btn--primary" :href="to('/tutorials/ons2-deploy-guide')">
            {{ isZh ? 'ONS2 部署教程' : 'ONS2 Setup Guide' }}
          </a>
          <a class="nw-btn nw-btn--secondary" :href="to('/guide/')">
            {{ isZh ? '阅读提示与目录' : 'Reading Guide' }}
          </a>
        </div>
      </div>

      <div class="nw-hero__right">
        <div class="nw-viewport">
          <div class="nw-viewport__bar">
            <div class="nw-viewport__tabs" role="tablist">
              <button
                v-for="(item, idx) in previews"
                :key="item.id"
                type="button"
                role="tab"
                class="nw-viewport__tab"
                :class="{ 'is-active': activePreview === idx }"
                @click="activePreview = idx"
              >
                {{ isZh ? item.tab.zh : item.tab.en }}
              </button>
            </div>
            <a class="nw-viewport__go" :href="to(currentPreview.link)">
              {{ isZh ? '查看详情 ↗' : 'View ↗' }}
            </a>
          </div>
          <a class="nw-viewport__stage" :class="{ 'is-contain': currentPreview.fit === 'contain' }" :href="to(currentPreview.link)">
            <img
              :src="withBase(isZh ? currentPreview.image.zh : currentPreview.image.en)"
              :alt="isZh ? currentPreview.tab.zh : currentPreview.tab.en"
              fetchpriority="high"
            />
          </a>
        </div>
      </div>
    </section>

    <!-- ==================== 2. THREE-TRACK ROUTER ==================== -->
    <section class="nw-section">
      <div class="nw-sec-head">
        <h2 class="nw-sec-title">{{ isZh ? '按场景选择入口' : 'Choose your track' }}</h2>
        <a class="nw-sec-link" :href="to('/guide/')">
          {{ isZh ? '阅读提示 →' : 'Reading guide →' }}
        </a>
      </div>

      <div class="nw-lanes">
        <article v-for="track in tracks" :key="track.num" class="nw-lane">
          <div class="nw-lane__head">
            <span class="nw-lane__num">{{ track.num }}</span>
            <h3>{{ track.title }}</h3>
          </div>
          <p class="nw-lane__desc">{{ track.desc }}</p>
          <ul class="nw-lane__links">
            <li v-for="item in track.links" :key="item.href">
              <a :href="item.href" :class="{ 'is-primary': item.primary }">
                <span>{{ item.label }}</span>
                <span class="nw-arrow" aria-hidden="true">→</span>
              </a>
            </li>
          </ul>
        </article>
      </div>
    </section>

    <!-- ==================== 3. QUIET COMPACT MEDIA ROW ==================== -->
    <section class="nw-section nw-section--last">
      <div class="nw-sec-head">
        <h2 class="nw-sec-title">{{ isZh ? '演示与实测视频' : 'Demos & real-robot videos' }}</h2>
      </div>

      <div class="nw-videos">
        <button
          v-for="vid in videos"
          :key="vid.id"
          type="button"
          class="nw-vid-card"
          @click="activeVideo = vid"
        >
          <div class="nw-vid-card__thumb">
            <img :src="withBase(vid.poster)" :alt="isZh ? vid.title.zh : vid.title.en" loading="lazy" />
            <span class="nw-vid-card__play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8 5.14v14l11-7-11-7z"/></svg>
            </span>
          </div>
          <div class="nw-vid-card__info">
            <div class="nw-vid-card__title">{{ isZh ? vid.title.zh : vid.title.en }}</div>
            <div class="nw-vid-card__meta">{{ isZh ? vid.meta.zh : vid.meta.en }}</div>
          </div>
        </button>
      </div>
    </section>

    <!-- ==================== INLINE VIDEO MODAL ==================== -->
    <Teleport to="body">
      <div v-if="activeVideo" class="nw-modal-backdrop" @click.self="activeVideo = null">
        <div class="nw-video-modal" role="dialog" aria-modal="true">
          <div class="nw-video-modal__head">
            <h3>{{ isZh ? activeVideo.title.zh : activeVideo.title.en }}</h3>
            <div class="nw-video-modal__actions">
              <a class="nw-btn nw-btn--secondary nw-btn--sm" :href="to(activeVideo.docLink)" @click="activeVideo = null">
                {{ isZh ? '查看对应文档 →' : 'Open doc →' }}
              </a>
              <button type="button" class="nw-icon-btn" :aria-label="isZh ? '关闭' : 'Close'" @click="activeVideo = null">
                <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 5l10 10M15 5L5 15" stroke-linecap="round"/></svg>
              </button>
            </div>
          </div>
          <video
            :key="activeVideo.id"
            class="nw-video-modal__player"
            controls
            autoplay
            playsinline
            :poster="withBase(activeVideo.poster)"
          >
            <source :src="withBase(activeVideo.webm)" type="video/webm" />
            <source :src="withBase(activeVideo.mp4)" type="video/mp4" />
          </video>
        </div>
      </div>
    </Teleport>
  </div>
</template>
