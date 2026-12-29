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
 * Dedicated ONS2 column ordered chronologically from first-time product
 * understanding to board flashing, installer download, deployment, chassis
 * adaptation, daily Web Console operation, and mapped patrol while keeping
 * existing page URLs stable.
 */
export const ons2Column: WikiColumnItem[] = [
  {
    path: 'tutorials/ons2-overview',
    title: {
      zh: '快速了解 ONS2',
      en: 'ONS2 Quick Overview'
    },
    summary: {
      zh: '3 分钟了解 ONS2 能做什么、支持哪些传感器、机载电脑与底盘、开箱物料清单与阅读路线图。',
      en: '3-minute overview of what ONS2 does, supported sensors, boards, chassis, hardware checklist, and reading roadmap.'
    }
  },
  {
    path: 'downloads/odin-installer',
    title: {
      zh: '安装包下载链接',
      en: 'Installer & Image Downloads'
    },
    summary: {
      zh: 'Windows、macOS 与 Linux 单文件图形安装向导，以及离线导航安装包下载说明。',
      en: 'Single-file graphical installer wizard for Windows, macOS, and Linux, plus offline navigation package downloads.'
    }
  },
  {
    path: 'tutorials/ons2-quick-start',
    title: {
      zh: '快速安装和使用',
      en: 'Quick Install & Start'
    },
    summary: {
      zh: '零基础友好的极简上手页：下载、运行安装向导、跟着视频完成安装并打开 Web 控制台。',
      en: 'A beginner-friendly quick start: download, run the installer wizard, follow the install video, and open the Web Console.'
    }
  },
  {
    path: 'tutorials/ons2-deploy-guide',
    title: {
      zh: '安装教程详细版',
      en: 'Detailed Installation Guide'
    },
    summary: {
      zh: '图文详解硬件接线、一键装机、可视化调参、建图与启动 3D 导航，以及后续签名 OTA 升级回滚。',
      en: 'Illustrated end-to-end guide covering hardware wiring, one-click setup, visual tuning, 3D mapping & launch, and signed OTA updates.'
    }
  },
  {
    path: 'tutorials/ons2-web-console',
    title: {
      zh: '导航使用教程',
      en: 'Navigation Usage Guide'
    },
    summary: {
      zh: '图文讲解巡检打点、自然语言指令、实时遥控、深浅色主题、机器人调参、工具与诊断。',
      en: 'Illustrated walkthrough of Patrol, Command, Teleop, Light/Dark themes, Robot Tuner, Tools, and Diagnostics.'
    }
  },
  {
    path: 'tutorials/board-system-flashing',
    title: {
      zh: '开发板系统烧录教程',
      en: 'Board OS Flashing Guide'
    },
    summary: {
      zh: '覆盖 Jetson Orin、瑞芯微 RK3588 与 RK3576、x86 工控机与树莓派的镜像选择、烧录接线、写入与首次启动检查。',
      en: 'Image selection, flashing wiring, writing, and first-boot checks for Jetson Orin, Rockchip RK3588/RK3576, x86 mini PCs, and Raspberry Pi.'
    }
  },
  {
    path: 'tutorials/ons2-chassis-adaptation',
    title: {
      zh: '新底盘适配指南',
      en: 'New Chassis Adaptation Guide'
    },
    summary: {
      zh: '第三方或自研底盘接入：安装厂商 SDK，复制 ROS 2 Python/C++ /cmd_vel 桥接模板，在 /robot-tuner 标定并完成首次使用检查。',
      en: 'Integrate third-party or custom bases: install the vendor SDK, copy ROS 2 Python/C++ /cmd_vel bridge templates, calibrate in /robot-tuner, and run First-Use Check.'
    }
  },
  {
    path: 'tutorials/ons2-map-guide',
    title: {
      zh: '地图采集和导出教程',
      en: 'Map Capture & Export Guide'
    },
    summary: {
      zh: '用 Q9000 或 Odin1 采集建图数据，通过 MindCloudX AI（XAI）云平台（推荐）或 MindCloud Studio 导出 .pcd 与 .bin 接入 ONS2。',
      en: 'Capture mapping data with Q9000 or Odin1 and export .pcd + .bin maps via MindCloudX AI (recommended) or MindCloud Studio.'
    }
  }
]

export const entries: WikiEntry[] = [
  {
    slug: 'odin-nav-stack2',
    title: { zh: 'Odin-Nav-Stack2（v0.2）', en: 'Odin-Nav-Stack2 (v0.2)' },
    summary: {
      zh: '基于 Odin1 的自主巡检导航栈（v0.2 架构条目）：全局 A*、盲区障碍记忆与 NeuPAN 局部规划。',
      en: 'Autonomous patrol navigation stack on Odin1 (v0.2 architecture entry): global A*, blind-spot obstacle memory and NeuPAN local planning.'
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
    slug: 'sru-odin',
    title: { zh: 'SRU-Odin', en: 'SRU-Odin' },
    summary: {
      zh: '单 Odin1 替代 ZED-X 深度与 DLIO 里程计，将 ETH RSL SRU 端到端无地图强化学习导航部署到 Unitree Go2。',
      en: 'One Odin1 replaces ZED-X depth and DLIO odometry to deploy ETH RSL SRU end-to-end mapless RL navigation on Unitree Go2.'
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
 * The dedicated ONS2 column comes right after Overview in chronological order
 * so operators go from product overview -> downloads -> quick start -> detailed install
 * -> Web Console -> OS flashing -> chassis adaptation -> mapped patrol, followed by algorithm
 * entries and evaluation reports.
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
      text: locale === 'zh' ? '算法条目' : 'Algorithm entries',
      items: entries.map((entry) => ({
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
