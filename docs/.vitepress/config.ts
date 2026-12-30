import { execFileSync } from 'node:child_process'
import { defineConfig } from 'vitepress'
import type { DefaultTheme } from 'vitepress/theme'
import { sidebar, type WikiMeta } from './shared'

const base = process.env.BASE_PATH ?? '/nav-wiki/'

/**
 * The chrome shows which revision the site was built from, the way
 * deepwiki.com shows "Last indexed: <date> (<commit>)".
 */
function buildMeta(): WikiMeta {
  try {
    const [commit = '', updated = ''] = execFileSync('git', ['log', '-1', '--format=%h %cs'], {
      encoding: 'utf8'
    })
      .trim()
      .split(' ')
    return { repo: 'bertsin26/nav-wiki', commit, updated }
  } catch {
    return { repo: 'bertsin26/nav-wiki', commit: '', updated: '' }
  }
}

/**
 * Default MiniSearch tokenisation splits on whitespace, which makes Chinese
 * text unsearchable. Split Han runs into single characters plus bigrams so
 * queries like "导航" or "避障" match. The hidden museum page is tokenised as
 * one phrase token so it only appears on an exact, case-insensitive phrase
 * match instead of matching a bare "manifold" query.
 *
 * Keep this function self-contained: VitePress serialises its source into the
 * client bundle, so it cannot reference module-level helpers or constants.
 */
function tokenize(text: string): string[] {
  const normalized = text
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
  if (
    normalized === 'manifold navigation museum' ||
    normalized === '男人如果老了'
  ) {
    return ['__exact_manifold_navigation_museum__']
  }
  const tokens: string[] = []
  for (const chunk of text.split(/[^\p{L}\p{N}]+/u)) {
    if (!chunk) continue
    if (/\p{Script=Han}/u.test(chunk)) {
      const chars = [...chunk]
      tokens.push(...chars)
      for (let i = 0; i < chars.length - 1; i++) tokens.push(chars[i] + chars[i + 1])
    } else {
      tokens.push(chunk.toLowerCase())
    }
  }
  return tokens
}

const themeConfig = {
  siteTitle: 'Manifold Tech NAV WIKI',
  dw: buildMeta(),
  search: {
    provider: 'local',
    options: {
      miniSearch: { options: { tokenize } },
      translations: {
        button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
        modal: {
          displayDetails: '显示详细列表',
          resetButtonTitle: '清除查询条件',
          backButtonTitle: '关闭搜索',
          noResultsText: '找不到相关结果',
          footer: {
            selectText: '选择',
            navigateText: '切换',
            closeText: '关闭'
          }
        }
      },
      locales: {
        zh: {},
        en: {
          translations: {
            button: { buttonText: 'Search docs', buttonAriaLabel: 'Search docs' },
            modal: {
              displayDetails: 'Display detailed list',
              resetButtonTitle: 'Clear the query',
              backButtonTitle: 'Close search',
              noResultsText: 'No results for',
              footer: {
                selectText: 'to select',
                navigateText: 'to navigate',
                closeText: 'to close'
              }
            }
          }
        }
      }
    }
  }
} as DefaultTheme.Config

/**
 * CommonMark does not close ** when the closing delimiter sits right after
 * Chinese punctuation and is immediately followed by a CJK character, e.g.
 * "**标题。**正文". Convert such leftover ** pairs into strong tokens so the
 * source keeps plain ** markers and the page still renders bold.
 */
function cjkStrong(md: any): void {
  md.core.ruler.after('inline', 'cjk_strong', (state: any) => {
    for (const block of state.tokens) {
      if (block.type !== 'inline' || !block.children) continue
      const next: any[] = []
      let changed = false
      for (const token of block.children) {
        if (token.type !== 'text' || !token.content.includes('**')) {
          next.push(token)
          continue
        }
        const parts = token.content.split('**')
        if (parts.length < 3 || (parts.length - 1) % 2 !== 0) {
          next.push(token)
          continue
        }
        changed = true
        for (let i = 0; i < parts.length; i++) {
          const content = parts[i]
          if (i % 2 === 1) {
            const open = new state.Token('strong_open', 'strong', 1)
            const inner = new state.Token('text', '', 0)
            inner.content = content
            const close = new state.Token('strong_close', 'strong', -1)
            next.push(open, inner, close)
          } else if (content) {
            const text = new state.Token('text', '', 0)
            text.content = content
            next.push(text)
          }
        }
      }
      if (changed) block.children = next
    }
  })
}

export default defineConfig({
  base,
  markdown: {
    config: cjkStrong
  },
  lang: 'zh-CN',
  title: 'Manifold Tech NAV WIKI',
  appearance: { initialValue: 'light' } as never,
  description: 'Manifold Tech NAV WIKI',
  cleanUrls: false,
  ignoreDeadLinks: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg?v=2` }],
    ['link', { rel: 'icon', type: 'image/png', sizes: '32x32', href: `${base}favicon.png` }],
    ['link', { rel: 'apple-touch-icon', sizes: '180x180', href: `${base}apple-touch-icon.png` }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ],
  locales: {
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      link: '/zh/',
      title: 'Manifold Tech NAV WIKI',
      description: 'ONS2 导航栈部署与使用教程、导航算法复现记录与工程适配笔记。',
      themeConfig: {
        siteTitle: 'Manifold Tech NAV WIKI',
        nav: [
          { text: 'ONS2 专栏', link: '/zh/tutorials/ons2-overview' },
          { text: '安装包下载链接', link: '/zh/downloads/odin-installer' },
          {
            text: '算法与评测',
            items: [
              { text: 'Odin-Nav-Stack2（v0.2）', link: '/zh/entries/odin-nav-stack2' },
              { text: 'MT-Real2Sim-Tutorial', link: '/zh/entries/mt-real2sim-tutorial' },
              { text: 'SRU-Odin', link: '/zh/entries/sru-odin' },
              { text: 'Manifold4D', link: '/zh/entries/manifold4d' }
            ]
          }
        ],
        sidebar: sidebar('zh'),
        outline: { label: '本页目录', level: [2, 3] },
        docFooter: { prev: '上一篇', next: '下一篇' },
        darkModeSwitchLabel: '外观',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        sidebarMenuLabel: '菜单',
        returnToTopLabel: '回到顶部'
      }
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'Manifold Tech NAV WIKI',
      description:
        'ONS2 deployment and console guides, navigation algorithm reproductions, and engineering adaptation notes.',
      themeConfig: {
        siteTitle: 'Manifold Tech NAV WIKI',
        nav: [
          { text: 'ONS2', link: '/en/tutorials/ons2-overview' },
          { text: 'Download Links', link: '/en/downloads/odin-installer' },
          {
            text: 'Research',
            items: [
              { text: 'Odin-Nav-Stack2 (v0.2)', link: '/en/entries/odin-nav-stack2' },
              { text: 'MT-Real2Sim-Tutorial', link: '/en/entries/mt-real2sim-tutorial' },
              { text: 'SRU-Odin', link: '/en/entries/sru-odin' },
              { text: 'Manifold4D', link: '/en/entries/manifold4d' }
            ]
          }
        ],
        sidebar: sidebar('en'),
        outline: { label: 'On this page', level: [2, 3] },
        docFooter: { prev: 'Previous page', next: 'Next page' },
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to light theme',
        darkModeSwitchTitle: 'Switch to dark theme',
        sidebarMenuLabel: 'Menu',
        returnToTopLabel: 'Return to top'
      }
    }
  },
  themeConfig
})
