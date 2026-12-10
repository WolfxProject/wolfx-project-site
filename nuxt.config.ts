import { publicPath, siteLocales } from './shared/site-routes'

const siteUrl = 'https://wolfx.jp'

const mainContentRoutes = [
  '/',
  '/projects',
  '/donate',
  '/docs/open-api',
  '/docs/websocket',
  '/docs/seisjs-api',
  '/legal/privacy',
  '/legal/terms',
]

const wolfxMcRouteFamilies = ['/mc', '/mc/rules', '/mc/join', '/mc/vote']

const routeFamilies = [...mainContentRoutes, ...wolfxMcRouteFamilies]
const sitemaps = Object.fromEntries(siteLocales.map(({ code, language }) => [
  language,
  {
    urls: routeFamilies.map(path => ({
      loc: publicPath(path, code),
      alternatives: [
        { hreflang: 'x-default', href: path },
        ...siteLocales.map(locale => ({ hreflang: locale.code === 'zh' ? locale.language : locale.code, href: publicPath(path, locale.code) })),
      ],
    })),
  },
]))
const prerenderRoutes = [
  ...routeFamilies.flatMap(path => siteLocales.map(locale => publicPath(path, locale.code))),
  ...wolfxMcRouteFamilies.map(path => `/zh${path}`),
]

export default defineNuxtConfig({
  modules: [
    '@nuxt/content',
    '@nuxt/ui',
    '@nuxtjs/i18n',
    '@nuxtjs/sitemap',
    '@nuxt/eslint',
  ],
  $development: {
    devtools: { enabled: true },
  },
  components: [
    { path: '~/components', pathPrefix: false },
  ],
  devtools: { enabled: false },
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', media: '(prefers-color-scheme: light)', content: '#faf9fb' },
        { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#161923' },
      ],
      link: [
        { rel: 'icon', href: '/images/favicon.ico', sizes: 'any' },
      ],
    },
  },
  css: ['~/assets/css/main.css'],
  site: {
    url: siteUrl,
    name: 'Wolfx Project',
  },
  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
    storageKey: 'wolfx-color-mode',
  },
  content: {
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
      },
    },
  },
  ui: {
    fonts: false,
  },
  routeRules: {
    '/404.html': { noScripts: true },
  },
  experimental: {
    prerenderErrorPages: [404],
  },
  compatibilityDate: '2026-08-04',
  nitro: {
    // Workers Builds sets WORKERS_CI, which otherwise selects the Nitro SSR Worker.
    preset: 'static',
    esbuild: {
      options: { target: 'node22' },
    },
    prerender: {
      crawlLinks: true,
      routes: [...prerenderRoutes, '/404.html'],
      ignore: ['/sitemap.xml', '/__site-config__/debug.json', '/__sitemap__/debug.json'],
      failOnError: true,
    },
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  eslint: {
    config: {
      stylistic: true,
    },
  },
  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'ja',
    strategy: 'prefix_except_default',
    detectBrowserLanguage: false,
    langDir: 'locales',
    locales: [...siteLocales],
  },
  icon: {
    provider: 'none',
    fallbackToApi: false,
    clientBundle: {
      scan: { globInclude: ['app/**/*.{vue,ts}', 'content/**/*.md'] },
    },
  },
  sitemap: {
    autoI18n: false,
    sitemaps,
    excludeAppSources: true,
    zeroRuntime: true,
  },
})
