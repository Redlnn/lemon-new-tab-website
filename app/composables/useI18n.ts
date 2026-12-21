import type { SupportedLang } from '@/routes'

type LocaleDict = Record<string, unknown>

const localeLoaders: Record<SupportedLang, () => Promise<{ default: LocaleDict }>> = {
  'zh-CN': () => import('../../locales/zh-CN/foo.json'),
  en: () => import('../../locales/en/foo.json'),
}

const localeCache = new Map<SupportedLang, LocaleDict>()
const currentLocale = ref<SupportedLang>('en')
const currentMessages = shallowRef<LocaleDict>({})

function normalizeLang(lang?: string): SupportedLang {
  return lang?.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en'
}

function syncDocumentLang(lang: SupportedLang) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang
  }
}

export const getLang = () => currentLocale.value

export async function initI18n(lang: string = 'en') {
  const resolved = normalizeLang(lang)
  let dict = localeCache.get(resolved)

  if (!dict) {
    const mod = await localeLoaders[resolved]()
    dict = mod.default
    localeCache.set(resolved, dict)
  }

  currentLocale.value = resolved
  currentMessages.value = dict
  syncDocumentLang(resolved)
}

function translate(key: string): string {
  const parts = key.split('.')
  let value: unknown = currentMessages.value

  for (const part of parts) {
    if (value && typeof value === 'object' && part in value) {
      value = (value as Record<string, unknown>)[part]
    } else {
      return key
    }
  }

  return typeof value === 'string' ? value : key
}

export function useTranslation() {
  return {
    t: translate,
  }
}
