<script setup lang="ts">
import { useDark } from '@vueuse/core'

import { useTranslation } from 'i18next-vue'
import { useRoute } from 'vue-router'

import {
  PREVIEW_WALLPAPERS,
  STATIC_DEFAULT_THEME,
  type PreviewMonetScheme,
  type PreviewWallpaperId,
} from '@/data/previewMonetPalettes'

type PreviewScene = 'home' | 'dock' | 'search' | 'settings'
type SearchEngineId = 'bing' | 'google' | 'baidu' | 'duckduckgo'
type PreviewColorMode = 'auto' | 'dark' | 'light'

const { t } = useTranslation()
const route = useRoute()
const isSiteDark = useDark()

const isZh = computed(() => (route.params.lang as string | undefined) !== 'en')

const activeScene = ref<PreviewScene>('home')
const activeWallpaperId = ref<PreviewWallpaperId>('golden-coast')
const previewColorMode = ref<PreviewColorMode>('auto')
const monetEnabled = ref(true)
const monetScheme = ref<PreviewMonetScheme>('tonal-spot')
const colorfulMode = ref(true)
const colorfulClock = ref(true)
const gradientClock = ref(false)
const quickLinkWhiteTitle = ref(true)
const showLaunchpad = ref(false)
const launchpadQuery = ref('')

const isPreviewDark = computed(() => {
  if (previewColorMode.value === 'dark') return true
  if (previewColorMode.value === 'light') return false
  return isSiteDark.value
})

const activeWallpaper = computed(
  () =>
    PREVIEW_WALLPAPERS.find((item) => item.id === activeWallpaperId.value) ??
    PREVIEW_WALLPAPERS[0]!,
)

const activeThemeVars = computed(() => {
  const mode = isPreviewDark.value ? 'dark' : 'light'
  if (!monetEnabled.value) {
    return STATIC_DEFAULT_THEME[mode]
  }
  return activeWallpaper.value.schemes[monetScheme.value][mode]
})

function toggleMonet(next?: boolean) {
  pauseAutoCycle()
  const target = typeof next === 'boolean' ? next : !monetEnabled.value
  monetEnabled.value = target
  if (target) {
    colorfulMode.value = true
  }
}

// Deterministic initial time for SSG hydration safety; ticks live after mount.
const clockHour = ref('11')
const clockMinute = ref('00')
const clockSecond = ref('06')
const clockPeriodZh = ref('上午')
const clockPeriodEn = ref('AM')
const clockDateZh = ref('12月18日 星期五')
const clockDateEn = ref('Friday, Dec 18')

function getPeriodZh(hours: number) {
  if (hours < 5) return '深夜'
  if (hours < 9) return '清晨'
  if (hours < 12) return '上午'
  if (hours < 14) return '中午'
  if (hours < 18) return '下午'
  return '晚上'
}

function syncClock() {
  const now = new Date()
  const hours = now.getHours()
  clockHour.value = String(hours).padStart(2, '0')
  clockMinute.value = String(now.getMinutes()).padStart(2, '0')
  clockSecond.value = String(now.getSeconds()).padStart(2, '0')
  clockPeriodZh.value = getPeriodZh(hours)
  clockPeriodEn.value = hours < 12 ? 'AM' : 'PM'

  const weekdaysZh = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const weekdaysEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const monthsEn = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ]
  clockDateZh.value = `${now.getMonth() + 1}月${now.getDate()}日 ${weekdaysZh[now.getDay()]}`
  clockDateEn.value = `${weekdaysEn[now.getDay()]}, ${monthsEn[now.getMonth()]} ${now.getDate()}`
}

// Progressive preset query typing so ANY typed character reveals realistic search suggestions.
const presetQuery = computed(() => (isZh.value ? '柠檬起始页' : 'Lemon New Tab'))
const searchInputRef = ref<HTMLInputElement | null>(null)
const searchFocused = ref(false)
const isSearchInputFocused = ref(false)
const isLaunchpadInputFocused = ref(false)
const typedLen = ref(0)
const isComposing = ref(false)
const activeEngine = ref<SearchEngineId>('bing')
const activeSuggestIdx = ref<number | null>(null)
const engines: SearchEngineId[] = ['bing', 'google', 'baidu', 'duckduckgo']

const engineNames: Record<SearchEngineId, { zh: string; en: string }> = {
  bing: { zh: '必应', en: 'Bing' },
  google: { zh: 'Google', en: 'Google' },
  baidu: { zh: '百度', en: 'Baidu' },
  duckduckgo: { zh: 'DuckDuckGo', en: 'DuckDuckGo' },
}

function cycleEngine(step: 1 | -1 = 1) {
  const idx = engines.indexOf(activeEngine.value)
  activeEngine.value = engines[(idx + step + engines.length) % engines.length]!
}

const isSearchVisualFocused = computed(
  () => activeScene.value === 'search' || (activeScene.value === 'home' && searchFocused.value),
)

const displayedQuery = computed(() => presetQuery.value.slice(0, typedLen.value))

const suggestions = computed(() => {
  const q = displayedQuery.value
  if (!q) {
    return isZh.value
      ? [
          { text: '柠檬起始页', tag: '搜索历史' },
          { text: 'GitHub', tag: '已保存网站' },
          { text: 'Material Design 3 动态取色', tag: '搜索历史' },
          { text: 'WebDAV 同步指南', tag: '搜索历史' },
        ]
      : [
          { text: 'Lemon New Tab', tag: 'History' },
          { text: 'GitHub', tag: 'Saved site' },
          { text: 'Material Design 3 Monet', tag: 'History' },
          { text: 'WebDAV sync guide', tag: 'History' },
        ]
  }

  if (isZh.value) {
    const bank: Record<number, { text: string; tag?: string }[]> = {
      1: [
        { text: '柠檬起始页' },
        { text: '柠檬水怎么泡最好喝' },
        { text: '柠檬茶做法' },
        { text: '柠檬酸怎么除水垢' },
        { text: '柠檬起始页 GitHub', tag: '书签' },
      ],
      2: [
        { text: '柠檬起始页' },
        { text: '柠檬起始页官网' },
        { text: '柠檬起司蛋糕' },
        { text: '柠檬和牛奶可以一起喝吗' },
        { text: '柠檬起始页 莫奈取色' },
      ],
      3: [
        { text: '柠檬起始页' },
        { text: '柠檬起始页官网' },
        { text: '柠檬起司蛋糕' },
        { text: '柠檬起源' },
        { text: '柠檬起名' },
        { text: '青柠檬起始页' },
      ],
      4: [
        { text: '柠檬起始页' },
        { text: '柠檬起始页官网' },
        { text: '柠檬起始页 GitHub 开源仓库', tag: '书签' },
        { text: '柠檬起始页 Chrome 扩展' },
        { text: '柠檬起始页 莫奈取色主题' },
      ],
      5: [
        { text: '柠檬起始页' },
        { text: '柠檬起始页官网' },
        { text: '柠檬起始页 GitHub 开源仓库', tag: '书签' },
        { text: '柠檬起始页 Chrome / Edge / Firefox' },
        { text: '柠檬起始页 WebDAV 同步' },
        { text: '柠檬起始页 莫奈取色' },
      ],
    }
    return bank[typedLen.value] ?? bank[5]!
  }

  return [
    { text: 'Lemon New Tab' },
    { text: 'Lemon New Tab official website' },
    { text: 'Lemon New Tab GitHub repository', tag: 'Bookmark' },
    { text: 'Lemon New Tab Monet dynamic theme' },
    { text: 'Lemon New Tab Chrome & Firefox' },
    { text: 'Lemon New Tab WebDAV sync' },
  ]
})

function syncInputDomValue() {
  const input = searchInputRef.value
  if (!input) return
  const expected = displayedQuery.value
  if (input.value !== expected) {
    input.value = expected
  }
}

function handleSearchKeydown(e: KeyboardEvent) {
  if (e.isComposing || isComposing.value) return

  if (e.key === 'Tab') {
    e.preventDefault()
    cycleEngine(e.shiftKey ? -1 : 1)
    return
  }

  if (e.key === 'Escape') {
    e.preventDefault()
    closeSearchFocus()
    return
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    const total = suggestions.value.length
    if (!total) return
    activeSuggestIdx.value =
      activeSuggestIdx.value === null ? 0 : (activeSuggestIdx.value + 1) % total
    return
  }

  if (e.key === 'ArrowUp') {
    e.preventDefault()
    const total = suggestions.value.length
    if (!total) return
    activeSuggestIdx.value =
      activeSuggestIdx.value === null ? total - 1 : (activeSuggestIdx.value - 1 + total) % total
    return
  }

  if (e.key === 'Backspace') {
    e.preventDefault()
    typedLen.value = Math.max(0, typedLen.value - 1)
    activeSuggestIdx.value = null
    syncInputDomValue()
    return
  }

  if (e.key === 'Delete') {
    e.preventDefault()
    typedLen.value = 0
    activeSuggestIdx.value = null
    syncInputDomValue()
    return
  }

  if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
    e.preventDefault()
    typedLen.value = Math.min(presetQuery.value.length, typedLen.value + 1)
    activeSuggestIdx.value = null
    syncInputDomValue()
  }
}

function handleSearchInput(e: Event) {
  if (isComposing.value) return
  const input = e.target as HTMLInputElement
  const current = displayedQuery.value
  const incoming = input.value
  if (incoming === current) return
  if (incoming.length < current.length) {
    typedLen.value = Math.max(0, typedLen.value - (current.length - incoming.length))
  } else {
    const added = Math.max(1, incoming.length - current.length)
    typedLen.value = Math.min(presetQuery.value.length, typedLen.value + added)
  }
  activeSuggestIdx.value = null
  input.value = displayedQuery.value
}

function handleCompositionStart() {
  isComposing.value = true
}

function handleCompositionEnd(e: CompositionEvent) {
  isComposing.value = false
  const inserted = e.data?.length ?? 1
  typedLen.value = Math.min(presetQuery.value.length, typedLen.value + Math.max(1, inserted))
  activeSuggestIdx.value = null
  nextTick(syncInputDomValue)
}

function onSearchInputFocus() {
  searchFocused.value = true
  isSearchInputFocused.value = true
  pauseAutoCycle()
}

function onSearchInputBlur() {
  isSearchInputFocused.value = false
}

function closeSearchFocus() {
  searchFocused.value = false
  isSearchInputFocused.value = false
  activeSuggestIdx.value = null
  searchInputRef.value?.blur()
  if (activeScene.value === 'search') {
    activeScene.value = 'home'
    typedLen.value = 0
  }
}

function handleBackdropClick() {
  pauseAutoCycle()
  if (activeScene.value === 'settings') {
    activeScene.value = 'home'
    return
  }
  if (activeScene.value === 'search' || searchFocused.value) {
    closeSearchFocus()
    return
  }
  if (showLaunchpad.value) {
    showLaunchpad.value = false
  }
}

function handleGlobalKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (showLaunchpad.value) {
    showLaunchpad.value = false
  } else if (activeScene.value === 'settings') {
    activeScene.value = 'home'
  } else if (activeScene.value === 'search' || searchFocused.value) {
    closeSearchFocus()
  }
}

// Authentic QuickLinks, Dock & Launchpad sample sites
type SiteItem = {
  id: string
  title: string
  icon: 'bili' | 'github' | 'chatgpt' | 'mdn' | 'vue' | 'translate' | 'firefox' | 'edge' | 'rss'
  color: string
  pinned: boolean
}

const quickLinks = computed<SiteItem[]>(() => [
  {
    id: 'bili',
    title: isZh.value ? '哔哩哔哩' : 'Bilibili',
    icon: 'bili',
    color: '#4eabe6',
    pinned: true,
  },
  { id: 'gh', title: 'GitHub', icon: 'github', color: '#24292f', pinned: true },
  { id: 'ai', title: 'ChatGPT', icon: 'chatgpt', color: '#10a37f', pinned: false },
  { id: 'mdn', title: 'MDN Docs', icon: 'mdn', color: '#1b1b1b', pinned: false },
  { id: 'vue', title: 'Vue.js', icon: 'vue', color: '#42b883', pinned: false },
  {
    id: 'trans',
    title: isZh.value ? '百度翻译' : 'Translate',
    icon: 'translate',
    color: '#2563eb',
    pinned: false,
  },
  { id: 'ff', title: 'Firefox', icon: 'firefox', color: '#ff7139', pinned: false },
  { id: 'ms', title: 'Edge', icon: 'edge', color: '#0078d4', pinned: false },
  {
    id: 'rss',
    title: isZh.value ? '阅读' : 'Reader',
    icon: 'rss',
    color: '#f97316',
    pinned: false,
  },
])

const filteredLaunchpadItems = computed(() => {
  const q = launchpadQuery.value.trim().toLowerCase()
  if (!q) return quickLinks.value
  return quickLinks.value.filter(
    (item) => item.title.toLowerCase().includes(q) || item.id.toLowerCase().includes(q),
  )
})

// ---- Faithful zero-reactivity Dock magnification (matches lemon-new-tab Dock.vue) ----
const dockRef = ref<HTMLElement | null>(null)
let scalableEls: HTMLElement[] = []
let naturalCenters: number[] = []
let isUsingTouch = false
let dockTransitionTimer: ReturnType<typeof setTimeout> | undefined
const DOCK_RANGE = 180
const DOCK_MIN_SCALE = 1
const DOCK_MAX_SCALE = 1.55

function onDockPointerEnter(e: PointerEvent) {
  isUsingTouch = e.pointerType !== 'mouse'
}

function applyDockTransition(duration: string) {
  dockRef.value?.style.setProperty('--td', duration)
}

function scheduleFinishDockTransition() {
  if (dockTransitionTimer) clearTimeout(dockTransitionTimer)
  dockTransitionTimer = setTimeout(() => applyDockTransition('0s'), 80)
}

function cacheDockNaturalCenters() {
  scalableEls = Array.from(
    dockRef.value?.querySelectorAll<HTMLElement>(
      ':scope > .nt-dock__item, :scope > .nt-dock__gap',
    ) ?? [],
  )
  naturalCenters = scalableEls.map((el) => {
    const { left, width } = el.getBoundingClientRect()
    return left + width / 2
  })
}

function dockScaleCurve(curveCentreX: number, itemCentreX: number): number {
  const beginX = curveCentreX - DOCK_RANGE / 2
  const endX = curveCentreX + DOCK_RANGE / 2
  if (itemCentreX < beginX || itemCentreX > endX) return DOCK_MIN_SCALE
  const angle = ((itemCentreX - beginX) / DOCK_RANGE) * Math.PI
  return Math.sin(angle) * (DOCK_MAX_SCALE - DOCK_MIN_SCALE) + DOCK_MIN_SCALE
}

function updateDockScales(clientX: number | null) {
  for (let i = 0; i < scalableEls.length; i++) {
    const el = scalableEls[i]!
    const center = naturalCenters[i]
    const scale =
      clientX === null || center === undefined ? DOCK_MIN_SCALE : dockScaleCurve(clientX, center)
    el.style.setProperty('--scale', String(scale))
  }
}

function onDockMouseEnter(e: MouseEvent) {
  if (isUsingTouch) return
  applyDockTransition('0.1s')
  scheduleFinishDockTransition()
  cacheDockNaturalCenters()
  updateDockScales(e.clientX)
}

function onDockMouseMove(e: MouseEvent) {
  if (isUsingTouch) return
  if (!scalableEls.length) {
    cacheDockNaturalCenters()
  }
  updateDockScales(e.clientX)
}

function onDockMouseLeave() {
  if (isUsingTouch) return
  applyDockTransition('0.1s')
  updateDockScales(null)
  scheduleFinishDockTransition()
}

// Authentic Settings menu (matches SettingsAsyncViews.ts)
const settingsMenuItems = computed(() =>
  isZh.value
    ? [
        { key: 'theme', label: '主题' },
        { key: 'layout', label: '布局' },
        { key: 'clock', label: '时钟' },
        { key: 'search', label: '搜索' },
        { key: 'background', label: '背景' },
        { key: 'quickLinks', label: '快速访问' },
        { key: 'dock', label: 'Dock' },
        { key: 'bookmark', label: '书签栏' },
        { key: 'yiyan', label: '一言' },
        { key: 'perf', label: '性能与效果' },
        { key: 'sync', label: 'WebDAV 同步' },
        { key: 'other', label: '其他' },
      ]
    : [
        { key: 'theme', label: 'Theme' },
        { key: 'layout', label: 'Layout' },
        { key: 'clock', label: 'Clock' },
        { key: 'search', label: 'Search' },
        { key: 'background', label: 'Background' },
        { key: 'quickLinks', label: 'Quick Links' },
        { key: 'dock', label: 'Dock' },
        { key: 'bookmark', label: 'Bookmarks' },
        { key: 'yiyan', label: 'Quote' },
        { key: 'perf', label: 'Performance' },
        { key: 'sync', label: 'WebDAV Sync' },
        { key: 'other', label: 'Other' },
      ],
)

const colorModeOptions = computed<{ value: PreviewColorMode; label: string }[]>(() =>
  isZh.value
    ? [
        { value: 'auto', label: '跟随系统' },
        { value: 'dark', label: '始终开启' },
        { value: 'light', label: '始终关闭' },
      ]
    : [
        { value: 'auto', label: 'Follow System' },
        { value: 'dark', label: 'Always On' },
        { value: 'light', label: 'Always Off' },
      ],
)

const schemeOptions = computed<{ value: PreviewMonetScheme; label: string }[]>(() =>
  isZh.value
    ? [
        { value: 'tonal-spot', label: '柔和（Tonal Spot）' },
        { value: 'neutral', label: '中性（Neutral）' },
        { value: 'vibrant', label: '鲜艳（Vibrant）' },
        { value: 'expressive', label: '表现（Expressive）' },
      ]
    : [
        { value: 'tonal-spot', label: 'Tonal Spot' },
        { value: 'neutral', label: 'Neutral' },
        { value: 'vibrant', label: 'Vibrant' },
        { value: 'expressive', label: 'Expressive' },
      ],
)

const sceneOrder: PreviewScene[] = ['home', 'dock', 'search', 'settings']

const sceneTabs = computed<{ id: PreviewScene; label: string }[]>(() => [
  { id: 'home', label: t('home.preview.scenes.home') },
  { id: 'dock', label: t('home.preview.scenes.dock') },
  { id: 'search', label: t('home.preview.scenes.search') },
  { id: 'settings', label: t('home.preview.scenes.settings') },
])

const wallpaperLabel = computed(() => t(`home.preview.wallpapers.${activeWallpaperId.value}`))

// Smooth sliding pill indicator for .ntp-segmented
const wrapperRef = ref<HTMLElement | null>(null)
const segmentedRef = ref<HTMLElement | null>(null)
const sceneTabEls = new Map<PreviewScene, HTMLButtonElement>()
const indicatorLeft = ref(0)
const indicatorWidth = ref(0)
const indicatorReady = ref(false)
const indicatorAnimated = ref(false)

function setSceneTabRef(id: PreviewScene, el: unknown) {
  if (el instanceof HTMLButtonElement) {
    sceneTabEls.set(id, el)
  } else {
    sceneTabEls.delete(id)
  }
}

const indicatorStyle = computed(() => ({
  transform: `translateX(${indicatorLeft.value}px)`,
  width: `${indicatorWidth.value}px`,
}))

function updateSegmentedIndicator() {
  const btn = sceneTabEls.get(activeScene.value)
  if (!btn) return
  indicatorLeft.value = btn.offsetLeft
  indicatorWidth.value = btn.offsetWidth
  if (!indicatorReady.value) {
    indicatorReady.value = true
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        indicatorAnimated.value = true
      })
    })
  }
}

// Periodic auto-cycling of scenes and wallpapers (pauses on hover, interaction, or hidden tab)
const AUTO_CYCLE_MS = 5200
const USER_PAUSE_MS = 12000
const isPointerOver = ref(false)
const isInView = ref(true)
let resumeAutoAt = 0
let prefersReducedMotion = false

function pauseAutoCycle(durationMs = USER_PAUSE_MS) {
  resumeAutoAt = Math.max(resumeAutoAt, Date.now() + durationMs)
}

function selectSceneByUser(scene: PreviewScene) {
  pauseAutoCycle()
  activeScene.value = scene
}

function selectWallpaperByUser(id: PreviewWallpaperId) {
  pauseAutoCycle()
  activeWallpaperId.value = id
}

function toggleLaunchpadByUser() {
  pauseAutoCycle()
  showLaunchpad.value = !showLaunchpad.value
}

function advanceAutoPreview() {
  if (
    prefersReducedMotion ||
    !isInView.value ||
    isPointerOver.value ||
    document.hidden ||
    showLaunchpad.value ||
    isSearchInputFocused.value ||
    isLaunchpadInputFocused.value ||
    Date.now() < resumeAutoAt
  ) {
    return
  }

  const nextSceneIdx = (sceneOrder.indexOf(activeScene.value) + 1) % sceneOrder.length
  activeScene.value = sceneOrder[nextSceneIdx]!

  const currentWpIdx = PREVIEW_WALLPAPERS.findIndex((item) => item.id === activeWallpaperId.value)
  // Shift by +2 on cycle wrap so every tick visibly changes both scene and wallpaper across all 16 pairs.
  const wpStep = nextSceneIdx === 0 ? 2 : 1
  const nextWpIdx = (Math.max(0, currentWpIdx) + wpStep) % PREVIEW_WALLPAPERS.length
  activeWallpaperId.value = PREVIEW_WALLPAPERS[nextWpIdx]!.id
}

watch(activeScene, (scene) => {
  showLaunchpad.value = false
  launchpadQuery.value = ''
  scalableEls = []
  naturalCenters = []

  if (scene === 'search') {
    searchFocused.value = true
    typedLen.value = isZh.value ? 3 : 5
    nextTick(syncInputDomValue)
  } else {
    searchFocused.value = false
    typedLen.value = 0
    nextTick(syncInputDomValue)
  }

  nextTick(updateSegmentedIndicator)
})

watch(isZh, () => {
  if (typedLen.value > presetQuery.value.length) {
    typedLen.value = presetQuery.value.length
  }
  nextTick(() => {
    syncInputDomValue()
    updateSegmentedIndicator()
  })
})

let clockTimer: ReturnType<typeof setInterval> | undefined
let autoCycleTimer: ReturnType<typeof setInterval> | undefined
let segmentedResizeObserver: ResizeObserver | undefined
let viewObserver: IntersectionObserver | undefined

onMounted(() => {
  syncClock()
  clockTimer = setInterval(syncClock, 1000)
  window.addEventListener('keydown', handleGlobalKeydown)

  prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  nextTick(updateSegmentedIndicator)
  if ('fonts' in document) {
    void document.fonts.ready.then(updateSegmentedIndicator)
  }
  if (typeof ResizeObserver !== 'undefined' && segmentedRef.value) {
    segmentedResizeObserver = new ResizeObserver(updateSegmentedIndicator)
    segmentedResizeObserver.observe(segmentedRef.value)
  }
  if (typeof IntersectionObserver !== 'undefined' && wrapperRef.value) {
    viewObserver = new IntersectionObserver(
      (entries) => {
        isInView.value = entries.some((entry) => entry.isIntersecting)
      },
      { threshold: 0.2 },
    )
    viewObserver.observe(wrapperRef.value)
  }

  autoCycleTimer = setInterval(advanceAutoPreview, AUTO_CYCLE_MS)
})

onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer)
  if (autoCycleTimer) clearInterval(autoCycleTimer)
  if (dockTransitionTimer) clearTimeout(dockTransitionTimer)
  segmentedResizeObserver?.disconnect()
  viewObserver?.disconnect()
  window.removeEventListener('keydown', handleGlobalKeydown)
})
</script>

<template>
  <div
    ref="wrapperRef"
    class="ntp-wrapper"
    @mouseenter="isPointerOver = true"
    @mouseleave="isPointerOver = false"
    @pointerdown="pauseAutoCycle()"
  >
    <!-- Frameless Studio Display -->
    <div class="ntp-display">
      <div
        class="ntp-screen"
        :class="{
          'ntp-screen--dark': isPreviewDark,
          'ntp-screen--light': !isPreviewDark,
          'ntp-screen--monet': monetEnabled,
          'ntp-screen--colorful': colorfulMode,
        }"
        :style="activeThemeVars"
      >
        <!-- Real Wallpaper Background Layer -->
        <div
          class="ntp-bg"
          :class="{
            'ntp-bg--focused': isSearchVisualFocused || activeScene === 'settings',
          }"
          aria-hidden="true"
        >
          <Transition name="ntp-bg-fade">
            <img
              :key="activeWallpaper.src"
              :src="activeWallpaper.src"
              :alt="wallpaperLabel"
              class="ntp-bg__img"
              decoding="async"
            />
          </Transition>
          <div class="ntp-bg__vignette" />
        </div>

        <!-- Main New Tab Canvas (clicking blank backdrop dismisses search / settings / launchpad) -->
        <div
          class="ntp-canvas"
          :class="{
            'ntp-canvas--dock': activeScene === 'dock',
            'ntp-canvas--settings': activeScene === 'settings',
          }"
          @click="handleBackdropClick"
        >
          <!-- SCENE: HOME / SEARCH -->
          <template v-if="activeScene === 'home' || activeScene === 'search'">
            <div
              class="nt-clock"
              :class="{ 'nt-clock--gradient': colorfulClock && gradientClock }"
              @click="handleBackdropClick"
            >
              <div class="nt-clock__row">
                <span class="nt-clock__time">
                  <span>{{ clockHour }}</span>
                  <span class="nt-clock__colon">:</span>
                  <span :class="{ 'nt-clock__colorful': colorfulClock }">{{ clockMinute }}</span>
                </span>
                <div class="nt-clock__side">
                  <span class="nt-clock__second">{{ clockSecond }}</span>
                  <span>{{ isZh ? clockPeriodZh : clockPeriodEn }}</span>
                </div>
              </div>
              <div class="nt-clock__date">
                {{ isZh ? clockDateZh : clockDateEn }}
              </div>
            </div>

            <!-- Search Box (faithful expand 300px -> 460px + progressive preset typing) -->
            <div class="nt-search" @click.stop>
              <form
                class="nt-search__form"
                :class="{ 'nt-search__form--focus': isSearchVisualFocused }"
                @submit.prevent
              >
                <button
                  type="button"
                  class="nt-search__engine"
                  :class="{ 'is-visible': isSearchVisualFocused }"
                  :title="`${isZh ? '切换搜索引擎：' : 'Switch engine: '}${engineNames[activeEngine][isZh ? 'zh' : 'en']}`"
                  @mousedown.prevent
                  @click="cycleEngine(1)"
                >
                  <!-- Bing -->
                  <svg v-if="activeEngine === 'bing'" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M5.2 2.2v15.4l4.1 2.3 9.5-5.5v-4.2l-6.6-2.4 2.1 5.1-3.4 2V4.7L5.2 2.2z"
                      fill="#008373"
                    />
                  </svg>
                  <!-- Google -->
                  <svg v-else-if="activeEngine === 'google'" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.9h5.5c-.2 1.2-1 2.3-2.1 3v2.5h3.4c2-1.8 3-4.5 3-7.4z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 22c2.8 0 5.1-.9 6.8-2.4l-3.4-2.5c-.9.6-2.1 1-3.4 1-2.6 0-4.9-1.8-5.7-4.2H2.8v2.6A10 10 0 0 0 12 22z"
                      fill="#34A853"
                    />
                    <path
                      d="M6.3 13.9A6 6 0 0 1 6 12c0-.7.1-1.3.3-1.9V7.5H2.8A10 10 0 0 0 2 12c0 1.6.4 3.1 1.1 4.5l3.2-2.6z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.9c1.5 0 2.9.5 3.9 1.5l2.9-2.9A9.8 9.8 0 0 0 12 2 10 10 0 0 0 2.8 7.5l3.5 2.6C7.1 7.7 9.4 5.9 12 5.9z"
                      fill="#EA4335"
                    />
                  </svg>
                  <!-- Baidu -->
                  <svg v-else-if="activeEngine === 'baidu'" viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="9" cy="5.5" r="2.1" fill="#2932E1" />
                    <circle cx="14.6" cy="5.8" r="2" fill="#2932E1" />
                    <circle cx="5.2" cy="10" r="1.9" fill="#2932E1" />
                    <circle cx="18.6" cy="10.2" r="1.9" fill="#2932E1" />
                    <path
                      d="M12 10.6c-3.4 0-6.2 2.4-6.2 5.3 0 2.3 1.8 3.9 4.2 3.9 1.2 0 1.9-.3 2.5-.3s1.4.3 2.5.3c2.4 0 4.2-1.6 4.2-3.9 0-2.9-2.8-5.3-7.2-5.3z"
                      fill="#2932E1"
                    />
                  </svg>
                  <!-- DuckDuckGo -->
                  <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fill="#DE5833" />
                    <circle cx="12" cy="12" r="5" fill="#fff" />
                  </svg>
                </button>

                <input
                  ref="searchInputRef"
                  :value="displayedQuery"
                  type="text"
                  class="nt-search__input"
                  :placeholder="isSearchVisualFocused ? '' : t('home.preview.searchPlaceholder')"
                  :aria-label="t('home.preview.searchPlaceholder')"
                  autocomplete="off"
                  @focus="onSearchInputFocus"
                  @blur="onSearchInputBlur"
                  @keydown="handleSearchKeydown"
                  @input="handleSearchInput"
                  @compositionstart="handleCompositionStart"
                  @compositionend="handleCompositionEnd"
                />

                <button
                  type="submit"
                  class="nt-search__submit"
                  :class="{ 'is-visible': isSearchVisualFocused }"
                  :aria-label="t('home.preview.searchPlaceholder')"
                  @mousedown.prevent
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m19.5 19.5-3.8-3.8" />
                  </svg>
                </button>
              </form>

              <!-- Real Search Suggestion Dropdown -->
              <div
                v-show="isSearchVisualFocused"
                class="nt-suggestions"
                role="listbox"
                :aria-label="t('home.preview.scenes.search')"
              >
                <div
                  v-for="(item, idx) in suggestions"
                  :key="item.text"
                  class="nt-suggestions__item"
                  :class="{ 'nt-suggestions__item--active': activeSuggestIdx === idx }"
                  @mouseenter="activeSuggestIdx = idx"
                  @mouseleave="activeSuggestIdx = null"
                  @mousedown.prevent="typedLen = presetQuery.length"
                >
                  <span class="nt-suggestions__text">{{ item.text }}</span>
                  <span v-if="item.tag" class="nt-suggestions__tag">{{ item.tag }}</span>
                </div>
              </div>
            </div>

            <!-- Quick Links 2x5 Grid -->
            <div
              class="nt-quick-links"
              :class="{
                'nt-quick-links--hidden': isSearchVisualFocused,
                'nt-quick-links--dark-title': !isPreviewDark && !quickLinkWhiteTitle,
              }"
            >
              <div v-for="item in quickLinks" :key="item.id" class="nt-ql-item">
                <div class="nt-ql-icon-wrap">
                  <div class="nt-ql-icon">
                    <!-- Bilibili original SVG from lemon-new-tab -->
                    <svg
                      v-if="item.icon === 'bili'"
                      class="nt-site-svg"
                      viewBox="0 0 18 18"
                      aria-hidden="true"
                    >
                      <path
                        fill-rule="evenodd"
                        clip-rule="evenodd"
                        d="M3.73252 2.67094C3.33229 2.28484 3.33229 1.64373 3.73252 1.25764C4.11291 0.890684 4.71552 0.890684 5.09591 1.25764L7.21723 3.30403C7.27749 3.36218 7.32869 3.4261 7.37081 3.49407H10.5789C10.6211 3.4261 10.6723 3.36218 10.7325 3.30403L12.8538 1.25764C13.2342 0.890684 13.8368 0.890684 14.2172 1.25764C14.6175 1.64373 14.6175 2.28484 14.2172 2.67094L13.364 3.49407H14C16.2091 3.49407 18 5.28493 18 7.49407V12.9996C18 15.2087 16.2091 16.9996 14 16.9996H4C1.79086 16.9996 0 15.2087 0 12.9996V7.49406C0 5.28492 1.79086 3.49407 4 3.49407H4.58579L3.73252 2.67094ZM4 5.42343C2.89543 5.42343 2 6.31886 2 7.42343V13.0702C2 14.1748 2.89543 15.0702 4 15.0702H14C15.1046 15.0702 16 14.1748 16 13.0702V7.42343C16 6.31886 15.1046 5.42343 14 5.42343H4ZM5 9.31747C5 8.76519 5.44772 8.31747 6 8.31747C6.55228 8.31747 7 8.76519 7 9.31747V10.2115C7 10.7638 6.55228 11.2115 6 11.2115C5.44772 11.2115 5 10.7638 5 10.2115V9.31747ZM12 8.31747C11.4477 8.31747 11 8.76519 11 9.31747V10.2115C11 10.7638 11.4477 11.2115 12 11.2115C12.5523 11.2115 13 10.7638 13 10.2115V9.31747C13 8.76519 12.5523 8.31747 12 8.31747Z"
                        fill="#4eabe6"
                      />
                    </svg>
                    <!-- GitHub -->
                    <svg
                      v-else-if="item.icon === 'github'"
                      class="nt-site-svg"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.26C22 6.58 17.52 2 12 2z"
                      />
                    </svg>
                    <!-- Vue -->
                    <svg
                      v-else-if="item.icon === 'vue'"
                      class="nt-site-svg"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path fill="#41b883" d="M2 3h4.2L12 13.1 17.8 3H22L12 20.5 2 3z" />
                      <path fill="#35495e" d="M6.2 3h3.6L12 6.8 14.2 3h3.6L12 13.1 6.2 3z" />
                    </svg>
                    <!-- Other clean color badges -->
                    <span v-else class="nt-ql-badge" :style="{ backgroundColor: item.color }">
                      {{
                        item.icon === 'translate' ? (isZh ? '译' : 'Tr') : item.title.slice(0, 2)
                      }}
                    </span>
                  </div>
                  <span v-if="item.pinned" class="nt-ql-pin" aria-hidden="true">
                    <svg viewBox="0 0 16 16">
                      <path
                        d="M9.8 2.4 13.6 6.2l-1.1 1.1-1-.2-2.2 2.2.3 1.7-1.1 1.1-2.1-2.1-2.9 2.9-.8-.8 2.9-2.9-2.1-2.1 1.1-1.1 1.7.3 2.2-2.2-.2-1z"
                      />
                    </svg>
                  </span>
                </div>
                <span class="nt-ql-title">{{ item.title }}</span>
              </div>

              <div class="nt-ql-item nt-ql-item--add">
                <div class="nt-ql-icon-wrap">
                  <div class="nt-ql-icon">
                    <svg class="nt-ql-plus" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </div>
                </div>
                <span class="nt-ql-title">{{ isZh ? '添加快速访问' : 'Add shortcut' }}</span>
              </div>
            </div>
          </template>

          <!-- SCENE: DOCK & BIG CLOCK (+ real macOS-style Launchpad overlay) -->
          <template v-else-if="activeScene === 'dock'">
            <div
              class="nt-clock nt-clock--giant"
              :class="{
                'nt-clock--gradient': colorfulClock && gradientClock,
                'nt-clock--dimmed': showLaunchpad,
              }"
            >
              <div class="nt-clock__row">
                <span class="nt-clock__time">
                  <span>{{ clockHour }}</span>
                  <span class="nt-clock__colon">:</span>
                  <span :class="{ 'nt-clock__colorful': colorfulClock }">{{ clockMinute }}</span>
                </span>
              </div>
              <div class="nt-clock__date nt-clock__date--giant">
                {{ isZh ? clockDateZh : clockDateEn }}
              </div>
            </div>

            <!-- Real macOS-style Launchpad Overlay (matches Launchpad.vue) -->
            <Transition name="nt-launchpad">
              <div v-if="showLaunchpad" class="nt-launchpad" @click.self="showLaunchpad = false">
                <div class="nt-launchpad__search" @click.stop>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="11" cy="11" r="6.5" />
                    <path d="m19.5 19.5-3.8-3.8" />
                  </svg>
                  <input
                    v-model="launchpadQuery"
                    type="text"
                    :placeholder="isZh ? '搜索快速访问...' : 'Search quick links...'"
                    :aria-label="isZh ? '搜索启动台' : 'Search Launchpad'"
                    @focus="
                      isLaunchpadInputFocused = true;
                      pauseAutoCycle()
                    "
                    @blur="isLaunchpadInputFocused = false"
                  />
                </div>

                <div class="nt-launchpad__grid" @click.self="showLaunchpad = false">
                  <div v-for="item in filteredLaunchpadItems" :key="item.id" class="nt-lp-item">
                    <div class="nt-lp-item__icon">
                      <svg
                        v-if="item.icon === 'bili'"
                        class="nt-lp-svg"
                        viewBox="0 0 18 18"
                        aria-hidden="true"
                      >
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M3.73252 2.67094C3.33229 2.28484 3.33229 1.64373 3.73252 1.25764C4.11291 0.890684 4.71552 0.890684 5.09591 1.25764L7.21723 3.30403C7.27749 3.36218 7.32869 3.4261 7.37081 3.49407H10.5789C10.6211 3.4261 10.6723 3.36218 10.7325 3.30403L12.8538 1.25764C13.2342 0.890684 13.8368 0.890684 14.2172 1.25764C14.6175 1.64373 14.6175 2.28484 14.2172 2.67094L13.364 3.49407H14C16.2091 3.49407 18 5.28493 18 7.49407V12.9996C18 15.2087 16.2091 16.9996 14 16.9996H4C1.79086 16.9996 0 15.2087 0 12.9996V7.49406C0 5.28492 1.79086 3.49407 4 3.49407H4.58579L3.73252 2.67094ZM4 5.42343C2.89543 5.42343 2 6.31886 2 7.42343V13.0702C2 14.1748 2.89543 15.0702 4 15.0702H14C15.1046 15.0702 16 14.1748 16 13.0702V7.42343C16 6.31886 15.1046 5.42343 14 5.42343H4ZM5 9.31747C5 8.76519 5.44772 8.31747 6 8.31747C6.55228 8.31747 7 8.76519 7 9.31747V10.2115C7 10.7638 6.55228 11.2115 6 11.2115C5.44772 11.2115 5 10.7638 5 10.2115V9.31747ZM12 8.31747C11.4477 8.31747 11 8.76519 11 9.31747V10.2115C11 10.7638 11.4477 11.2115 12 11.2115C12.5523 11.2115 13 10.7638 13 10.2115V9.31747C13 8.76519 12.5523 8.31747 12 8.31747Z"
                          fill="#4eabe6"
                        />
                      </svg>
                      <svg
                        v-else-if="item.icon === 'github'"
                        class="nt-lp-svg nt-lp-svg--white"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          fill="currentColor"
                          d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.26C22 6.58 17.52 2 12 2z"
                        />
                      </svg>
                      <svg
                        v-else-if="item.icon === 'vue'"
                        class="nt-lp-svg"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path fill="#41b883" d="M2 3h4.2L12 13.1 17.8 3H22L12 20.5 2 3z" />
                        <path fill="#35495e" d="M6.2 3h3.6L12 6.8 14.2 3h3.6L12 13.1 6.2 3z" />
                      </svg>
                      <span v-else class="nt-lp-badge" :style="{ backgroundColor: item.color }">
                        {{
                          item.icon === 'translate' ? (isZh ? '译' : 'Tr') : item.title.slice(0, 2)
                        }}
                      </span>
                    </div>
                    <span class="nt-lp-item__label">{{ item.title }}</span>
                  </div>

                  <div v-if="!launchpadQuery.trim()" class="nt-lp-item">
                    <div class="nt-lp-item__icon nt-lp-item__icon--add">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </div>
                    <span class="nt-lp-item__label">{{ isZh ? '添加' : 'Add' }}</span>
                  </div>
                </div>
              </div>
            </Transition>

            <!-- Authentic Bottom Dock with zero-lag DOM scaleCurve (exact Dock.vue logic) -->
            <div
              ref="dockRef"
              class="nt-dock"
              @pointerenter="onDockPointerEnter"
              @mouseenter="onDockMouseEnter"
              @mousemove="onDockMouseMove"
              @mouseleave="onDockMouseLeave"
              @click.stop
            >
              <button
                type="button"
                class="nt-dock__item nt-dock__item--launchpad"
                :class="{ 'is-open': showLaunchpad }"
                :title="isZh ? '启动台' : 'Launchpad'"
                :aria-expanded="showLaunchpad"
                @click="toggleLaunchpadByUser"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="4" y="4" width="6.5" height="6.5" rx="1.6" />
                  <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" />
                  <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" />
                  <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" />
                </svg>
              </button>
              <div class="nt-dock__gap" />
              <div class="nt-dock__sep" />
              <div class="nt-dock__gap" />
              <template v-for="(item, idx) in quickLinks.slice(0, 8)" :key="item.id">
                <div class="nt-dock__item" :title="item.title">
                  <svg
                    v-if="item.icon === 'bili'"
                    class="nt-dock__svg"
                    viewBox="0 0 18 18"
                    aria-hidden="true"
                  >
                    <path
                      fill-rule="evenodd"
                      clip-rule="evenodd"
                      d="M3.73252 2.67094C3.33229 2.28484 3.33229 1.64373 3.73252 1.25764C4.11291 0.890684 4.71552 0.890684 5.09591 1.25764L7.21723 3.30403C7.27749 3.36218 7.32869 3.4261 7.37081 3.49407H10.5789C10.6211 3.4261 10.6723 3.36218 10.7325 3.30403L12.8538 1.25764C13.2342 0.890684 13.8368 0.890684 14.2172 1.25764C14.6175 1.64373 14.6175 2.28484 14.2172 2.67094L13.364 3.49407H14C16.2091 3.49407 18 5.28493 18 7.49407V12.9996C18 15.2087 16.2091 16.9996 14 16.9996H4C1.79086 16.9996 0 15.2087 0 12.9996V7.49406C0 5.28492 1.79086 3.49407 4 3.49407H4.58579L3.73252 2.67094ZM4 5.42343C2.89543 5.42343 2 6.31886 2 7.42343V13.0702C2 14.1748 2.89543 15.0702 4 15.0702H14C15.1046 15.0702 16 14.1748 16 13.0702V7.42343C16 6.31886 15.1046 5.42343 14 5.42343H4ZM5 9.31747C5 8.76519 5.44772 8.31747 6 8.31747C6.55228 8.31747 7 8.76519 7 9.31747V10.2115C7 10.7638 6.55228 11.2115 6 11.2115C5.44772 11.2115 5 10.7638 5 10.2115V9.31747ZM12 8.31747C11.4477 8.31747 11 8.76519 11 9.31747V10.2115C11 10.7638 11.4477 11.2115 12 11.2115C12.5523 11.2115 13 10.7638 13 10.2115V9.31747C13 8.76519 12.5523 8.31747 12 8.31747Z"
                      fill="#4eabe6"
                    />
                  </svg>
                  <svg
                    v-else-if="item.icon === 'github'"
                    class="nt-dock__svg"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.31.1-2.72 0 0 .84-.28 2.75 1.05A9.36 9.36 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.46.1 2.72.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.26C22 6.58 17.52 2 12 2z"
                    />
                  </svg>
                  <svg
                    v-else-if="item.icon === 'vue'"
                    class="nt-dock__svg"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path fill="#41b883" d="M2 3h4.2L12 13.1 17.8 3H22L12 20.5 2 3z" />
                    <path fill="#35495e" d="M6.2 3h3.6L12 6.8 14.2 3h3.6L12 13.1 6.2 3z" />
                  </svg>
                  <span v-else class="nt-dock__badge" :style="{ backgroundColor: item.color }">
                    {{ item.icon === 'translate' ? (isZh ? '译' : 'Tr') : item.title.slice(0, 2) }}
                  </span>
                </div>
                <div v-if="idx !== 7" class="nt-dock__gap" />
              </template>
            </div>
          </template>

          <!-- SCENE: AUTHENTIC SETTINGS DIALOG (matches SettingsPage + ThemeSettings + settings.scss) -->
          <template v-else-if="activeScene === 'settings'">
            <div class="nt-settings-dialog" @click.stop>
              <aside class="nt-settings-aside">
                <div class="nt-settings-logo">
                  <img src="/icon.svg" alt="" width="30" height="30" />
                </div>
                <div class="nt-settings-menu">
                  <div
                    v-for="item in settingsMenuItems"
                    :key="item.key"
                    class="nt-settings-menu__item"
                    :class="{ 'is-active': item.key === 'theme' }"
                  >
                    <svg class="nt-settings-menu__icon" viewBox="0 0 24 24" aria-hidden="true">
                      <template v-if="item.key === 'theme'">
                        <circle cx="12" cy="12" r="8.5" />
                        <circle cx="9" cy="10" r="1.2" fill="currentColor" stroke="none" />
                        <circle cx="13" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
                        <circle cx="15.5" cy="11.5" r="1.2" fill="currentColor" stroke="none" />
                      </template>
                      <template v-else-if="item.key === 'layout'">
                        <rect x="4" y="4" width="7" height="7" rx="1.5" />
                        <rect x="13" y="4" width="7" height="4" rx="1.2" />
                        <rect x="13" y="10" width="7" height="10" rx="1.5" />
                        <rect x="4" y="13" width="7" height="7" rx="1.5" />
                      </template>
                      <template v-else-if="item.key === 'clock'">
                        <circle cx="12" cy="12" r="8.5" />
                        <path d="M12 7.5v4.8l3.2 2" />
                      </template>
                      <template v-else-if="item.key === 'search'">
                        <circle cx="11" cy="11" r="6.5" />
                        <path d="m19.5 19.5-3.8-3.8" />
                      </template>
                      <template v-else-if="item.key === 'background'">
                        <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                        <path d="m4.5 16 4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5" />
                      </template>
                      <template v-else-if="item.key === 'quickLinks'">
                        <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
                        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
                        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
                        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
                      </template>
                      <template v-else-if="item.key === 'dock'">
                        <rect x="3.5" y="13.5" width="17" height="5.5" rx="2.5" />
                        <circle cx="8" cy="16.2" r="1" fill="currentColor" stroke="none" />
                        <circle cx="12" cy="16.2" r="1" fill="currentColor" stroke="none" />
                        <circle cx="16" cy="16.2" r="1" fill="currentColor" stroke="none" />
                      </template>
                      <template v-else-if="item.key === 'bookmark'">
                        <path d="M6.5 4.5h11v15l-5.5-3.6-5.5 3.6v-15z" />
                      </template>
                      <template v-else-if="item.key === 'yiyan'">
                        <path d="M9.5 9H6.5v3.5h2.5v3H6M17.5 9h-3v3.5H17v3h-3" />
                      </template>
                      <template v-else-if="item.key === 'perf'">
                        <path d="M13 3 5.5 13.5h5.5L10 21l8.5-10.5H13L13 3z" />
                      </template>
                      <template v-else-if="item.key === 'sync'">
                        <path
                          d="M7 17.5h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 8.2 4 4 0 0 0 7 17.5z"
                        />
                      </template>
                      <template v-else>
                        <path d="M5 8h14M5 12h14M5 16h14" />
                        <circle cx="9" cy="8" r="1.5" fill="currentColor" stroke="none" />
                        <circle cx="15" cy="12" r="1.5" fill="currentColor" stroke="none" />
                        <circle cx="11" cy="16" r="1.5" fill="currentColor" stroke="none" />
                      </template>
                    </svg>
                    <span>{{ item.label }}</span>
                  </div>
                </div>
              </aside>

              <header class="nt-settings-header">
                <button
                  type="button"
                  class="nt-settings-back"
                  disabled
                  :aria-label="t('home.preview.scenes.home')"
                >
                  ‹
                </button>
                <div class="nt-settings-title">{{ isZh ? '主题' : 'Theme' }}</div>
                <button
                  type="button"
                  class="nt-settings-close"
                  :aria-label="t('home.preview.scenes.home')"
                  @click="selectSceneByUser('home')"
                >
                  ×
                </button>
              </header>

              <div class="nt-settings-main">
                <div class="nt-settings-page-grid">
                  <!-- Section 1: Dark Mode 3-option selector (matches ThemeSettings.vue:151-175) -->
                  <section class="nt-settings-section">
                    <div class="nt-settings-section__head">
                      <strong>{{ isZh ? '深色模式' : 'Dark Mode' }}</strong>
                    </div>
                    <div class="nt-mode-selector">
                      <button
                        v-for="opt in colorModeOptions"
                        :key="opt.value"
                        type="button"
                        class="nt-settings-option"
                        :aria-pressed="previewColorMode === opt.value"
                        @click="previewColorMode = opt.value"
                      >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <template v-if="opt.value === 'auto'">
                            <rect x="3.5" y="4.5" width="17" height="11.5" rx="2" />
                            <path d="M9 19.5h6M12 16v3.5" />
                          </template>
                          <template v-else-if="opt.value === 'dark'">
                            <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5 8 8 0 1 0 19.5 14.5Z" />
                          </template>
                          <template v-else>
                            <circle cx="12" cy="12" r="4" />
                            <path
                              d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
                            />
                          </template>
                        </svg>
                        <span>{{ opt.label }}</span>
                      </button>
                    </div>
                  </section>

                  <!-- Section 2: Appearance (Monet, Scheme, Primary Color, Global Colorful) -->
                  <section class="nt-settings-section">
                    <div class="nt-settings-section__head">
                      <strong>{{ isZh ? '外观' : 'Appearance' }}</strong>
                    </div>

                    <div class="nt-settings-item nt-settings-item--wrap">
                      <span class="nt-settings-label">
                        {{ isZh ? '动态主题色（莫奈取色）' : 'Dynamic Theme Colors (Monet)' }}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        :aria-checked="monetEnabled"
                        class="nt-switch"
                        :class="{ 'is-on': monetEnabled }"
                        @click="toggleMonet()"
                      >
                        <span class="nt-switch__thumb" />
                      </button>
                      <p class="nt-settings-note">
                        {{
                          isZh
                            ? '源自 Material Design 3，从壁纸中提取主题色。搭配「全局色彩」可获得最佳视觉效果。'
                            : 'Inspired by Material Design 3, extracts theme colors from your wallpaper. Pairs best with Global Color Mode.'
                        }}
                      </p>
                    </div>

                    <div v-if="monetEnabled" class="nt-settings-item">
                      <span class="nt-settings-label">{{
                        isZh ? '配色方案' : 'Color scheme'
                      }}</span>
                      <select
                        v-model="monetScheme"
                        class="nt-settings-select"
                        :aria-label="isZh ? '配色方案' : 'Color scheme'"
                      >
                        <option v-for="opt in schemeOptions" :key="opt.value" :value="opt.value">
                          {{ opt.label }}
                        </option>
                      </select>
                    </div>

                    <div class="nt-settings-item" :class="{ 'is-disabled': monetEnabled }">
                      <span class="nt-settings-label">{{ isZh ? '主题色' : 'Primary color' }}</span>
                      <div class="nt-primary-picker">
                        <span class="nt-primary-picker__box">
                          {{ isZh ? '山吹' : 'Yamabuki' }}
                        </span>
                        <span
                          class="nt-primary-picker__swatch"
                          :style="{ backgroundColor: activeThemeVars['--el-color-primary'] }"
                        />
                      </div>
                    </div>

                    <div class="nt-settings-item">
                      <span class="nt-settings-label">{{
                        isZh ? '全局色彩' : 'Global color mode'
                      }}</span>
                      <button
                        type="button"
                        role="switch"
                        :aria-checked="colorfulMode"
                        class="nt-switch"
                        :class="{ 'is-on': colorfulMode }"
                        @click="colorfulMode = !colorfulMode"
                      >
                        <span class="nt-switch__thumb" />
                      </button>
                    </div>
                  </section>

                  <!-- Section 3: Display 2-column control grid (matches ThemeSettings.vue:262-284) -->
                  <section class="nt-settings-section">
                    <div class="nt-settings-section__head">
                      <strong>{{ isZh ? '显示' : 'Display' }}</strong>
                    </div>
                    <div class="nt-settings-control-grid">
                      <div class="nt-settings-item">
                        <span class="nt-settings-label">{{
                          isZh ? '多彩时钟' : 'Colorful clock'
                        }}</span>
                        <button
                          type="button"
                          role="switch"
                          :aria-checked="colorfulClock"
                          class="nt-switch"
                          :class="{ 'is-on': colorfulClock }"
                          @click="colorfulClock = !colorfulClock"
                        >
                          <span class="nt-switch__thumb" />
                        </button>
                      </div>

                      <div v-if="colorfulClock" class="nt-settings-item">
                        <span class="nt-settings-label">{{
                          isZh ? '渐变时钟' : 'Gradient clock'
                        }}</span>
                        <button
                          type="button"
                          role="switch"
                          :aria-checked="gradientClock"
                          class="nt-switch"
                          :class="{ 'is-on': gradientClock }"
                          @click="gradientClock = !gradientClock"
                        >
                          <span class="nt-switch__thumb" />
                        </button>
                      </div>

                      <div class="nt-settings-item nt-settings-item--span">
                        <span class="nt-settings-label">
                          <span class="nt-el-tag" :class="{ 'nt-el-tag--primary': colorfulMode }">
                            {{ isZh ? '快速访问' : 'Quick Links' }}
                          </span>
                          {{ isZh ? '浅色模式下使用白色文字' : 'White titles in light mode' }}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          :aria-checked="quickLinkWhiteTitle"
                          class="nt-switch"
                          :class="{ 'is-on': quickLinkWhiteTitle }"
                          @click="quickLinkWhiteTitle = !quickLinkWhiteTitle"
                        >
                          <span class="nt-switch__thumb" />
                        </button>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </template>

          <!-- YiYan Quote -->
          <div
            v-if="activeScene !== 'settings' && !showLaunchpad"
            class="nt-yiyan"
            :class="{ 'nt-yiyan--dock': activeScene === 'dock' }"
          >
            <div class="nt-yiyan__text">
              {{
                isZh
                  ? '「 舞低杨柳楼心月，歌尽桃花扇底风。 」'
                  : '“ Simplicity is the ultimate sophistication. ”'
              }}
            </div>
            <div class="nt-yiyan__origin">
              {{ isZh ? '—— 晏几道《鹧鸪天》' : '— Daily Quote' }}
            </div>
          </div>

          <!-- Corner Action Pill (Bookmark icon has no click action; Settings icon toggles Settings) -->
          <div
            class="nt-action-pill"
            :class="{ 'nt-action-pill--top': activeScene === 'dock' }"
            @click.stop
          >
            <button
              type="button"
              class="nt-action-btn nt-action-btn--settings"
              :title="isZh ? '打开设置预览' : 'Open settings preview'"
              @click="selectSceneByUser(activeScene === 'settings' ? 'home' : 'settings')"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path
                  d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 .9-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5.9H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"
                />
              </svg>
            </button>
            <span class="nt-action-btn nt-action-btn--static" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M6 4h12v16l-6-4-6 4V4z" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Apple-style Understated Controls Below Display -->
    <div class="ntp-controls">
      <!-- Scene Segmented Control -->
      <div
        ref="segmentedRef"
        class="ntp-segmented"
        role="tablist"
        :aria-label="t('home.preview.sceneControlLabel')"
      >
        <span
          class="ntp-segmented__indicator"
          :class="{
            'is-ready': indicatorReady,
            'is-animated': indicatorAnimated,
          }"
          :style="indicatorStyle"
          aria-hidden="true"
        />
        <button
          v-for="tab in sceneTabs"
          :key="tab.id"
          :ref="(el) => setSceneTabRef(tab.id, el)"
          type="button"
          role="tab"
          :aria-selected="activeScene === tab.id"
          class="ntp-segmented__btn"
          :class="{
            'is-active': activeScene === tab.id,
            'is-fallback-active': !indicatorReady && activeScene === tab.id,
          }"
          @click="selectSceneByUser(tab.id)"
        >
          {{ tab.label }}
        </button>
      </div>

      <!-- Wallpaper Dots + Monet Toggle -->
      <div class="ntp-appearance">
        <div
          class="ntp-dots"
          role="radiogroup"
          :aria-label="t('home.preview.wallpaperControlLabel')"
        >
          <button
            v-for="wp in PREVIEW_WALLPAPERS"
            :key="wp.id"
            type="button"
            role="radio"
            :aria-checked="activeWallpaperId === wp.id"
            :aria-label="t(`home.preview.wallpapers.${wp.id}`)"
            class="ntp-dot"
            :style="{ background: wp.dotGradient }"
            @click="selectWallpaperByUser(wp.id)"
          />
          <span class="ntp-dot-caption">{{ wallpaperLabel }}</span>
        </div>

        <span class="ntp-divider" aria-hidden="true" />

        <button
          type="button"
          role="switch"
          :aria-checked="monetEnabled"
          class="ntp-monet-toggle"
          @click="toggleMonet()"
        >
          <span
            class="ntp-monet-swatch"
            :style="{ backgroundColor: activeThemeVars['--el-color-primary'] }"
          />
          <span>{{ t('home.preview.monetToggle') }}</span>
          <span class="ntp-monet-state">
            {{ monetEnabled ? t('home.preview.on') : t('home.preview.off') }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ntp-wrapper {
  width: 100%;
  user-select: none;
  -webkit-user-select: none;
}

/* Studio Display Frame */
.ntp-display {
  padding: 10px;
  background: #141416;
  border-radius: 26px;
  box-shadow: var(--shadow-display);
}

.ntp-screen {
  --le-overlay-base: var(--el-bg-color-overlay);
  --le-bg-color-overlay-search: color-mix(in oklch, var(--le-overlay-base), transparent 50%);
  --le-bg-color-overlay-search-hover: color-mix(in oklch, var(--le-overlay-base), transparent 35%);
  --le-bg-color-overlay-search-focus: color-mix(in oklch, var(--le-overlay-base), transparent 20%);
  --le-bg-color-overlay-search-subtle: color-mix(in oklch, var(--le-overlay-base), transparent 60%);
  --le-bg-color-overlay-quick-links: color-mix(in oklch, var(--le-overlay-base), transparent 60%);
  --le-bg-color-overlay-quick-links-hover: color-mix(
    in oklch,
    var(--le-overlay-base),
    transparent 30%
  );
  --le-bg-color-overlay-quick-links-strong: color-mix(
    in oklch,
    var(--le-overlay-base),
    transparent 20%
  );
  --le-bg-color-overlay-quick-links-subtle: color-mix(
    in oklch,
    var(--le-overlay-base),
    transparent 80%
  );
  --le-bg-color-overlay-yiyan: color-mix(in oklch, var(--le-overlay-base), transparent 80%);
  --le-bg-color-overlay-action-btns: color-mix(in oklch, var(--le-overlay-base), transparent 90%);
  --le-bg-color-overlay-action-btns-hover: color-mix(
    in oklch,
    var(--le-overlay-base),
    transparent 60%
  );
  --le-bg-color-overlay-dialog: color-mix(in oklch, var(--le-overlay-base), transparent 15%);
  --le-bg-color-overlay-dialog-secondary: color-mix(
    in oklch,
    var(--le-overlay-base),
    transparent 20%
  );
  --le-bg-color-overlay-dialog-menu: color-mix(in oklch, var(--le-overlay-base), transparent 30%);
  --clock-color: #ffffff;
  --clock-colorful-number: var(--el-color-primary-light-5);
  --clock-gradient-start: var(--el-color-primary-light-9);
  --clock-gradient-middle: var(--el-color-primary-light-7);
  --clock-gradient-end: var(--el-color-primary-light-5);
  --nt-shadow: 0 12px 32px rgb(0 0 0 / 0.14), 0 2px 6px rgb(0 0 0 / 0.08);
  --nt-bezier: cubic-bezier(0.65, 0.05, 0.1, 1);

  /* Authentic Settings tokens (settings.scss:5-133) */
  --settings-dialog-bg: var(--le-bg-color-overlay-dialog-secondary);
  --settings-aside-bg: color-mix(in oklch, var(--el-fill-color-dark), transparent 20%);
  --settings-items-bg: color-mix(in oklch, var(--el-bg-color), transparent 20%);
  --settings-group-bg: color-mix(in oklch, var(--el-fill-color-dark), transparent 30%);
  --settings-back-bg: color-mix(in oklch, var(--el-fill-color-blank), transparent 20%);
  --settings-option-bg: color-mix(in oklch, var(--el-bg-color-page), transparent 20%);
  --settings-option-active-bg: color-mix(
    in oklch,
    var(--el-color-primary-light-9),
    transparent 30%
  );
  --settings-menu-active-bg: color-mix(in oklch, var(--el-color-primary-light-9), transparent 30%);

  position: relative;
  aspect-ratio: 16 / 10;
  min-height: 480px;
  width: 100%;
  overflow: hidden;
  border-radius: 17px;
  color: var(--el-text-color-primary);
  user-select: none;
  isolation: isolate;
}

.ntp-screen--dark {
  --clock-color: var(--el-text-color-primary);
  --clock-colorful-number: var(--el-color-primary-light-3);
  --clock-gradient-start: var(--el-color-primary-dark-2);
  --clock-gradient-middle: var(--el-color-primary);
  --clock-gradient-end: var(--el-color-primary-light-3);
  --settings-aside-bg: color-mix(in oklch, var(--el-fill-color-lighter), transparent 20%);
}

.ntp-screen--colorful:not(.ntp-screen--monet) {
  --le-overlay-base: color-mix(
    in oklch,
    var(--el-bg-color-overlay) 100%,
    var(--el-color-primary) 30%
  );
}

.ntp-screen--monet.ntp-screen--colorful.ntp-screen--light {
  --le-overlay-base: color-mix(
    in oklch,
    var(--el-bg-color-overlay) 90%,
    var(--el-color-primary) 10%
  );
}

.ntp-screen--monet.ntp-screen--colorful.ntp-screen--dark {
  --le-overlay-base: color-mix(
    in oklch,
    var(--el-bg-color-overlay) 91%,
    var(--el-color-primary) 9%
  );
}

.ntp-screen--colorful {
  --settings-aside-bg: var(--le-bg-color-overlay-dialog-menu);
  --settings-items-bg: color-mix(in oklch, var(--el-color-primary-light-9), transparent 20%);
  --settings-group-bg: color-mix(in oklch, var(--el-color-primary-light-8), transparent 30%);
  --settings-back-bg: color-mix(in oklch, var(--el-color-primary-light-8), transparent 20%);
  --settings-option-bg: color-mix(in oklch, var(--el-color-primary-light-9), transparent 20%);
  --settings-option-active-bg: color-mix(
    in oklch,
    var(--el-color-primary-light-8),
    transparent 30%
  );
}

/* Real Wallpaper Background */
.ntp-bg {
  position: absolute;
  inset: -16px;
  z-index: 0;
  transform: scale(1.02);
  filter: blur(2px);
  transition:
    transform 260ms var(--nt-bezier),
    filter 260ms var(--nt-bezier);
}

.ntp-bg--focused {
  transform: scale(1.1);
  filter: blur(12px);
}

.ntp-bg__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.ntp-bg__vignette {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 42%, rgb(0 0 0 / 0.06) 0%, rgb(0 0 0 / 0.28) 100%),
    linear-gradient(180deg, rgb(0 0 0 / 0.14) 0%, transparent 26%, rgb(0 0 0 / 0.24) 100%);
  pointer-events: none;
}

.ntp-bg-fade-enter-active,
.ntp-bg-fade-leave-active {
  transition: opacity 450ms ease;
}

.ntp-bg-fade-enter-from,
.ntp-bg-fade-leave-to {
  opacity: 0;
}

/* Main Canvas */
.ntp-canvas {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 28px 24px 68px;
}

.ntp-canvas--dock {
  padding-bottom: 84px;
}

.ntp-canvas--settings {
  padding: 20px;
}

/* Faithful Clock (Clock.vue + clock.scss) */
.nt-clock {
  color: var(--clock-color);
  text-align: center;
  transition:
    transform 250ms cubic-bezier(0.5, 0, 0.5, 2),
    opacity 220ms ease;
}

.nt-clock:hover {
  transform: scale(1.06);
}

.nt-clock--dimmed {
  opacity: 0;
  pointer-events: none;
}

.nt-clock__row {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
  font-size: 50px;
  font-weight: 900;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  text-shadow:
    0 6px 13px rgb(0 0 0 / 0.3),
    1px 1px 2px rgb(0 0 0 / 0.12);
}

.nt-clock--giant .nt-clock__row {
  font-size: clamp(66px, 9.5vw, 114px);
  letter-spacing: -0.02em;
}

.nt-clock__time {
  display: inline-flex;
  align-items: baseline;
}

.nt-clock__colon {
  margin: 0 2px;
  animation: nt-twinkle 2s ease infinite;
}

@keyframes nt-twinkle {
  0%,
  100% {
    opacity: 0.52;
  }

  50% {
    opacity: 1;
  }
}

.nt-clock__colorful {
  color: var(--clock-colorful-number);
  transition: color 240ms ease;
}

.nt-clock--gradient .nt-clock__row {
  text-shadow: none;
  filter: drop-shadow(0 6px 13px rgb(0 0 0 / 0.28));
}

.nt-clock--gradient .nt-clock__time,
.nt-clock--gradient .nt-clock__second {
  color: transparent;
  background-image: linear-gradient(
    110deg,
    var(--clock-gradient-start),
    var(--clock-gradient-middle) 45%,
    var(--clock-gradient-end)
  );
  background-clip: text;
}

.nt-clock--gradient .nt-clock__colorful {
  color: inherit;
}

.nt-clock__side {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: 3px;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.1;
  text-align: left;
}

.nt-clock__date {
  margin-top: 6px;
  font-size: 13px;
  font-weight: 500;
  text-shadow:
    0 3px 6px rgb(0 0 0 / 0.3),
    1px 1px 2px rgb(0 0 0 / 0.12);
}

.nt-clock__date--giant {
  margin-top: 12px;
  font-size: 14px;
}

/* Faithful Search Box (search.scss) */
.nt-search {
  position: relative;
  display: flex;
  justify-content: center;
  width: 100%;
  margin-top: 14px;
}

.nt-search__form {
  --search-height: 44px;
  --search-width: min(300px, 78%);

  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: var(--search-width);
  height: var(--search-height);
  border-radius: var(--search-height);
  background-color: var(--le-bg-color-overlay-search);
  box-shadow: var(--nt-shadow);
  backdrop-filter: blur(10px) saturate(1.4) brightness(1.1);
  -webkit-backdrop-filter: blur(10px) saturate(1.4) brightness(1.1);
  transition:
    width 220ms var(--nt-bezier),
    background-color 180ms ease;
}

.nt-search__form:hover:not(.nt-search__form--focus) {
  --search-width: min(460px, 90%);

  background-color: var(--le-bg-color-overlay-search-hover);
}

.nt-search__form--focus {
  --search-width: min(460px, 90%);

  background-color: var(--le-bg-color-overlay-search-focus);
}

.nt-search__engine,
.nt-search__submit {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  margin: 5px;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 50%;
  opacity: 0;
  pointer-events: none;
  transition:
    opacity 180ms ease,
    background-color 180ms ease;
}

.nt-search__engine.is-visible,
.nt-search__submit.is-visible {
  opacity: 1;
  pointer-events: auto;
  cursor: pointer;
}

.nt-search__engine.is-visible:hover,
.nt-search__submit.is-visible:hover {
  background: rgb(255 255 255 / 0.72);
}

.ntp-screen--dark .nt-search__engine.is-visible:hover,
.ntp-screen--dark .nt-search__submit.is-visible:hover {
  background: rgb(255 255 255 / 0.14);
}

.nt-search__engine svg {
  width: 16px;
  height: 16px;
}

.nt-search__submit {
  color: var(--el-color-primary);
}

.nt-search__submit svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
}

.nt-search__input {
  flex: 1;
  min-width: 0;
  height: 100%;
  font-size: 14px;
  color: var(--el-text-color-primary);
  text-align: center;
  user-select: text;
  -webkit-user-select: text;
  background: transparent;
  border: 0;
  outline: none;
}

.nt-search__input::placeholder {
  color: var(--el-text-color-regular);
}

/* Faithful Search Suggestions (SearchSuggestionArea.vue) */
.nt-suggestions {
  position: absolute;
  top: 56px;
  z-index: 6;
  width: min(460px, 90%);
  overflow: hidden;
  border-radius: 20px;
  background-color: var(--le-bg-color-overlay-search);
  box-shadow: var(--nt-shadow);
  backdrop-filter: blur(26px) saturate(1.4) brightness(1.1);
  -webkit-backdrop-filter: blur(26px) saturate(1.4) brightness(1.1);
  animation: nt-pop 160ms var(--nt-bezier);
}

@keyframes nt-pop {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.nt-suggestions__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 33px;
  padding: 0 24px;
  font-size: 13px;
  color: var(--el-text-color-primary);
  cursor: pointer;
  transition:
    padding-left 180ms var(--nt-bezier),
    background-color 160ms ease;
}

.nt-suggestions__item--active {
  padding-left: 34px;
  background-color: var(--le-bg-color-overlay-search-subtle);
}

.nt-suggestions__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nt-suggestions__tag {
  flex: none;
  font-size: 12px;
  color: var(--el-text-color-regular);
}

/* Faithful Quick Links 2x5 Grid (quick-links.scss) */
.nt-quick-links {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 18px 16px;
  width: min(440px, 92%);
  margin-top: 28px;
  transition:
    opacity 180ms ease,
    transform 180ms ease;
}

.nt-quick-links--hidden {
  opacity: 0;
  pointer-events: none;
  transform: translateY(4px);
}

.nt-ql-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}

.nt-ql-icon-wrap {
  position: relative;
}

.nt-ql-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  color: var(--el-text-color-primary);
  background: var(--le-bg-color-overlay-quick-links);
  border: 1px solid rgb(255 255 255 / 0.16);
  border-radius: 50%;
  box-shadow: var(--nt-shadow);
  backdrop-filter: blur(10px) saturate(1.4) brightness(1.1);
  -webkit-backdrop-filter: blur(10px) saturate(1.4) brightness(1.1);
  transition:
    background-color 140ms ease,
    transform 160ms ease;
}

.nt-ql-item:hover .nt-ql-icon {
  background: var(--le-bg-color-overlay-quick-links-hover);
  transform: translateY(-2px);
}

.nt-site-svg {
  width: 24px;
  height: 24px;
  display: block;
}

.nt-ql-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 11px;
  font-weight: 700;
  color: #ffffff;
  border-radius: 6px;
}

.nt-ql-pin {
  position: absolute;
  right: 0;
  bottom: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--el-color-primary);
  background: var(--le-bg-color-overlay-quick-links-subtle);
  border-radius: 50%;
  backdrop-filter: blur(8px);
}

.nt-ql-pin svg {
  width: 10px;
  height: 10px;
  fill: currentColor;
}

.nt-ql-plus {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: var(--el-text-color-regular);
  stroke-width: 2;
  stroke-linecap: round;
}

.nt-ql-title {
  max-width: 72px;
  overflow: hidden;
  font-size: 12px;
  color: #ffffff;
  text-align: center;
  text-overflow: ellipsis;
  text-shadow:
    1px 1px 4px rgb(0 0 0 / 0.55),
    0 0 6px rgb(0 0 0 / 0.15);
  white-space: nowrap;
}

.nt-quick-links--dark-title .nt-ql-title {
  color: var(--el-text-color-primary);
  text-shadow: none;
}

/* Faithful macOS-style Launchpad Overlay (Launchpad.vue) */
.nt-launchpad {
  position: absolute;
  inset: 0;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 36px 32px 86px;
  background: rgb(0 0 0 / 0.34);
  backdrop-filter: blur(34px) saturate(1.5);
  -webkit-backdrop-filter: blur(34px) saturate(1.5);
}

.nt-launchpad-enter-active,
.nt-launchpad-leave-active {
  transition:
    opacity 260ms ease,
    transform 260ms ease;
}

.nt-launchpad-enter-from,
.nt-launchpad-leave-to {
  opacity: 0;
  transform: scale(1.04);
}

.nt-launchpad__search {
  display: flex;
  gap: 8px;
  align-items: center;
  width: min(260px, 76%);
  height: 36px;
  padding: 0 14px;
  margin-bottom: 32px;
  color: #ffffff;
  background: rgb(255 255 255 / 0.18);
  border: 1px solid rgb(255 255 255 / 0.32);
  border-radius: 18px;
  backdrop-filter: blur(10px);
}

.nt-launchpad__search svg {
  width: 15px;
  height: 15px;
  flex: none;
  fill: none;
  stroke: rgb(255 255 255 / 0.78);
  stroke-width: 2;
  stroke-linecap: round;
}

.nt-launchpad__search input {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: #ffffff;
  user-select: text;
  -webkit-user-select: text;
  background: transparent;
  border: 0;
  outline: none;
}

.nt-launchpad__search input::placeholder {
  color: rgb(255 255 255 / 0.62);
}

.nt-launchpad__grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px 12px;
  align-content: start;
  width: min(600px, 100%);
}

.nt-lp-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 10px 6px;
  cursor: pointer;
  border-radius: 16px;
  transition:
    transform 150ms ease,
    background-color 150ms ease;
}

.nt-lp-item:hover {
  background-color: rgb(255 255 255 / 0.12);
  transform: scale(1.06);
}

.nt-lp-item__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  background: rgb(255 255 255 / 0.16);
  border-radius: 16px;
  box-shadow: 0 6px 18px rgb(0 0 0 / 0.18);
}

.nt-lp-item__icon--add {
  color: rgb(255 255 255 / 0.85);
}

.nt-lp-item__icon--add svg {
  width: 26px;
  height: 26px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.nt-lp-svg {
  width: 34px;
  height: 34px;
}

.nt-lp-svg--white {
  color: #ffffff;
}

.nt-lp-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  font-size: 14px;
  font-weight: 700;
  color: #ffffff;
  border-radius: 10px;
}

.nt-lp-item__label {
  max-width: 82px;
  overflow: hidden;
  font-size: 12px;
  font-weight: 500;
  color: #ffffff;
  text-align: center;
  text-overflow: ellipsis;
  text-shadow: 0 1px 4px rgb(0 0 0 / 0.45);
  white-space: nowrap;
}

/* Faithful zero-lag Dock (exact Dock.vue CSS variable architecture) */
.nt-dock {
  --item-size: 40px;
  --gap-size: 5px;
  --dock-padding: 5px;
  --dock-radius: 15px;
  --dock-item-radius: 10px;
  --td: 0s;

  position: absolute;
  bottom: 18px;
  left: 50%;
  z-index: 6;
  display: flex;
  align-items: flex-end;
  max-width: 93%;
  height: calc(var(--item-size) + var(--dock-padding) * 2);
  padding: var(--dock-padding);
  background-color: var(--le-bg-color-overlay-quick-links);
  border: 1px solid rgb(255 255 255 / 0.18);
  border-radius: var(--dock-radius);
  box-shadow: 0 4px 12px rgb(0 0 0 / 0.16);
  backdrop-filter: blur(10px) saturate(1.2) brightness(1.1);
  -webkit-backdrop-filter: blur(10px) saturate(1.2) brightness(1.1);
  transform: translateX(-50%);
}

.nt-dock__item {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: calc(var(--scale, 1) * var(--item-size));
  height: calc(var(--scale, 1) * var(--item-size));
  padding: 0;
  color: var(--el-text-color-primary);
  cursor: pointer;
  background-color: var(--le-bg-color-overlay-quick-links-strong);
  border: 0;
  border-radius: calc(var(--scale, 1) * var(--dock-item-radius));
  transition:
    width var(--td, 0s),
    height var(--td, 0s),
    border-radius var(--td, 0s),
    background-color 150ms ease;
}

.nt-dock__item--launchpad.is-open {
  color: var(--el-color-primary);
}

.nt-dock__item--launchpad svg {
  width: 60%;
  height: 60%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
}

.nt-dock__svg {
  width: 68%;
  height: 68%;
  display: block;
}

.nt-dock__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 70%;
  height: 70%;
  font-size: 12px;
  font-weight: 700;
  color: #ffffff;
  border-radius: 7px;
}

.nt-dock__gap {
  width: calc(var(--scale, 1) * var(--gap-size));
  min-width: var(--gap-size);
  height: calc(var(--scale, 1) * var(--item-size));
  margin-bottom: calc((var(--scale, 1) - 1) * var(--item-size));
  transition:
    width var(--td, 0s),
    height var(--td, 0s),
    margin-bottom var(--td, 0s);
}

.nt-dock__sep {
  align-self: center;
  width: 1px;
  height: 60%;
  background-color: rgb(255 255 255 / 0.5);
}

/* Faithful Settings Dialog (exact SettingsPage + settings.scss layout) */
.nt-settings-dialog {
  display: grid;
  grid-template-rows: 46px minmax(0, 1fr);
  grid-template-columns: 184px minmax(0, 1fr);
  width: min(740px, 93%);
  height: min(440px, 88%);
  overflow: hidden;
  color: var(--el-text-color-primary);
  background-color: var(--settings-dialog-bg);
  border-radius: 20px;
  box-shadow: 0 0 18px 0 color-mix(in oklch, var(--el-bg-color-page), transparent 55%);
  backdrop-filter: blur(12px) saturate(1.4) brightness(1.08);
  -webkit-backdrop-filter: blur(12px) saturate(1.4) brightness(1.08);
  transition: background-color 180ms ease;
}

.nt-settings-aside {
  display: flex;
  flex-direction: column;
  grid-row: 1 / -1;
  grid-column: 1;
  min-width: 0;
  min-height: 0;
  padding: 10px;
  margin: 10px 0 10px 10px;
  overflow: hidden;
  background-color: var(--settings-aside-bg);
  border-radius: 15px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 0.08);
}

.nt-settings-logo {
  padding: 8px 8px 16px;
}

.nt-settings-menu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  scrollbar-width: none;
}

.nt-settings-menu::-webkit-scrollbar {
  display: none;
}

.nt-settings-menu__item {
  display: flex;
  gap: 9px;
  align-items: center;
  height: 30px;
  flex-shrink: 0;
  padding: 0 10px;
  font-size: 12px;
  color: var(--el-text-color-primary);
  border-radius: 10px;
}

.nt-settings-menu__item.is-active {
  font-weight: 500;
  color: var(--el-color-primary);
  background-color: var(--settings-menu-active-bg);
}

.nt-settings-menu__icon {
  width: 15px;
  height: 15px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nt-settings-header {
  display: flex;
  grid-row: 1;
  grid-column: 2;
  align-items: center;
  height: 46px;
  padding: 0 20px 0 22px;
}

.nt-settings-back {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 26px;
  margin-right: 14px;
  font-size: 18px;
  line-height: 1;
  color: var(--el-text-color-secondary);
  background-color: var(--settings-back-bg);
  border: 0;
  border-radius: 15px;
  box-shadow: 0 1px 6px rgb(0 0 0 / 0.08);
  opacity: 0.65;
}

.nt-settings-title {
  flex: 1;
  font-size: 15px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.nt-settings-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  font-size: 19px;
  line-height: 1;
  color: var(--el-text-color-secondary);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 50%;
  transition:
    background-color 150ms ease,
    color 150ms ease;
}

.nt-settings-close:hover {
  color: var(--el-text-color-primary);
  background: var(--settings-back-bg);
}

.nt-settings-main {
  grid-row: 2;
  grid-column: 2;
  min-width: 0;
  min-height: 0;
  padding: 0 18px 14px 22px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.nt-settings-page-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  padding: 12px;
  background-color: var(--settings-items-bg);
  border-radius: 15px;
}

.nt-settings-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  background-color: var(--settings-group-bg);
  border-radius: 10px;
}

.nt-settings-section__head strong {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.nt-mode-selector {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.nt-settings-option {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-items: center;
  justify-content: center;
  padding: 10px 6px;
  font-size: 12px;
  color: var(--el-text-color-regular);
  cursor: pointer;
  background-color: var(--settings-option-bg);
  border: 1.5px solid var(--el-border-color);
  border-radius: 10px;
  transition:
    border-color 150ms ease,
    background-color 150ms ease,
    color 150ms ease;
}

.nt-settings-option:hover {
  color: var(--el-color-primary);
  border-color: var(--el-color-primary-light-3);
}

.nt-settings-option[aria-pressed='true'] {
  color: var(--el-color-primary);
  background-color: var(--settings-option-active-bg);
  border-color: var(--el-color-primary);
}

.nt-settings-option svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.nt-settings-item {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
  min-height: 28px;
}

.nt-settings-item--wrap {
  flex-wrap: wrap;
}

.nt-settings-item.is-disabled {
  opacity: 0.48;
}

.nt-settings-label {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  font-size: 12.5px;
  color: var(--el-text-color-primary);
}

.nt-settings-note {
  flex-basis: 100%;
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--el-text-color-secondary);
}

.nt-settings-select {
  height: 28px;
  padding: 0 10px;
  font-size: 12px;
  color: var(--el-text-color-primary);
  cursor: pointer;
  background-color: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color);
  border-radius: 14px;
  outline: none;
}

.nt-primary-picker {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}

.nt-primary-picker__box {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 12px;
  font-size: 12px;
  color: var(--el-text-color-regular);
  background-color: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color);
  border-radius: 13px;
}

.nt-primary-picker__swatch {
  width: 24px;
  height: 24px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
}

.nt-settings-control-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 18px;
}

.nt-settings-item--span {
  grid-column: 1 / -1;
}

.nt-el-tag {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 0 7px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-light);
  border-radius: 4px;
}

.nt-el-tag--primary {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
  border-color: var(--el-color-primary-light-7);
}

/* Faithful Element Plus switch */
.nt-switch {
  position: relative;
  flex: none;
  width: 40px;
  height: 20px;
  padding: 2px;
  cursor: pointer;
  background: var(--el-border-color);
  border: 0;
  border-radius: 999px;
  transition: background-color 180ms ease;
}

.nt-switch.is-on {
  background: var(--el-color-primary);
}

.nt-switch__thumb {
  display: block;
  width: 16px;
  height: 16px;
  background: #ffffff;
  border-radius: 50%;
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.22);
  transition: transform 180ms ease;
}

.nt-switch.is-on .nt-switch__thumb {
  background: var(--le-on-primary);
  transform: translateX(20px);
}

/* Faithful YiYan (YiYan.vue) */
.nt-yiyan {
  position: absolute;
  bottom: 22px;
  left: 50%;
  z-index: 2;
  max-width: min(460px, 86%);
  padding: 10px 18px;
  font-size: 12px;
  color: rgb(255 255 255 / 0.88);
  text-align: center;
  text-shadow: 1px 1px 3px rgb(0 0 0 / 0.45);
  border-radius: 16px;
  transform: translateX(-50%);
  transition:
    background-color 180ms ease,
    backdrop-filter 180ms ease;
}

.nt-yiyan--dock {
  bottom: 76px;
}

.nt-yiyan:hover {
  background-color: var(--le-bg-color-overlay-yiyan);
  backdrop-filter: blur(10px) saturate(1.2) brightness(1.1);
}

.nt-yiyan__origin {
  margin-top: 4px;
  font-size: 12px;
  opacity: 0;
  transition: opacity 180ms ease;
}

.nt-yiyan:hover .nt-yiyan__origin {
  opacity: 0.9;
}

/* Faithful Action Pill (action-btn.scss) */
.nt-action-pill {
  position: absolute;
  right: 18px;
  bottom: 16px;
  z-index: 4;
  display: flex;
  flex-direction: row-reverse;
  gap: 2px;
  padding: 4px;
  color: rgb(255 255 255 / 0.82);
  background-color: var(--le-bg-color-overlay-action-btns);
  border-radius: 999px;
  backdrop-filter: blur(6px) saturate(1.4);
  transition:
    background-color 180ms ease,
    color 180ms ease;
}

.nt-action-pill--top {
  top: 16px;
  bottom: auto;
}

.nt-action-pill:hover {
  color: var(--el-text-color-regular);
  background-color: var(--le-bg-color-overlay-action-btns-hover);
}

.nt-action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  color: inherit;
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 50%;
  transition: color 160ms ease;
}

.nt-action-btn--static {
  cursor: default;
}

.nt-action-btn--settings:hover {
  color: var(--el-color-primary);
}

.nt-action-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 240ms ease;
}

.nt-action-btn--settings:hover svg {
  transform: rotate(90deg);
}

/* Understated Apple Controls Below Display */
.ntp-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 18px 28px;
  align-items: center;
  justify-content: center;
  margin-top: 28px;
}

.ntp-segmented {
  position: relative;
  display: inline-flex;
  gap: 2px;
  padding: 4px;
  background: var(--color-surface);
  border-radius: 999px;
  box-shadow: var(--shadow-pill);
}

.ntp-segmented__indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  z-index: 0;
  pointer-events: none;
  background: var(--color-pill-bg);
  border-radius: 999px;
  opacity: 0;
  will-change: transform, width;
}

.ntp-segmented__indicator.is-ready {
  opacity: 1;
}

.ntp-segmented__indicator.is-animated {
  transition:
    transform 320ms cubic-bezier(0.25, 0.1, 0.25, 1),
    width 320ms cubic-bezier(0.25, 0.1, 0.25, 1);
}

.ntp-segmented__btn {
  position: relative;
  z-index: 1;
  padding: 7px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--color-text-muted);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: 999px;
  transition: color 220ms ease;
}

.ntp-segmented__btn:hover {
  color: var(--color-text);
}

.ntp-segmented__btn.is-active {
  color: var(--color-pill-ink);
}

.ntp-segmented__btn.is-fallback-active {
  background: var(--color-pill-bg);
}

.ntp-appearance {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
  justify-content: center;
}

.ntp-dots {
  display: inline-flex;
  gap: 12px;
  align-items: center;
}

.ntp-dot {
  position: relative;
  width: 22px;
  height: 22px;
  padding: 0;
  cursor: pointer;
  border: 0;
  border-radius: 50%;
  box-shadow: inset 0 1px 2px rgb(0 0 0 / 0.22);
  transition: transform 160ms ease;
}

.ntp-dot:hover {
  transform: scale(1.08);
}

.ntp-dot[aria-checked='true']::after {
  position: absolute;
  inset: -4px;
  content: '';
  border: 2px solid var(--color-link);
  border-radius: 50%;
}

.ntp-dot-caption {
  min-width: 60px;
  margin-left: 2px;
  font-size: 13px;
  color: var(--color-text-muted);
}

.ntp-divider {
  width: 1px;
  height: 18px;
  background: var(--color-hairline);
}

.ntp-monet-toggle {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 6px 14px;
  font-size: 13px;
  color: var(--color-text);
  cursor: pointer;
  background: var(--color-surface);
  border: 0;
  border-radius: 999px;
  box-shadow: var(--shadow-pill);
  transition: opacity 160ms ease;
}

.ntp-monet-toggle:hover {
  opacity: 0.88;
}

.ntp-monet-swatch {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  box-shadow: 0 0 0 1px rgb(0 0 0 / 0.12);
  transition: background-color 240ms ease;
}

.ntp-monet-state {
  font-size: 12px;
  color: var(--color-text-muted);
}

@media (width <= 760px) {
  .ntp-display {
    padding: 6px;
    border-radius: 20px;
  }

  .ntp-screen {
    aspect-ratio: auto;
    min-height: 460px;
    border-radius: 14px;
  }

  .nt-quick-links {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 14px 10px;
  }

  .nt-quick-links > :nth-child(n + 9) {
    display: none;
  }

  .nt-launchpad__grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .nt-settings-dialog {
    grid-template-columns: 1fr;
    height: 400px;
  }

  .nt-settings-aside {
    display: none;
  }

  .nt-settings-header,
  .nt-settings-main {
    grid-column: 1;
  }

  .nt-settings-control-grid {
    grid-template-columns: 1fr;
  }

  .nt-dock {
    max-width: calc(100% - 20px);
    overflow-x: auto;
  }

  .ntp-segmented {
    max-width: 100%;
    overflow-x: auto;
  }

  .ntp-segmented__btn {
    padding: 7px 12px;
    white-space: nowrap;
  }

  .ntp-divider {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ntp-segmented__indicator.is-animated {
    transition: none;
  }
}
</style>
