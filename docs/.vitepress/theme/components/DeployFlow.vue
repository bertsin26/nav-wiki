<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vitepress'

const { lang } = useData()
const isZh = computed(() => lang.value.startsWith('zh'))

const stages = [
  {
    num: '01',
    zh: {
      title: '装前核对与接线',
      desc: '确认 Ubuntu 24.04 与供电规格，完成 Odin1 / O1L 接线',
      surface: 'USB 3.0 / LAN',
      href: '#第-1-步-装前核对'
    },
    en: {
      title: 'Hardware & Wiring',
      desc: 'Check Ubuntu 24.04 & power specs, then wire Odin1 / O1L',
      surface: 'USB 3.0 / LAN',
      href: '#step-1-prerequisites'
    }
  },
  {
    num: '02',
    zh: {
      title: '一键图形安装',
      desc: 'SSH 自动体检、装 Docker 与 udev，一键拉起容器',
      surface: '图形安装向导',
      href: '#第-2-步-一键图形安装'
    },
    en: {
      title: 'One-Click Setup',
      desc: 'LAN SSH preflight, auto Docker & udev, one-click deploy',
      surface: 'Setup Wizard',
      href: '#step-2-one-click-graphical-setup'
    }
  },
  {
    num: '03',
    zh: {
      title: '可视化调参',
      desc: '画布标定底盘、车身尺寸与 Odin1 位姿并保存配置',
      surface: ':18090/robot-tuner',
      href: '#第-3-步-可视化调参'
    },
    en: {
      title: 'Visual Tuning',
      desc: 'Calibrate chassis, hull & Odin1 pose visually to YAML',
      surface: ':18090/robot-tuner',
      href: '#step-3-visual-tuning'
    }
  },
  {
    num: '04',
    zh: {
      title: '启动 3D 导航与地图',
      desc: '默认 3D 无图导航；上传 .pcd + .bin 切有图巡检',
      surface: ':18090',
      href: '#第-4-步-启动-3d-导航与上传地图'
    },
    en: {
      title: '3D Nav & Maps',
      desc: 'Mapless 3D by default; upload .pcd + .bin for patrol',
      surface: ':18090',
      href: '#step-4-starting-3d-navigation-uploading-maps'
    }
  },
  {
    num: '05',
    zh: {
      title: '签名 OTA 与回滚',
      desc: '支持在线签名升级、离线包升级与异常自动回滚',
      surface: ':18099',
      href: '#第-5-步-后续更新与一键回滚'
    },
    en: {
      title: 'Signed OTA & Rollback',
      desc: 'Signed online upgrades, offline .tar.zst & auto rollback',
      surface: ':18099',
      href: '#step-5-ota-updates-rollback'
    }
  }
]

const items = computed(() =>
  stages.map((stage) => ({ num: stage.num, ...(isZh.value ? stage.zh : stage.en) }))
)
</script>

<template>
  <div
    class="deploy-flow"
    :aria-label="isZh ? 'ONS2 部署与运维全流程' : 'ONS2 deployment and operations overview'"
  >
    <div class="deploy-flow__header">
      <span class="deploy-flow__heading">{{ isZh ? 'ONS2 交付与运维流程' : 'ONS2 Delivery & Operations' }}</span>
      <span class="deploy-flow__meta">{{ isZh ? '点击任意阶段直达对应步骤' : 'Click any stage to jump' }}</span>
    </div>

    <ol class="deploy-flow__list">
      <li v-for="step in items" :key="step.num" class="deploy-flow__item">
        <a class="deploy-flow__row" :href="step.href">
          <span class="deploy-flow__rail" aria-hidden="true">
            <span class="deploy-flow__num">{{ step.num }}</span>
          </span>
          <span class="deploy-flow__body">
            <span class="deploy-flow__title">{{ step.title }}</span>
            <span class="deploy-flow__desc">{{ step.desc }}</span>
          </span>
          <span class="deploy-flow__aside">
            <code class="deploy-flow__surface">{{ step.surface }}</code>
            <span class="deploy-flow__arrow" aria-hidden="true">↓</span>
          </span>
        </a>
      </li>
    </ol>

    <div class="deploy-flow__footer">
      <span class="deploy-flow__footer-tag"><code>/opt/odin/data/</code></span>
      <span class="deploy-flow__footer-text">{{
        isZh
          ? '宿主机数据卷统一保存地图、路线与 robot_profile.yaml，重建与 OTA 不丢失'
          : 'Host volume preserves maps, routes & robot_profile.yaml across OTA upgrades'
      }}</span>
    </div>
  </div>
</template>
