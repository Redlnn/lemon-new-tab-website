<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { useRoute } from 'vue-router'

import { useTranslation } from '@/composables/useI18n'
import { useI18nHead } from '@/composables/useI18nHead'

const NewTabPreview = defineAsyncComponent(() => import('@/components/NewTabPreview.vue'))

const route = useRoute()
const currentLang = computed(() => (route.params.lang as 'zh-CN' | 'en') || 'zh-CN')
const isZh = computed(() => currentLang.value !== 'en')
const { t } = useTranslation()

const ONLINE_VERSION_URL = 'https://online.lemon.redlnn.top'

function scrollToSection(id: string) {
  const target = document.getElementById(id)
  if (!target) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const navHeight = 52
  const top = target.getBoundingClientRect().top + window.scrollY - navHeight
  window.scrollTo({
    top: Math.max(0, top),
    behavior: reduceMotion ? 'auto' : 'smooth',
  })
}

const storeLinks = [
  {
    key: 'chrome',
    label: 'Chrome Web Store',
    version: 'Chrome 125+',
    href: 'https://chromewebstore.google.com/detail/bhbpmpflnpnkjanfgbjjhldccbckjohb',
  },
  {
    key: 'edge',
    label: 'Edge Add-ons',
    version: 'Edge 125+',
    href: 'https://microsoftedge.microsoft.com/addons/detail/keikkgfgidagjlicckkangkfgnbdjdnh',
  },
  {
    key: 'firefox',
    label: 'Firefox Add-ons',
    version: 'Firefox 147+',
    href: 'https://addons.mozilla.org/firefox/addon/lemon-new-tab/',
  },
  {
    key: 'github',
    label: 'GitHub Releases',
    href: 'https://github.com/Redlnn/lemon-new-tab-page/releases/latest',
  },
] as const

const jsonLd = computed(() =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Lemon New Tab',
    alternateName: '柠檬起始页',
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Chrome, Microsoft Edge, Firefox',
    description: t('home.description'),
    url: `https://lemon.redlnn.top/${currentLang.value}/`,
    softwareHelp: `https://lemon.redlnn.top/${currentLang.value}/privacy`,
    license: 'https://www.gnu.org/licenses/agpl-3.0.html',
    codeRepository: 'https://github.com/Redlnn/lemon-new-tab-page',
  }),
)

useHead({
  title: computed(() => t('title.index')),
  meta: computed(() => [
    { name: 'description', content: t('home.description') },
    { name: 'robots', content: 'index,follow,max-image-preview:large' },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: t('title.index') },
    { property: 'og:description', content: t('home.description') },
    { property: 'og:image', content: 'https://lemon.redlnn.top/wallpapers/golden-coast.webp' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ]),
  script: computed(() => [
    {
      type: 'application/ld+json',
      innerHTML: jsonLd.value,
    },
  ]),
})
useI18nHead()

// Gentle Apple scroll reveal + below-the-fold lazy mount for NewTabPreview (keeps initial HTML/CSS/JS tiny)
const homeRef = ref<HTMLElement | null>(null)
const previewHostRef = ref<HTMLElement | null>(null)
const shouldMountPreview = ref(false)
let revealObserver: IntersectionObserver | undefined
let previewObserver: IntersectionObserver | undefined
let previewIdleHandle: number | undefined
let previewTimer: ReturnType<typeof setTimeout> | undefined

function mountPreview() {
  if (shouldMountPreview.value) return
  shouldMountPreview.value = true
  previewObserver?.disconnect()
  if (previewIdleHandle !== undefined && 'cancelIdleCallback' in window) {
    window.cancelIdleCallback(previewIdleHandle)
  }
  if (previewTimer) clearTimeout(previewTimer)
}

onMounted(() => {
  if (previewHostRef.value && typeof IntersectionObserver !== 'undefined') {
    previewObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          mountPreview()
        }
      },
      { rootMargin: '500px 0px' },
    )
    previewObserver.observe(previewHostRef.value)
  }

  // Warm the async preview chunk during idle time so scrolling down feels instant
  if ('requestIdleCallback' in window) {
    previewIdleHandle = window.requestIdleCallback(mountPreview, { timeout: 2200 })
  } else {
    previewTimer = setTimeout(mountPreview, 1500)
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const targets = homeRef.value?.querySelectorAll<HTMLElement>('[data-reveal]')
  if (!targets?.length) return

  const fold = window.innerHeight * 0.96
  targets.forEach((el) => {
    if (el.getBoundingClientRect().top > fold) {
      el.classList.add('reveal-ready')
    }
  })

  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('reveal-in')
        revealObserver?.unobserve(entry.target)
      })
    },
    { threshold: 0.1 },
  )

  targets.forEach((el) => {
    if (el.classList.contains('reveal-ready')) {
      revealObserver?.observe(el)
    }
  })
})

onBeforeUnmount(() => {
  revealObserver?.disconnect()
  previewObserver?.disconnect()
  if (previewIdleHandle !== undefined && 'cancelIdleCallback' in window) {
    window.cancelIdleCallback(previewIdleHandle)
  }
  if (previewTimer) clearTimeout(previewTimer)
})
</script>

<template>
  <main ref="homeRef" class="home">
    <!-- HERO: Full-viewport dedicated to Logo, Slogan, and Actions -->
    <section class="hero">
      <div class="hero__inner">
        <img
          class="hero__logo"
          src="/icon.svg"
          :alt="t('brand')"
          width="88"
          height="88"
          draggable="false"
        />
        <h1 class="hero__slogan">{{ t('home.lead') }}</h1>
        <p class="hero__intro">{{ t('home.intro') }}</p>

        <div class="hero__actions">
          <a class="pill pill--lemon" href="#install" @click.prevent="scrollToSection('install')">
            {{ t('home.primaryCta') }}
          </a>
          <a
            class="pill pill--outline"
            :href="ONLINE_VERSION_URL"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t('home.onlineCta') }}
          </a>
          <a
            class="chevron-link"
            href="https://github.com/Redlnn/lemon-new-tab-page"
            target="_blank"
            rel="noreferrer"
          >
            <span>{{ t('home.secondaryCta') }}</span>
            <span class="chevron-link__arrow" aria-hidden="true">›</span>
          </a>
        </div>

        <p class="hero__support">Chrome 125+ · Edge 125+ · Firefox 147+</p>
      </div>

      <button
        class="hero__scroll-cue"
        type="button"
        :aria-label="t('home.scrollCue')"
        @click="scrollToSection('showcase')"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </section>

    <!-- SHOWCASE: Real-Wallpaper Interactive Preview with Toggleable Monet Extraction -->
    <section id="showcase" class="band band--alt showcase" aria-labelledby="showcase-title">
      <div class="container container--wide">
        <header class="section-header section-header--center" data-reveal>
          <h2 id="showcase-title">{{ t('home.showcaseTitle') }}</h2>
          <p>{{ t('home.showcaseIntro') }}</p>
        </header>

        <div ref="previewHostRef" data-reveal>
          <NewTabPreview v-if="shouldMountPreview" />
          <div v-else class="preview-skeleton" aria-hidden="true">
            <div class="preview-skeleton__frame">
              <div class="preview-skeleton__screen" />
            </div>
            <div class="preview-skeleton__controls" />
          </div>
        </div>
      </div>
    </section>

    <!-- FEATURES: Apple Borderless Surface Gallery -->
    <section id="features" class="band features" aria-labelledby="features-title">
      <div class="container">
        <header class="section-header" data-reveal>
          <h2 id="features-title">{{ t('home.featuresTitle') }}</h2>
        </header>

        <div class="gallery">
          <!-- Wide Card 1: Search -->
          <article class="gallery-card gallery-card--wide" data-reveal>
            <div class="gallery-card__copy">
              <h3>{{ t('home.features.search.title') }}</h3>
              <p>
                <strong>{{ t('home.features.search.lead') }}</strong>
                {{ t('home.features.search.text') }}
              </p>
            </div>
            <div class="gallery-visual gallery-visual--search" aria-hidden="true">
              <div class="mock-search-pill">
                <span class="mock-search-pill__left">
                  <svg viewBox="0 0 24 24">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m19.5 19.5-3.8-3.8" />
                  </svg>
                  <span>{{ t('home.preview.searchPlaceholder') }}</span>
                </span>
                <span class="mock-search-pill__enter">↵</span>
              </div>
              <div class="mock-engine-list">
                <span>Bing</span>
                <span>Google</span>
                <span>{{ isZh ? '百度' : 'Baidu' }}</span>
                <span>DuckDuckGo</span>
                <span>Yandex</span>
              </div>
            </div>
          </article>

          <!-- Card 2: Quick Links & Dock -->
          <article class="gallery-card" data-reveal>
            <div class="gallery-card__copy">
              <h3>{{ t('home.features.quickLinks.title') }}</h3>
              <p>
                <strong>{{ t('home.features.quickLinks.lead') }}</strong>
                {{ t('home.features.quickLinks.text') }}
              </p>
            </div>
            <div class="gallery-visual gallery-visual--dock" aria-hidden="true">
              <div class="mock-dock">
                <span class="mock-dock__tile mock-dock__tile--lemon">
                  <img src="/icon.svg" alt="" width="24" height="24" />
                </span>
                <span class="mock-dock__tile">B</span>
                <span class="mock-dock__tile">G</span>
                <span class="mock-dock__tile">V</span>
                <span class="mock-dock__tile mock-dock__tile--plus">+</span>
              </div>
            </div>
          </article>

          <!-- Card 3: Wallpaper & Monet -->
          <article class="gallery-card" data-reveal>
            <div class="gallery-card__copy">
              <h3>{{ t('home.features.theme.title') }}</h3>
              <p>
                <strong>{{ t('home.features.theme.lead') }}</strong>
                {{ t('home.features.theme.text') }}
              </p>
            </div>
            <div class="gallery-visual gallery-visual--orbs" aria-hidden="true">
              <span class="mock-orb mock-orb--gold" />
              <span class="mock-orb mock-orb--blue" />
              <span class="mock-orb mock-orb--rose" />
              <span class="mock-orb mock-orb--green" />
            </div>
          </article>

          <!-- Card 4: Bookmarks -->
          <article class="gallery-card" data-reveal>
            <div class="gallery-card__copy">
              <h3>{{ t('home.features.bookmarks.title') }}</h3>
              <p>
                <strong>{{ t('home.features.bookmarks.lead') }}</strong>
                {{ t('home.features.bookmarks.text') }}
              </p>
            </div>
            <div class="gallery-visual gallery-visual--bookmarks" aria-hidden="true">
              <div class="mock-bm-row">
                <span>{{ isZh ? '常用开发文档' : 'Developer Docs' }}</span>
                <span>›</span>
              </div>
              <div class="mock-bm-row mock-bm-row--muted">
                <span>{{ isZh ? '设计灵感收藏' : 'Design Inspiration' }}</span>
                <span>›</span>
              </div>
            </div>
          </article>

          <!-- Card 5: Clock & Quote -->
          <article class="gallery-card" data-reveal>
            <div class="gallery-card__copy">
              <h3>{{ t('home.features.clock.title') }}</h3>
              <p>
                <strong>{{ t('home.features.clock.lead') }}</strong>
                {{ t('home.features.clock.text') }}
              </p>
            </div>
            <div class="gallery-visual gallery-visual--clock" aria-hidden="true">
              <div class="mock-clock">
                <span>11:</span><span class="mock-clock__accent">08</span>
              </div>
              <div class="mock-clock__caption">
                {{ isZh ? '丙午年 十一月初九 · 每日一言' : 'Friday, Dec 18 · Daily Quote' }}
              </div>
            </div>
          </article>

          <!-- Wide Card 6: Backup & WebDAV Sync -->
          <article class="gallery-card gallery-card--wide gallery-card--compact" data-reveal>
            <div class="gallery-card__copy">
              <h3>{{ t('home.features.sync.title') }}</h3>
              <p>
                <strong>{{ t('home.features.sync.lead') }}</strong>
                {{ t('home.features.sync.text') }}
              </p>
            </div>
            <div class="gallery-visual gallery-visual--sync" aria-hidden="true">
              <div class="mock-sync-node">{{ isZh ? '本机存储' : 'Local Storage' }}</div>
              <span class="mock-sync-arrow">↔</span>
              <div class="mock-sync-node">{{ isZh ? 'JSON 备份 / WebDAV' : 'JSON / WebDAV' }}</div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- PRIVACY: Apple Manifesto Style -->
    <section id="privacy" class="band band--alt privacy" aria-labelledby="privacy-title">
      <div class="container container--narrow" data-reveal>
        <div class="privacy__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <rect x="5" y="11" width="14" height="10" rx="3" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>
        <h2 id="privacy-title">{{ t('home.privacyTitle') }}</h2>
        <p class="privacy__text">{{ t('home.privacyText') }}</p>
        <div class="privacy__links">
          <RouterLink class="chevron-link" :to="`/${currentLang}/privacy`">
            <span>{{ t('privacy') }}</span>
            <span class="chevron-link__arrow" aria-hidden="true">›</span>
          </RouterLink>
          <RouterLink class="chevron-link" :to="`/${currentLang}/tos`">
            <span>{{ t('tos') }}</span>
            <span class="chevron-link__arrow" aria-hidden="true">›</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- INSTALL: Clean 4-Platform Shelf -->
    <section id="install" class="band install" aria-labelledby="install-title">
      <div class="container">
        <header class="section-header section-header--center" data-reveal>
          <h2 id="install-title">{{ t('home.installTitle') }}</h2>
          <p>{{ t('home.installText') }}</p>
        </header>

        <div class="store-grid" data-reveal>
          <a
            v-for="item in storeLinks"
            :key="item.key"
            :href="item.href"
            target="_blank"
            rel="noreferrer"
            class="store-card"
          >
            <div class="store-card__icon" aria-hidden="true">
              <!-- Chrome (FontAwesome 7 Brands) -->
              <svg v-if="item.key === 'chrome'" viewBox="0 0 640 640">
                <path
                  d="M64 320c0-46.6 12.5-90.4 34.3-128.9l109.8 191.2C230 421.5 271.9 448 320 448c14.3 0 27.1-2.3 40.8-6.6l-76.3 132.2C159.9 556.3 64 449.3 64 320m365.1 65.6c12.3-19.2 18.9-42.5 18.9-65.6c0-38.2-16.8-72.5-43.3-96h152.7c12 29.6 18.6 62.1 18.6 96c0 141.4-114.6 255.1-256 256zM541.8 192H320c-62.9 0-113.7 44.1-125.5 102.7l-76.3-132.2C165 102.5 238 64 320 64c94.8 0 177.5 51.5 221.8 128M408 320c0 48.6-39.4 88-88 88s-88-39.4-88-88s39.4-88 88-88s88 39.4 88 88"
                />
              </svg>
              <!-- Edge (FontAwesome 7 Brands) -->
              <svg v-else-if="item.key === 'edge'" viewBox="0 0 640 640">
                <path
                  d="M184.1 101.4c41-25.2 87.6-38.2 134.9-37.4c168 0 257 123.8 257 219.5c-.1 32.7-13 63.9-35.9 87.2c-22.9 23.2-54 36.5-86.7 37c-75.2 0-91.5-23.1-91.5-32c0-3.8 1.2-6.2 4.8-9.4l1-1.2l.4-1.6c10.5-11.5 15.9-26.2 15.9-41.6c0-78.7-82.2-142.7-184-142.7c-37.5-.3-74.5 8.9-107.5 26.9c27-57.5 82.7-97.6 91.3-103.8c.8-.6.3-.8.3-.8zm15.6 318.1c-1.4 30 4.6 60 16.4 87.2c13.6 26.4 32.7 51 56.5 69.3c-59.5-11.5-111.5-43.9-149.4-89.3C85.1 440.3 64 382.4 64 321.9c0-51.2 62.4-94.4 136-94.4c36.6-.6 72.4 10.9 101.8 32.7l-3.6 1.2c-51.5 17.6-98.5 90.7-98.5 158.1M533.8 464l-.7.1c-11.8 18.8-25.9 35.1-42.2 49.5c-30.8 28-68.1 45.5-108.8 49.9c-18.6.3-36.8-3.2-53.8-11.4c-25.6-10.3-47.1-30-61.6-53c-14.4-23.9-21.1-51.7-19-79.6c-.6-20.1 5.4-40.3 15-58.2c13.9 33.1 37.5 61.3 67.6 80.8s65.5 29.5 101.4 28.6c31 .3 62.1-6.7 90.2-20.5l1.9-.9c3.9-2.3 7.7-3.9 11.6 0c4.5 4.9 1.8 9.2-1.2 14c-.2.2-.3.5-.4.7"
                />
              </svg>
              <!-- Firefox Browser (FontAwesome 7 Brands) -->
              <svg v-else-if="item.key === 'firefox'" viewBox="0 0 640 640">
                <path
                  d="M545.6 236.9c-10.6-25.5-32.1-53-48.9-61.7c13.7 26.9 21.7 53.9 24.7 74c0 .1 0 .3.1.4c-27.6-68.8-74.4-96.5-112.6-156.8c-15-23.7-10.9-25.2-13.1-24.7l-.1.1c-46.7 26-75.3 78.4-82.6 122.7c-16.6.9-32.9 5-47.9 12.1c-1.4.6-2.5 1.7-3.1 3s-.9 2.8-.6 4.3c.2.8.6 1.6 1.1 2.3s1.2 1.3 1.9 1.7s1.6.7 2.4.8s1.7 0 2.5-.3l.5-.2c15.5-7.3 32.4-11.2 49.5-11.3c62.8-.6 97.2 44 107.6 62.3c-13-9.2-36.4-18.2-58.8-14.3c87.7 43.9 64.2 194.5-57.4 189.2c-59.5-2.6-97.1-51-100.5-90.8c0 0 11.2-41.9 80.6-41.9c7.5 0 28.9-20.9 29.3-27c-.1-2-42.5-18.9-59.1-35.2c-8.8-8.7-13.1-12.9-16.8-16.1q-3-2.55-6.3-4.8c-5.6-19.5-5.8-40-.7-59.6c-25.1 11.4-44.6 29.4-58.7 45.4h-.1c-9.7-12.2-9-52.6-8.4-61.1c-.1-.5-7.2 3.7-8.2 4.3c-8.6 6.1-16.5 12.9-23.8 20.4c-16.3 16.6-44.1 50.2-55.5 101.2c-4.5 20.4-6.8 44.4-6.8 52.3c0 134.7 109.2 243.9 243.9 243.9c120.6 0 223-87.2 240.4-202.6c11.6-76.7-14.7-131.1-14.7-132z"
                />
              </svg>
              <!-- GitHub Releases (FontAwesome 7 Brands) -->
              <svg v-else viewBox="0 0 640 640">
                <path
                  d="M280.5 426.5c-66-8-112.5-55.5-112.5-117c0-25 9-52 24-70c-6.5-16.5-5.5-51.5 2-66c20-2.5 47 8 63 22.5c19-6 39-9 63.5-9s44.5 3 62.5 8.5c15.5-14 43-24.5 63-22c7 13.5 8 48.5 1.5 65.5c16 19 24.5 44.5 24.5 70.5c0 61.5-46.5 108-113.5 116.5c17 11 28.5 35 28.5 62.5v52c0 15 12.5 23.5 27.5 17.5C505 523.5 576 433 576 321c0-141.5-115-257-256.5-257S64 179.5 64 321c0 111 70.5 203 165.5 237.5c13.5 5 26.5-4 26.5-17.5v-40c-7 3-16 5-24 5c-33 0-52.5-18-66.5-51.5c-5.5-13.5-11.5-21.5-23-23c-6-.5-8-3-8-6c0-6 10-10.5 20-10.5c14.5 0 27 9 40 27.5c10 14.5 20.5 21 33 21s20.5-4.5 32-16c8.5-8.5 15-16 21-21"
                />
              </svg>
            </div>

            <div class="store-card__body">
              <div class="store-card__name">{{ item.label }}</div>
              <div class="store-card__meta">
                <span>{{ 'version' in item ? item.version : t('home.offlineZip') }}</span>
                <span class="store-card__arrow" aria-hidden="true">›</span>
              </div>
            </div>
          </a>
        </div>

        <p class="install__online-note" data-reveal>
          <span>{{ t('home.onlineNote') }}</span>
          <a
            class="install__online-link"
            :href="ONLINE_VERSION_URL"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{{ t('home.onlineCta') }}</span>
            <span aria-hidden="true">›</span>
          </a>
        </p>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="site-footer">
      <div class="container site-footer__inner">
        <span>{{ t('home.footerNote') }}</span>
        <div class="site-footer__links">
          <a :href="ONLINE_VERSION_URL" target="_blank" rel="noopener noreferrer">
            {{ t('home.onlineCta') }}
          </a>
          <RouterLink :to="`/${currentLang}/privacy`">{{ t('privacy') }}</RouterLink>
          <RouterLink :to="`/${currentLang}/tos`">{{ t('tos') }}</RouterLink>
          <a href="https://github.com/Redlnn/lemon-new-tab-page" target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </div>
    </footer>
  </main>
</template>

<style scoped>
.home {
  overflow-x: clip;
}

.container {
  width: min(calc(100% - var(--page-inline) * 2), var(--content-width));
  margin: 0 auto;
}

.container--wide {
  width: min(calc(100% - var(--page-inline) * 2), 1040px);
}

.container--narrow {
  width: min(calc(100% - var(--page-inline) * 2), 700px);
  text-align: center;
}

.band {
  padding: clamp(88px, 11vw, 136px) 0;
  scroll-margin-top: 52px;
}

.band--alt {
  background-color: var(--color-bg-alt);
}

/* HERO: Full-viewport (100dvh), Pure Apple Typography & Breathing Room */
.hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 92px var(--page-inline) 88px;
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
  background-image: radial-gradient(
    50% 42% at 50% 42%,
    rgb(251 214 90 / 0.12) 0%,
    rgb(251 214 90 / 0) 72%
  );
}

.hero__inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 780px;
}

.hero__logo {
  display: block;
  width: clamp(72px, 8.5vw, 92px);
  height: clamp(72px, 8.5vw, 92px);
  margin-bottom: 28px;
}

.hero__slogan {
  margin: 0;
  font-size: clamp(38px, 6.2vw, 68px);
  font-weight: 650;
  letter-spacing: -0.03em;
  line-height: 1.08;
  text-wrap: balance;
}

.hero__intro {
  max-width: 540px;
  margin: 20px 0 0;
  font-size: clamp(16px, 2vw, 20px);
  line-height: 1.55;
  color: var(--color-text-muted);
  text-wrap: balance;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 20px;
  align-items: center;
  justify-content: center;
  margin-top: 36px;
}

.pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 0 26px;
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  border-radius: 999px;
  transition:
    background-color 180ms ease,
    border-color 180ms ease,
    transform 180ms cubic-bezier(0.25, 0.1, 0.25, 1),
    box-shadow 200ms ease;
}

.pill:hover {
  transform: scale(1.015);
}

.pill--lemon {
  color: #1d1d1f;
  background: var(--color-accent);
  border: 0;
}

.pill--lemon:hover {
  background: var(--color-accent-hover);
  box-shadow: 0 12px 28px -10px rgb(245 184 0 / 0.48);
}

.pill--outline {
  color: var(--color-text);
  background: transparent;
  border: 1px solid var(--color-border-strong);
}

.pill--outline:hover {
  background: var(--color-bg-alt);
}

.chevron-link {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  font-size: 16px;
  color: var(--color-link);
  text-decoration: none;
}

.chevron-link:hover span:first-child {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.chevron-link__arrow {
  font-size: 19px;
  line-height: 1;
}

.hero__support {
  margin: 26px 0 0;
  font-size: 13px;
  color: var(--color-text-soft);
  letter-spacing: 0.01em;
}

.hero__scroll-cue {
  position: absolute;
  bottom: 24px;
  left: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  color: var(--color-text-soft);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 50%;
  transform: translateX(-50%);
  animation: hero-cue-bob 2.4s ease-in-out infinite;
  transition: color 180ms ease;
}

.hero__scroll-cue:hover {
  color: var(--color-text);
}

.hero__scroll-cue svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@keyframes hero-cue-bob {
  0%,
  100% {
    opacity: 0.45;
    transform: translate(-50%, 0);
  }

  50% {
    opacity: 0.9;
    transform: translate(-50%, 5px);
  }
}

/* SECTION HEADERS */
.section-header {
  max-width: 680px;
  margin-bottom: clamp(44px, 6vw, 64px);
}

.section-header--center {
  margin-inline: auto;
  text-align: center;
}

.section-header h2,
.privacy h2 {
  margin: 0;
  font-size: clamp(30px, 4.8vw, 48px);
  font-weight: 650;
  letter-spacing: -0.03em;
  line-height: 1.1;
  text-wrap: balance;
  user-select: none;
  -webkit-user-select: none;
}

.section-header p {
  margin: 16px 0 0;
  font-size: clamp(16px, 1.9vw, 18px);
  line-height: 1.6;
  color: var(--color-text-muted);
}

/* Exact-ratio placeholder while async NewTabPreview hydrates below the fold (0 CLS) */
.preview-skeleton__frame {
  padding: 10px;
  background: #141416;
  border-radius: 26px;
  box-shadow: var(--shadow-display);
}

.preview-skeleton__screen {
  width: 100%;
  aspect-ratio: 16 / 10;
  min-height: 480px;
  background: radial-gradient(circle at 50% 38%, rgb(245 184 0 / 0.16), rgb(20 20 24 / 0.94) 68%);
  border-radius: 17px;
}

.preview-skeleton__controls {
  height: 40px;
  margin-top: 28px;
}

/* APPLE BORDERLESS FEATURE GALLERY */
.gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}

.gallery-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 340px;
  padding: clamp(28px, 4vw, 40px);
  background: var(--color-bg-alt);
  border-radius: var(--radius-lg);
}

.gallery-card--wide {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 32px;
  align-items: center;
  min-height: 300px;
  padding: clamp(30px, 4.5vw, 48px);
}

.gallery-card--compact {
  min-height: 240px;
}

.gallery-card__copy h3 {
  margin: 0;
  font-size: clamp(22px, 2.8vw, 29px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
  user-select: none;
  -webkit-user-select: none;
}

.gallery-card__copy p {
  margin: 14px 0 0;
  font-size: 16px;
  line-height: 1.62;
  color: var(--color-text-muted);
}

.gallery-card__copy strong {
  font-weight: 600;
  color: var(--color-text);
}

/* Minimal Sculptural Feature Visuals */
.gallery-visual {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 32px;
  user-select: none;
  -webkit-user-select: none;
}

.gallery-card--wide .gallery-visual {
  margin-top: 0;
}

.gallery-visual--search {
  flex-direction: column;
  gap: 18px;
}

.mock-search-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: min(360px, 100%);
  height: 52px;
  padding: 0 12px 0 20px;
  background: var(--color-surface);
  border-radius: 999px;
  box-shadow: var(--shadow-card);
}

.mock-search-pill__left {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  font-size: 15px;
  color: var(--color-text-muted);
}

.mock-search-pill__left svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: var(--color-text-soft);
  stroke-width: 1.8;
  stroke-linecap: round;
}

.mock-search-pill__enter {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  font-size: 13px;
  font-weight: 600;
  color: #1d1d1f;
  background: var(--color-accent);
  border-radius: 50%;
}

.mock-engine-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: center;
  font-size: 12px;
  color: var(--color-text-soft);
}

.mock-dock {
  display: inline-flex;
  gap: 10px;
  align-items: center;
  padding: 10px 14px;
  background: var(--color-surface);
  border-radius: 20px;
  box-shadow: var(--shadow-card);
}

.mock-dock__tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  font-size: 14px;
  font-weight: 600;
  color: var(--color-text);
  background: var(--color-bg-alt);
  border-radius: 12px;
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
}

.mock-dock__tile:hover {
  transform: translateY(-5px) scale(1.1);
}

.mock-dock__tile--lemon {
  background: color-mix(in srgb, var(--color-accent) 18%, var(--color-surface));
}

.mock-dock__tile--plus {
  font-size: 18px;
  font-weight: 400;
  color: var(--color-text-muted);
}

.gallery-visual--orbs {
  padding: 12px 0;
}

.mock-orb {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  box-shadow: var(--shadow-card);
}

.mock-orb + .mock-orb {
  margin-left: -12px;
}

.mock-orb--gold {
  background: linear-gradient(135deg, #efbd8c, #825522);
}

.mock-orb--blue {
  background: linear-gradient(135deg, #a5cce5, #2e6582);
}

.mock-orb--rose {
  background: linear-gradient(135deg, #f6b6bf, #8a4d58);
}

.mock-orb--green {
  background: linear-gradient(135deg, #aed0a6, #42683e);
}

.gallery-visual--bookmarks {
  flex-direction: column;
  gap: 10px;
  align-items: stretch;
  width: min(300px, 100%);
  margin-inline: auto;
}

.mock-bm-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  font-size: 14px;
  font-weight: 500;
  background: var(--color-surface);
  border-radius: 14px;
  box-shadow: var(--shadow-pill);
}

.mock-bm-row--muted {
  color: var(--color-text-muted);
  opacity: 0.78;
}

.gallery-visual--clock {
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
  width: 100%;
}

.mock-clock {
  font-size: 46px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.04em;
  line-height: 1;
}

.mock-clock__accent {
  color: var(--color-accent-strong);
}

.mock-clock__caption {
  font-size: 13px;
  color: var(--color-text-soft);
}

.gallery-visual--sync {
  gap: 14px;
  flex-wrap: wrap;
}

.mock-sync-node {
  padding: 13px 20px;
  font-size: 14px;
  font-weight: 500;
  background: var(--color-surface);
  border-radius: 14px;
  box-shadow: var(--shadow-pill);
}

.mock-sync-arrow {
  font-size: 18px;
  color: var(--color-text-soft);
}

/* PRIVACY MANIFESTO */
.privacy__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  margin-bottom: 20px;
  color: var(--color-accent-strong);
}

.privacy__icon svg {
  width: 38px;
  height: 38px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.privacy__text {
  margin: 22px auto 0;
  font-size: clamp(16px, 2vw, 19px);
  line-height: 1.65;
  color: var(--color-text-muted);
}

.privacy__links {
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  justify-content: center;
  margin-top: 30px;
  user-select: none;
  -webkit-user-select: none;
}

/* INSTALL SHELF */
.store-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.store-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 162px;
  padding: 24px;
  color: var(--color-text);
  text-decoration: none;
  user-select: none;
  -webkit-user-select: none;
  background: var(--color-bg-alt);
  border-radius: 22px;
  transition: transform 200ms cubic-bezier(0.25, 0.1, 0.25, 1);
}

.store-card:hover {
  transform: translateY(-3px);
}

.store-card__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  color: var(--color-text);
}

.store-card__icon svg {
  display: block;
  width: 32px;
  height: 32px;
  fill: currentColor;
}

.store-card__body {
  margin-top: 32px;
}

.store-card__name {
  font-size: 15px;
  font-weight: 600;
}

.store-card__meta {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
  font-size: 12px;
  color: var(--color-text-muted);
}

.store-card__arrow {
  font-size: 16px;
  color: var(--color-link);
  transition: transform 160ms ease;
}

.store-card:hover .store-card__arrow {
  transform: translateX(2px);
}

.install__online-note {
  max-width: 680px;
  margin: 28px auto 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--color-text-muted);
  text-align: center;
  text-wrap: balance;
}

.install__online-link {
  display: inline-flex;
  gap: 3px;
  align-items: center;
  margin-left: 5px;
  font-weight: 500;
  color: var(--color-link);
  text-decoration: none;
  user-select: none;
  -webkit-user-select: none;
}

.install__online-link:hover span:first-child {
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* FOOTER */
.site-footer {
  padding: 32px 0 44px;
  font-size: 12px;
  color: var(--color-text-soft);
  user-select: none;
  -webkit-user-select: none;
  border-top: 1px solid var(--color-hairline);
}

.site-footer__inner {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 24px;
  align-items: center;
  justify-content: space-between;
}

.site-footer__links {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
}

.site-footer__links a {
  color: inherit;
  text-decoration: none;
}

.site-footer__links a:hover {
  color: var(--color-text);
  text-decoration: underline;
  text-underline-offset: 3px;
}

/* Progressive scroll reveal */
.reveal-ready {
  opacity: 0;
  transform: translateY(20px);
  transition:
    opacity 650ms cubic-bezier(0.22, 1, 0.36, 1),
    transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
}

.reveal-ready.reveal-in {
  opacity: 1;
  transform: translateY(0);
}

@media (width <= 860px) {
  .gallery {
    grid-template-columns: 1fr;
  }

  .gallery-card {
    min-height: 0;
  }

  .gallery-card--wide {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .store-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (width <= 560px) {
  .store-grid {
    grid-template-columns: 1fr;
  }

  .hero__actions {
    gap: 12px 16px;
  }

  .pill {
    min-height: 44px;
    padding: 0 22px;
    font-size: 15px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__scroll-cue {
    animation: none;
  }

  .reveal-ready {
    opacity: 1;
    transform: none;
    transition: none;
  }
}
</style>
