<script setup lang="ts">
import { publicPath, siteLocales } from '~~/shared/site-routes'

definePageMeta({
  layout: false,
  validate: route => !/^\/ja(?:\/|$)/.test(route.path) || /^\/ja\/mc(?:\/|$)/.test(route.path),
})

const siteOrigin = 'https://wolfx.jp'
const { locale, loadLocaleMessages } = useI18n()
const { basePath, displayLocale, isWolfxMc } = useSiteContext()

if (isWolfxMc.value && displayLocale.value !== locale.value)
  await loadLocaleMessages(displayLocale.value)

const requestedPath = computed(() => `/${displayLocale.value}${basePath.value === '/' ? '' : basePath.value}`)
const { data: contentPage, error } = await useAsyncData(
  () => `content-page:${requestedPath.value}`,
  () => queryCollection('pages').path(requestedPath.value).first(),
)

if (error.value)
  throw createError({ statusCode: 500, statusMessage: 'Unable to load page', cause: error.value, fatal: true })
if (!contentPage.value)
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const page = computed(() => contentPage.value!)
const siteName = computed(() => isWolfxMc.value ? 'Wolfx Survival' : 'Wolfx Project')
const canonical = computed(() => new URL(publicPath(basePath.value, displayLocale.value), siteOrigin).toString())
const pageTitle = computed(() => page.value.title.toLocaleLowerCase().includes(siteName.value.toLocaleLowerCase())
  ? page.value.title
  : `${page.value.title} · ${siteName.value}`)
const pageLanguage = computed(() => siteLocales.find(item => item.code === page.value.locale)!.language)
const alternateLinks = computed(() => [
  ...siteLocales.map(({ code, language }) => ({
    rel: 'alternate' as const,
    hreflang: code === 'zh' ? language : code,
    href: new URL(publicPath(basePath.value, code), siteOrigin).href,
  })),
  { rel: 'alternate' as const, hreflang: 'x-default', href: new URL(basePath.value, siteOrigin).href },
])

const structuredData = computed(() => {
  const common = {
    '@context': 'https://schema.org',
    'name': page.value.title,
    'description': page.value.description,
    'url': canonical.value,
    'inLanguage': pageLanguage.value,
    'publisher': {
      '@type': 'Organization',
      'name': 'Wolfx Project',
      'url': siteOrigin,
    },
  }
  if (page.value.layout === 'docs') {
    return {
      ...common,
      '@type': 'TechArticle',
      'headline': page.value.title,
      'dateModified': page.value.updated,
    }
  }
  if (page.value.layout === 'mc') {
    return {
      ...common,
      '@type': basePath.value === '/mc' ? 'WebSite' : 'WebPage',
      'dateModified': page.value.updated,
    }
  }
  if (page.value.layout === 'legal')
    return { ...common, '@type': 'WebPage', 'dateModified': page.value.updated }
  if (page.value.path.endsWith('/projects'))
    return { ...common, '@type': 'CollectionPage' }
  return { ...common, '@type': page.value.path.endsWith('/donate') ? 'WebPage' : 'WebSite' }
})

useSeoMeta({
  title: pageTitle,
  description: () => page.value.description,
  ogTitle: pageTitle,
  ogDescription: () => page.value.description,
  ogType: 'website',
  ogUrl: canonical,
  ogLocale: () => pageLanguage.value.replace('-', '_'),
  ogSiteName: siteName,
  ogImage: `${siteOrigin}/images/logo.png`,
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: () => page.value.description,
  twitterImage: `${siteOrigin}/images/logo.png`,
})

useHead(() => ({
  htmlAttrs: {
    'lang': pageLanguage.value,
    'data-site': isWolfxMc.value ? 'wolfxmc' : 'main',
  },
  link: [
    { rel: 'canonical', href: canonical.value },
    ...alternateLinks.value,
  ],
  script: [
    {
      type: 'application/ld+json',
      textContent: JSON.stringify(structuredData.value).replaceAll('<', '\\u003c'),
    },
  ],
}))
</script>

<template>
  <NuxtLayout
    :name="page.layout"
    :page="page"
  >
    <ContentRenderer
      :value="page"
      class="content-body markdown-content"
      :class="{
        'landing-content': page.layout === 'landing',
        'mc-content': page.layout === 'mc',
      }"
    />
  </NuxtLayout>
</template>
