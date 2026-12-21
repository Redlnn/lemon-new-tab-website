<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'

import ThemeToggle from '@/components/ThemeToggle.vue'
import { useTranslation } from '@/composables/useI18n'
import { DEFAULT_LANG, SUPPORTED_LANGS } from '@/routes'

const { t } = useTranslation()
const route = useRoute()
const router = useRouter()

const props = withDefaults(
  defineProps<{
    showBg?: boolean
  }>(),
  {
    showBg: false,
  },
)

const currentLang = computed(() => (route.params.lang as string) || DEFAULT_LANG)
const pagePath = computed(() => {
  const langPattern = SUPPORTED_LANGS.join('|')
  return route.path.replace(new RegExp(`^/(${langPattern})`), '') || '/'
})
const isHomePage = computed(() => pagePath.value === '/')

function getLocalizedPath(lang: string) {
  if (pagePath.value === '/') return `/${lang}/`
  return `/${lang}${pagePath.value.replace(/\/$/, '')}`
}

async function switchLang() {
  const nextLang = currentLang.value === 'zh-CN' ? 'en' : 'zh-CN'
  await router.push(getLocalizedPath(nextLang))
}

async function navigateSection(sectionId: string) {
  if (!isHomePage.value) {
    await router.push({ path: `/${currentLang.value}/`, hash: `#${sectionId}` })
    return
  }
  const el = document.getElementById(sectionId)
  if (!el) return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
}
</script>

<template>
  <header class="site-nav" :class="{ 'site-nav--scrolled': props.showBg }">
    <div class="site-nav__inner">
      <RouterLink :to="`/${currentLang}/`" class="site-nav__brand" :aria-label="t('brand')">
        <img
          class="site-nav__logo"
          src="/icon.svg"
          alt=""
          width="22"
          height="22"
          draggable="false"
        />
        <span>{{ t('brand') }}</span>
      </RouterLink>

      <div class="site-nav__right">
        <nav class="site-nav__links" :aria-label="t('nav.primary')">
          <a href="#showcase" @click.prevent="navigateSection('showcase')">
            {{ t('nav.overview') }}
          </a>
          <a href="#features" @click.prevent="navigateSection('features')">
            {{ t('nav.features') }}
          </a>
          <a href="#privacy" @click.prevent="navigateSection('privacy')">
            {{ t('nav.privacy') }}
          </a>
          <a href="#install" @click.prevent="navigateSection('install')">
            {{ t('nav.install') }}
          </a>
        </nav>

        <div class="site-nav__actions">
          <button
            class="site-nav__lang"
            type="button"
            :aria-label="t('nav.switchLang')"
            @click="switchLang"
          >
            {{ currentLang === 'zh-CN' ? 'EN' : '中' }}
          </button>
          <ThemeToggle />
          <a class="site-nav__cta" href="#install" @click.prevent="navigateSection('install')">
            {{ t('nav.cta') }}
          </a>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-nav {
  position: fixed;
  inset: 0 0 auto;
  z-index: 30;
  height: 52px;
  color: var(--color-text);
  user-select: none;
  -webkit-user-select: none;
  background: var(--color-nav-bg);
  border-bottom: 1px solid transparent;
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  backdrop-filter: saturate(180%) blur(20px);
  transition:
    background-color 220ms ease,
    border-color 220ms ease;
}

.site-nav--scrolled {
  border-bottom-color: var(--color-hairline);
}

.site-nav__inner {
  display: flex;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
  width: min(calc(100% - var(--page-inline) * 2), var(--content-width));
  height: 100%;
  margin: 0 auto;
}

.site-nav__brand {
  display: inline-flex;
  gap: 9px;
  align-items: center;
  min-width: 0;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: inherit;
  text-decoration: none;
}

.site-nav__logo {
  display: block;
  flex-shrink: 0;
  width: 22px;
  height: 22px;
}

.site-nav__right {
  display: flex;
  gap: 24px;
  align-items: center;
}

.site-nav__links {
  display: flex;
  gap: 22px;
  align-items: center;
  font-size: 12px;
  color: var(--color-text-muted);
}

.site-nav__links a {
  color: inherit;
  text-decoration: none;
  transition: color 160ms ease;
}

.site-nav__links a:hover {
  color: var(--color-text);
}

.site-nav__actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.site-nav__lang {
  padding: 4px 6px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-text-muted);
  cursor: pointer;
  background: transparent;
  border: 0;
  transition: color 160ms ease;
}

.site-nav__lang:hover {
  color: var(--color-text);
}

.site-nav__cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 26px;
  padding: 0 13px;
  font-size: 12px;
  font-weight: 500;
  color: var(--color-pill-ink);
  text-decoration: none;
  background: var(--color-pill-bg);
  border-radius: 999px;
  transition:
    background-color 160ms ease,
    transform 160ms ease;
}

.site-nav__cta:hover {
  background: var(--color-pill-hover);
}

@media (width <= 680px) {
  .site-nav__links {
    display: none;
  }

  .site-nav__brand {
    gap: 7px;
    font-size: 16px;
  }

  .site-nav__logo {
    width: 20px;
    height: 20px;
  }
}
</style>
