import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import AskAi from './components/AskAi.vue'
import EntryMeta from './components/EntryMeta.vue'
import Figure from './components/Figure.vue'
import SourceFiles from './components/SourceFiles.vue'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('EntryMeta', EntryMeta)
    app.component('Figure', Figure)
    app.component('SourceFiles', SourceFiles)
    app.component('AskAi', AskAi)
  }
} satisfies Theme
