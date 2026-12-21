<script setup lang="ts">
import { useRoute } from 'vue-router'

import { useTranslation } from '@/composables/useI18n'

const { t } = useTranslation()
const route = useRoute()

const isVisible = ref(false)
const SHOW_THRESHOLD = 360

function updateVisibility() {
  if (typeof window === 'undefined') return
  isVisible.value = window.scrollY > SHOW_THRESHOLD
}

function scrollToTop() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({
    top: 0,
    behavior: reduceMotion ? 'auto' : 'smooth',
  })
}

watch(
  () => route.path,
  () => {
    nextTick(updateVisibility)
  },
)

onMounted(() => {
  updateVisibility()
  window.addEventListener('scroll', updateVisibility, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateVisibility)
})
</script>

<template>
  <Transition name="back-to-top">
    <button
      v-show="isVisible"
      class="back-to-top"
      type="button"
      :aria-label="t('nav.backToTop')"
      :title="t('nav.backToTop')"
      @click="scrollToTop"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m18 15-6-6-6 6" />
      </svg>
    </button>
  </Transition>
</template>

<style scoped>
.back-to-top {
  position: fixed;
  right: clamp(18px, 3vw, 32px);
  bottom: clamp(18px, 3vw, 32px);
  z-index: 25;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  color: var(--color-text-muted);
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  background: var(--color-nav-bg);
  border: 1px solid var(--color-hairline);
  border-radius: 50%;
  box-shadow: var(--shadow-card);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  transition:
    color 180ms ease,
    background-color 180ms ease,
    border-color 180ms ease,
    box-shadow 200ms ease,
    transform 200ms cubic-bezier(0.25, 0.1, 0.25, 1);
}

.back-to-top:hover {
  color: var(--color-text);
  background: var(--color-surface);
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-lift);
  transform: translateY(-2px);
}

.back-to-top:active {
  transform: translateY(0) scale(0.96);
}

.back-to-top svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.back-to-top-enter-active,
.back-to-top-leave-active {
  transition:
    opacity 220ms cubic-bezier(0.25, 0.1, 0.25, 1),
    transform 220ms cubic-bezier(0.25, 0.1, 0.25, 1);
}

.back-to-top-enter-from,
.back-to-top-leave-to {
  opacity: 0;
  transform: translateY(10px) scale(0.94);
}

@media (width <= 560px) {
  .back-to-top {
    width: 40px;
    height: 40px;
  }

  .back-to-top svg {
    width: 18px;
    height: 18px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .back-to-top,
  .back-to-top-enter-active,
  .back-to-top-leave-active {
    transition: none;
  }
}
</style>
