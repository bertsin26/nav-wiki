import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import Layout from './Layout.vue'
import AskAi from './components/AskAi.vue'
import FeedbackButton from './components/FeedbackButton.vue'
import EntryMeta from './components/EntryMeta.vue'
import Figure from './components/Figure.vue'
import SourceFiles from './components/SourceFiles.vue'
import InstallerDownloads from './components/InstallerDownloads.vue'
import DeployFlow from './components/DeployFlow.vue'
import WikiVideo from './components/WikiVideo.vue'
import WikiHome from './components/WikiHome.vue'
import StepCarousel from './components/StepCarousel.vue'
import HotspotImage from './components/HotspotImage.vue'
import SmartTable from './components/SmartTable.vue'
import FeatureDeck from './components/FeatureDeck.vue'
import EmbedBrowser from './components/EmbedBrowser.vue'
import './style.css'
import './redesign.css'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('EntryMeta', EntryMeta)
    app.component('Figure', Figure)
    app.component('SourceFiles', SourceFiles)
    app.component('InstallerDownloads', InstallerDownloads)
    app.component('DeployFlow', DeployFlow)
    app.component('WikiVideo', WikiVideo)
    app.component('WikiHome', WikiHome)
    app.component('StepCarousel', StepCarousel)
    app.component('HotspotImage', HotspotImage)
    app.component('SmartTable', SmartTable)
    app.component('FeatureDeck', FeatureDeck)
    app.component('EmbedBrowser', EmbedBrowser)
    app.component('AskAi', AskAi)
    app.component('FeedbackButton', FeedbackButton)
  }
} satisfies Theme
