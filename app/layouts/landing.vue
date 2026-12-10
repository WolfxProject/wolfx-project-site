<script setup lang="ts">
import type { WolfxContentPage } from '~/types/site'

defineProps<{
  page: WolfxContentPage
}>()
</script>

<template>
  <div class="site-shell landing-layout">
    <SiteHeader />
    <main
      id="main-content"
      tabindex="-1"
    >
      <slot />
    </main>
    <SiteFooter />
    <BackToTop />
  </div>
</template>
