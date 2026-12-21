const STORAGE_KEY = 'vueuse-color-scheme'

const isDark = ref(false)
let initialized = false

function readSystemDark() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

function resolveInitialDark() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'dark') return true
    if (stored === 'light') return false
  } catch {
    // Ignore storage access restrictions
  }
  return readSystemDark()
}

function applyDarkClass(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
}

function setDark(next: boolean) {
  isDark.value = next
  if (typeof document !== 'undefined') {
    applyDarkClass(next)
  }
  try {
    localStorage.setItem(STORAGE_KEY, next === readSystemDark() ? 'auto' : next ? 'dark' : 'light')
  } catch {
    // Ignore storage access restrictions
  }
}

export function useDarkMode() {
  onMounted(() => {
    if (!initialized) {
      initialized = true
      const initial = resolveInitialDark()
      isDark.value = initial
      applyDarkClass(initial)

      const media = window.matchMedia('(prefers-color-scheme: dark)')
      media.addEventListener('change', (e) => {
        try {
          const stored = localStorage.getItem(STORAGE_KEY)
          if (!stored || stored === 'auto') {
            isDark.value = e.matches
            applyDarkClass(e.matches)
          }
        } catch {
          isDark.value = e.matches
          applyDarkClass(e.matches)
        }
      })
    }
  })

  return {
    isDark: readonly(isDark),
    toggleDark: () => setDark(!isDark.value),
  }
}
