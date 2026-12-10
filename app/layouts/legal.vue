<script setup lang="ts">
import type { WolfxContentPage } from '~/types/site'

const props = defineProps<{
  page: WolfxContentPage
}>()

const tocLinks = computed(() => props.page.body.toc?.links ?? [])
</script>

<template>
  <div class="site-shell legal-layout">
    <SiteHeader />
    <div class="legal-grid">
      <main
        id="main-content"
        class="legal-main"
        tabindex="-1"
      >
        <header class="document-header legal-header">
          <h1>{{ page.title }}</h1>
          <p
            v-if="page.updated"
            class="legal-updated"
          >
            {{ $t('docs.updated') }}: <time :datetime="page.updated">{{ page.updated }}</time>
          </p>
        </header>
        <DocsToc
          compact
          :links="tocLinks"
        />
        <article class="prose-document legal-document">
          <slot />
        </article>
      </main>
      <aside class="docs-toc-wrap legal-toc-wrap">
        <DocsToc :links="tocLinks" />
      </aside>
    </div>
    <SiteFooter />
    <BackToTop />
  </div>
</template>
