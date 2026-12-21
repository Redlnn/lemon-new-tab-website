<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { useRouter } from 'vue-router'

import { useTranslation } from '@/composables/useI18n'

const { t } = useTranslation()
const router = useRouter()

useHead({ title: computed(() => t('title.notfound')) })
</script>

<template>
  <main class="not-found">
    <p class="not-found__code">404</p>
    <h1>{{ t('notFound.title') }}</h1>
    <button class="not-found__back" type="button" @click="router.back()">
      {{ t('notFound.back') }}
    </button>
  </main>
</template>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100dvh;
  padding: 80px 24px;
  text-align: center;
  user-select: none;
  -webkit-user-select: none;
}

.not-found__code {
  margin: 0;
  font-size: clamp(72px, 16vw, 156px);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 0.9;
  color: var(--color-accent);
}

.not-found h1 {
  margin: 24px 0 0;
  font-size: clamp(22px, 3.6vw, 32px);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.not-found__back {
  min-height: 44px;
  padding: 0 26px;
  margin-top: 28px;
  font-size: 15px;
  font-weight: 500;
  color: #1d1d1f;
  cursor: pointer;
  background: var(--color-accent);
  border: 0;
  border-radius: 999px;
  transition:
    background-color 180ms ease,
    transform 180ms ease,
    box-shadow 180ms ease;
}

.not-found__back:hover {
  background: var(--color-accent-hover);
  box-shadow: 0 12px 26px -10px rgb(245 184 0 / 0.45);
  transform: scale(1.015);
}
</style>
