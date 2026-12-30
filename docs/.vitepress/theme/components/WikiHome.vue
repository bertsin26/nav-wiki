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
  }
]

const tracks = computed(() => [
  {
    num: '01',
    title: isZh.value ? '首次装机与部署' : 'Deploy from Scratch',
    desc: isZh.value ? '拿到新机载电脑，4 步完成装机与调参。' : 'Fresh onboard PC to 3D navigation in 4 steps.',
    links: [
      { label: isZh.value ? '快速了解 ONS2（能做什么与选型）' : 'ONS2 Quick Overview (Capabilities)', href: to('/tutorials/ons2-overview'), primary: true },
      { label: isZh.value ? '安装导航程序' : 'Install Navigation Program', href: to('/tutorials/ons2-quick-start') },
      { label: isZh.value ? '安装教程详细版' : 'Detailed Installation Guide', href: to('/tutorials/ons2-deploy-guide') },
      { label: isZh.value ? '安装包下载链接' : 'Installer & Image Downloads', href: to('/downloads/odin-installer') },
      {
        label: isZh.value ? '可视化机器人调参 (/robot-tuner)' : 'Visual Robot Tuner (/robot-tuner)',
        href: to(isZh.value ? '/tutorials/ons2-deploy-guide#第-3-步可视化调参' : '/tutorials/ons2-deploy-guide#step-3-visual-tuning')
      }
    ]
  },
  {
    num: '02',
    title: isZh.value ? '日常操控与运维' : 'Operate & Maintain',
    desc: isZh.value ? '巡检打点、语音指令、遥控与日志诊断。' : 'Patrol, voice commands, teleop, and diagnostics.',
    links: [
      { label: isZh.value ? '导航使用教程' : 'Navigation Usage Guide', href: to('/tutorials/ons2-web-console'), primary: true },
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
      { label: 'MT-Real2Sim-Tutorial', href: to('/entries/mt-real2sim-tutorial') },
      { label: 'SRU-Odin', href: to('/entries/sru-odin') },
      { label: isZh.value ? 'Lingbot-nav / LightNav-0 评测报告' : 'LingBot-Navi & LightNav-0 Reports', href: to('/reports/lingbot-navi') },
      { label: 'Manifold4D', href: to('/entries/manifold4d') }
    ]
  }
])

const currentPreview = computed(() => previews[activePreview.value] ?? previews[0])
</script>

<template>
  <div class="nw-home">
    <!-- 1. BALANCED SPLIT HERO -->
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
          <a class="nw-btn nw-btn--primary" :href="to('/tutorials/ons2-quick-start')">
            {{ isZh ? '安装导航程序' : 'Install Navigation Program' }}
          </a>
          <a class="nw-btn nw-btn--secondary" :href="to('/downloads/odin-installer')">
            {{ isZh ? '安装包下载链接' : 'Download Links' }}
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

    <!-- 2. THREE-TRACK ROUTER -->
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
  </div>
</template>
