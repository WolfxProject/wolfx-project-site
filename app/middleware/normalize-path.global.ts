import { publicPath, unlocalize } from '~~/shared/site-routes'

export default defineNuxtRouteMiddleware((to) => {
  // Directory-based static servers append a slash. Normalize before hydration:
  // a catch-all route otherwise gains an extra empty slug segment, changing
  // NuxtLink active classes, document pagination, and client-side SEO URLs.
  const path = to.path.replace(/\/+$/, '') || '/'

  // Finish direct-entry redirects before hydrating the original language.
  if (import.meta.client && useNuxtApp().isHydrating && !useError().value && unlocalize(path) === path) {
    const locale = readLocalePreference()
    const target = locale && publicPath(path, locale)
    if (target && target !== path) {
      // The prerendered route does not yet include the visitor's query or fragment.
      const { search, hash } = useRequestURL()
      return navigateTo(target + search + hash, { external: true, replace: true })
    }
  }

  if (path !== to.path)
    return navigateTo({ path, query: to.query, hash: to.hash }, { replace: true })
})
