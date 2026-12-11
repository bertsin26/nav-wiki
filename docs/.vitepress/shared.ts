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

export const entries: WikiEntry[] = [
  {
    slug: 'mt-real2sim-tutorial',
    title: { zh: 'MT-Real2Sim-Tutorial', en: 'MT-Real2Sim-Tutorial' },
    summary: {
      zh: '把真实场景搬进 Isaac Sim，用和实机一样的 ROS 接口跑导航算法。',
      en: 'Run navigation algorithms in Isaac Sim through the same ROS interface as the real robot.'
    }
  },
  {
    slug: 'odin-nav-stack2',
    title: { zh: 'Odin-Nav-Stack2（ONS2）', en: 'Odin-Nav-Stack2 (ONS2)' },
    summary: {
      zh: '基于 Odin1 的自主巡检导航栈：全局 A*、盲区障碍记忆与 NeuPAN 局部规划。',
      en: 'Autonomous patrol navigation stack on Odin1: global A*, blind-spot obstacle memory and NeuPAN local planning.'
    }
  }
]

export function nav(locale: Locale) {
  return [
    { text: locale === 'zh' ? '首页' : 'Home', link: `/${locale}/` },
    {
      text: locale === 'zh' ? '指南' : 'Guide',
      link: `/${locale}/guide/`,
      activeMatch: `^/${locale}/guide/`
    },
    {
      text: locale === 'zh' ? '算法条目' : 'Entries',
      link: `/${locale}/entries/${entries[0].slug}`,
      activeMatch: `^/${locale}/entries/`
    }
  ]
}

export function sidebar(locale: Locale) {
  return [
    {
      text: locale === 'zh' ? '指南' : 'Guide',
      items: guides.map((guide) => ({
        text: guide.title[locale],
        link: `/${locale}/guide/${guide.slug}`
      }))
    },
    {
      text: locale === 'zh' ? '算法条目' : 'Entries',
      items: entries.map((entry) => ({
        text: entry.title[locale],
        link: `/${locale}/entries/${entry.slug}`
      }))
    }
  ]
}
