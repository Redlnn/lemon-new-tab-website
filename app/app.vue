<script setup lang="ts">
import { useRoute } from 'vue-router'

import BackToTop from '@/components/BackToTop.vue'
import GlobalNav from '@/components/GlobalNav.vue'

const route = useRoute()
const showNavBg = ref(false)

function handleScroll() {
  showNavBg.value = window.scrollY > (route.path.endsWith('/') ? 12 : 0)
}

watch(
  () => route.path,
  () => {
    if (typeof window !== 'undefined') handleScroll()
  },
)

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <global-nav v-if="route.path !== '/'" :showBg="showNavBg" />
  <router-view />
  <back-to-top v-if="route.path !== '/'" />
</template>
