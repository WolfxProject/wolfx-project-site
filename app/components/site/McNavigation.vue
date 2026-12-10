<script setup lang="ts">
const { basePath, sitePath, tr } = useSiteContext()

const links = computed(() => [
  { label: tr('mc.overview'), to: sitePath('/mc'), path: '/mc' },
  { label: tr('mc.rules'), to: sitePath('/mc/rules'), path: '/mc/rules' },
  { label: tr('mc.join'), to: sitePath('/mc/join'), path: '/mc/join' },
  { label: tr('mc.vote'), to: sitePath('/mc/vote'), path: '/mc/vote' },
])
</script>

<template>
  <div class="mc-navigation">
    <div class="site-container mc-navigation__inner">
      <NuxtLink
        class="mc-navigation__brand"
        :to="sitePath('/mc')"
      >
        <span aria-hidden="true">🐾</span>
        Wolfx Survival
      </NuxtLink>
      <nav :aria-label="tr('mc.navigation')">
        <NuxtLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          :aria-current="basePath === link.path ? 'page' : undefined"
        >{{ link.label }}</NuxtLink>
      </nav>
    </div>
  </div>
</template>
