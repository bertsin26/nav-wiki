export type Locale = 'zh' | 'en'

export interface LocalizedText {
  zh: string
  en: string
}

export interface WikiGuide {
  /** Empty string means the guide index page. */
  slug: string
  title: LocalizedText
}

export interface WikiEntry {
  slug: string
  title: LocalizedText
  summary: LocalizedText
}

export interface WikiColumnItem {
  /** Locale-relative route path, e.g. 'tutorials/ons2-deploy-guide'. */
  path: string
  title: LocalizedText
  summary: LocalizedText
}

/** Build-time facts shown in the chrome, filled in by config.ts. */
export interface WikiMeta {
  repo: string
  updated: string
  commit: string
}

/**
 * Single source of truth for navigation.
 * Adding an entry here requires adding docs/zh/entries/<slug>.md and
 * docs/en/entries/<slug>.md; `npm run check` enforces that.
 */
export const guides: WikiGuide[] = [
  {
    slug: '',
    title: { zh: '阅读提示', en: 'How to read this wiki' }
  },
  {
    slug: 'style',
    title: { zh: '条目模板与写作规范', en: 'Entry template and writing rules' }
  }
]

export const reports: WikiEntry[] = [
  {
    slug: 'lingbot-navi',
    title: {
      zh: 'Lingbot-nav',
      en: 'LingBot-Navi'
    },
    summary: {
      zh: '在 16 GB 的 RTX 5080 上完整复现 LingBot-Navi：建图、找物、重定位、航线规划、探索与局部规划。',
      en: 'A full LingBot-Navi reproduction on a 16 GB RTX 5080: mapping, finding, relocalization, route planning, exploration and local planning.'
    }
  },
  {
    slug: 'lightnav-0',
    title: {
      zh: 'LightNav-0',
      en: 'LightNav-0'
    },
    summary: {
      zh: '在 Go2 上复现 LightNav-0 语言导航与目标跟踪：英文可见目标时导航可靠，跟踪只是纯跟随。',
      en: 'LightNav-0 language navigation and target tracking on Go2: reliable in English with a visible target; tracking is a pure follower.'
    }
  }
]

/**
 * Dedicated ONS2 column grouping all ONS2 deployment guides, console guides,
 * installer downloads, and technical architecture docs while keeping existing
 * page URLs stable.
 */
export const ons2Column: WikiColumnItem[] = [
  {
    path: 'tutorials/ons2-deploy-guide',
    title: {
      zh: 'ONS2 从 0 部署使用教程',
      en: 'ONS2 Deployment & Setup Guide'
    },
    summary: {
      zh: '图文详解一键装机、可视化调参、上传地图启动 3D 导航与后续签名 OTA 升级回滚。',
      en: 'Illustrated end-to-end guide covering one-click Docker setup, visual tuning, map upload, and signed OTA updates.'
    }
  },
  {
    path: 'tutorials/ons2-web-console',
    title: {
      zh: 'ONS2 Web 端控制台使用教程',
      en: 'ONS2 Web Console Guide'
    },
    summary: {
      zh: '图文讲解巡检打点、自然语言指令、实时遥控、深浅色主题、机器人调参、工具与诊断。',
      en: 'Illustrated walkthrough of Patrol, Command, Teleop, Light/Dark themes, Robot Tuner, Tools, and Diagnostics.'
    }
  },
  {
    path: 'downloads/odin-installer',
    title: {
      zh: 'ONS2一键安装程序',
      en: 'ONS2 One-Click Installer'
    },
    summary: {
      zh: 'Windows / macOS / Linux 五端单文件图形安装向导，一键完成机载电脑 Docker 部署与验收。',
      en: 'Single-file graphical deployment wizard for Windows, macOS, and Linux to install and verify ONS2 on onboard computers.'
    }
  },
  {
    path: 'entries/odin-nav-stack2',
    title: {
      zh: 'Odin-Nav-Stack2（ONS2）',
      en: 'Odin-Nav-Stack2 (ONS2)'
    },
    summary: {
      zh: '基于 Odin1 的自主巡检导航栈：全局 A*、盲区障碍记忆与 NeuPAN 局部规划。',
      en: 'Autonomous patrol navigation stack on Odin1: global A*, blind-spot obstacle memory and NeuPAN local planning.'
    }
  }
]

const ons2EntrySlugs = new Set(['odin-nav-stack2'])

/**
 * Hardware and OS column for board-level preparation that precedes ONS2
 * deployment, such as flashing the onboard computer.
 */
export const hardwareColumn: WikiColumnItem[] = [
  {
    path: 'tutorials/board-system-flashing',
    title: {
      zh: '开发板系统烧录教程',
      en: 'Board OS Flashing Guide'
    },
    summary: {
      zh: '覆盖 Jetson Orin、瑞芯微 RK3588、x86 工控机与树莓派的镜像选择、进入烧录模式、写入与首次启动检查。',
      en: 'Image selection, flash mode entry, writing, and first-boot checks for Jetson Orin, Rockchip RK3588, x86 industrial PCs, and Raspberry Pi.'
    }
  }
]

export const entries: WikiEntry[] = [
  {
    slug: 'odin-nav-stack2',
    title: { zh: 'Odin-Nav-Stack2（ONS2）', en: 'Odin-Nav-Stack2 (ONS2)' },
    summary: {
      zh: '基于 Odin1 的自主巡检导航栈：全局 A*、盲区障碍记忆与 NeuPAN 局部规划。',
      en: 'Autonomous patrol navigation stack on Odin1: global A*, blind-spot obstacle memory and NeuPAN local planning.'
    }
  },
  {
    slug: 'mt-real2sim-tutorial',
    title: { zh: 'MT-Real2Sim-Tutorial', en: 'MT-Real2Sim-Tutorial' },
    summary: {
      zh: '基于 Isaac Sim 6.2（3DGS）与 ROS 2 Jazzy 的 Real2Sim 仿真平台（v0.2.1）：一键安装与网页端一键操控，一套核心覆盖 ONS2 移动导航与 Fast-RUA 桌面操作。',
      en: 'Isaac Sim 6.2 (3DGS) and ROS 2 Jazzy Real2Sim simulator (v0.2.1): 1-click browser setup and Web Console covering ONS2 mobile navigation and Fast-RUA tabletop manipulation.'
    }
  },
  {
    slug: 'manifold4d',
    title: { zh: 'Manifold4D', en: 'Manifold4D' },
    summary: {
      zh: '单目视频重拍框架（ICLR 2027）：在点云渲染流形上起噪，沿任意新相机轨迹重绘动态场景。',
      en: 'Monocular video re-shooting (ICLR 2027): denoise from a point-cloud-rendered manifold along arbitrary camera trajectories.'
    }
  }
]

/**
 * The dedicated ONS2 column comes right after Overview so operators find all
 * ONS2 guides, downloads, and technical docs in one place, followed by other
 * algorithm entries and evaluation reports.
 */
export function sidebar(locale: Locale) {
  return [
    {
      text: locale === 'zh' ? '概览' : 'Overview',
      link: `/${locale}/`
    },
    {
      text: locale === 'zh' ? 'ONS2 专栏' : 'ONS2',
      items: ons2Column.map((item) => ({
        text: item.title[locale],
        link: `/${locale}/${item.path}`
      }))
    },
    {
      text: locale === 'zh' ? '硬件与系统' : 'Hardware & OS',
      items: hardwareColumn.map((item) => ({
        text: item.title[locale],
        link: `/${locale}/${item.path}`
      }))
    },
    {
      text: locale === 'zh' ? '算法条目' : 'Algorithm entries',
      items: entries
        .filter((entry) => !ons2EntrySlugs.has(entry.slug))
        .map((entry) => ({
          text: entry.title[locale],
          link: `/${locale}/entries/${entry.slug}`
        }))
    },
    {
      text: locale === 'zh' ? '评测报告' : 'Evaluation reports',
      items: reports.map((report) => ({
        text: report.title[locale],
        link: `/${locale}/reports/${report.slug}`
      }))
    },
    {
      text: locale === 'zh' ? '阅读与写作指南' : 'Reading & writing guide',
      items: guides.map((guide) => ({
        text: guide.title[locale],
        link: `/${locale}/guide/${guide.slug}`
      }))
    }
  ]
}
