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

interface HighlightCard {
  id: string
  title: { zh: string; en: string }
  meta: { zh: string; en: string }
  image: { zh: string; en: string }
  link: { zh: string; en: string }
}

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))
const prefix = computed(() => (isZh.value ? '/zh' : '/en'))
const to = (path: string) => withBase(`${prefix.value}${path}`)

const activePreview = ref(0)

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
      zh: '/images/real2sim-go2-multiview.webp',
      en: '/images/real2sim-go2-multiview.webp'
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
      { label: isZh.value ? '快速了解 ONS2（能做什么与选型）' : 'ONS2 Quick Overview (Capabilities)', href: to('/tutorials/ons2-overview'), primary: true },
      { label: isZh.value ? 'ONS2 从 0 部署使用教程' : 'ONS2 Deployment Guide', href: to('/tutorials/ons2-deploy-guide') },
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
      { label: isZh.value ? 'ONS2 控制台使用教程' : 'ONS2 Console Guide', href: to('/tutorials/ons2-web-console'), primary: true },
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
      { label: isZh.value ? 'Odin-Nav-Stack2（v0.2）架构' : 'Odin-Nav-Stack2 (v0.2)', href: to('/entries/odin-nav-stack2'), primary: true },
      { label: 'SRU-Odin', href: to('/entries/sru-odin') },
      { label: 'MT-Real2Sim-Tutorial', href: to('/entries/mt-real2sim-tutorial') },
      { label: isZh.value ? 'Lingbot-nav / LightNav-0 评测报告' : 'LingBot-Navi & LightNav-0 Reports', href: to('/reports/lingbot-navi') },
      { label: 'Manifold4D', href: to('/entries/manifold4d') }
    ]
  }
])

const highlights: HighlightCard[] = [
  {
    id: 'h-installer',
    title: { zh: 'ONS2 一键装机与环境体检', en: 'ONS2 One-Click Installer' },
    meta: { zh: 'ONS2 专栏 · 图形化安装向导', en: 'ONS2 · Graphical Wizard' },
    image: {
      zh: '/images/ons2/installer-connect.webp',
      en: '/images/ons2/installer-connect.webp'
    },
    link: {
      zh: '/downloads/odin-installer',
      en: '/downloads/odin-installer'
    }
  },
  {
    id: 'h-tuner',
    title: { zh: 'ONS2 可视化机器人调参', en: 'ONS2 Visual Robot Tuner' },
    meta: { zh: 'ONS2 专栏 · Odin1 位姿与安全包络', en: 'ONS2 · Mount Pose & Envelope' },
    image: {
      zh: '/images/ons2/robot-tuner-zh.webp',
      en: '/images/ons2/robot-tuner-en.webp'
    },
    link: {
      zh: '/tutorials/ons2-deploy-guide#第-3-步可视化调参',
      en: '/tutorials/ons2-deploy-guide#step-3-visual-tuning'
    }
  },
  {
    id: 'h-lingbot',
    title: { zh: 'Lingbot-nav 空间记忆与评测', en: 'LingBot-Navi Spatial Memory' },
    meta: { zh: '评测报告 · 跨楼层与真机基准', en: 'Report · Multi-Floor & Real Robot' },
    image: {
      zh: '/images/lingbot-navi/fig04-r2-real-robot.webp',
      en: '/images/lingbot-navi/fig04-r2-real-robot.webp'
    },
    link: {
      zh: '/reports/lingbot-navi',
      en: '/reports/lingbot-navi'
    }
  },
  {
    id: 'h-lightnav',
    title: { zh: 'LightNav-0 Go2 真机评测', en: 'LightNav-0 Go2 Benchmark' },
    meta: { zh: '评测报告 · 语义导航与行人跟随', en: 'Report · Semantic VLN & Following' },
    image: {
      zh: '/videos/lightnav-0/vln_white_trashcan_110845_34s-poster.webp',
      en: '/videos/lightnav-0/vln_white_trashcan_110845_34s-poster.webp'
    },
    link: {
      zh: '/reports/lightnav-0',
      en: '/reports/lightnav-0'
    }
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

    <!-- ==================== 3. VISUAL HIGHLIGHTS (IMAGES) ==================== -->
    <section class="nw-section nw-section--last">
      <div class="nw-sec-head">
        <h2 class="nw-sec-title">{{ isZh ? '界面与实测一览' : 'Visual highlights' }}</h2>
      </div>

      <div class="nw-highlights">
        <a
          v-for="item in highlights"
          :key="item.id"
          class="nw-hl-card"
          :href="to(isZh ? item.link.zh : item.link.en)"
        >
          <div class="nw-hl-card__thumb">
            <img
              :src="withBase(isZh ? item.image.zh : item.image.en)"
              :alt="isZh ? item.title.zh : item.title.en"
              loading="lazy"
            />
          </div>
          <div class="nw-hl-card__info">
            <div class="nw-hl-card__title">{{ isZh ? item.title.zh : item.title.en }}</div>
            <div class="nw-hl-card__meta">{{ isZh ? item.meta.zh : item.meta.en }}</div>
          </div>
        </a>
      </div>
    </section>
  </div>
</template>
