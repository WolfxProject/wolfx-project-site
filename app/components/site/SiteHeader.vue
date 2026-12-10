<script setup lang="ts">
const { sitePath, tr } = useSiteContext()
const navigation = computed(() => [
  { label: tr('nav.home'), to: sitePath('/') },
  { label: tr('nav.projects'), to: sitePath('/projects') },
  { label: tr('nav.docs'), to: sitePath('/docs/open-api') },
  { label: tr('nav.donate'), to: sitePath('/donate') },
])
</script>

<template>
  <header class="site-header">
    <a
      href="#main-content"
      class="skip-link"
      tabindex="0"
    >{{ tr('nav.skipToContent') }}</a>
    <div class="site-header__inner site-container">
      <NuxtLink
        :to="sitePath('/')"
        class="brand"
        aria-label="Wolfx Project"
      >
        <img
          src="/images/logo-96.webp"
          alt=""
          width="32"
          height="32"
        >
        <span>Wolfx Project</span>
      </NuxtLink>

      <nav
        class="desktop-nav"
        :aria-label="tr('nav.menu')"
      >
        <NuxtLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
        >
          {{ item.label }}
        </NuxtLink>
        <NuxtLink
          to="https://github.com/WolfxProject"
          external
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ tr('nav.github') }}
          <UIcon name="i-lucide-arrow-up-right" />
        </NuxtLink>
      </nav>

      <div class="header-actions">
        <DocsSearch />
        <ThemeSwitcher />
        <LanguageSwitcher />
        <MobileNavigation :navigation="navigation" />
      </div>
    </div>
  </header>
</template>
