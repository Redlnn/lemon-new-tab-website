import { ViteSSG } from 'vite-ssg'

import App from './app.vue'
import { initI18n } from './composables/useI18n'
import { routes } from './routes'

import '@/assets/styles/index.scss'

export const createApp = ViteSSG(App, { routes }, ({ router }) => {
  // 根据 URL 的 lang 参数按需加载并切换语言，确保 SSG 渲染前字典已就绪
  router.beforeEach(async (to) => {
    const lang = (to.params.lang as string | undefined) ?? 'en'
    await initI18n(lang)
  })
})
