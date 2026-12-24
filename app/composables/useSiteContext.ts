import type { WolfxLocale } from '~~/shared/site-routes'
import { isMcPath, publicPath, unlocalize } from '~~/shared/site-routes'

export function useSiteContext() {
  const route = useRoute()
  const { t } = useI18n()
  const basePath = computed(() => unlocalize(route.path))
  const isWolfxMc = computed(() => isMcPath(basePath.value))

  const displayLocale = computed<WolfxLocale>(() => {
    const prefix = route.path.split('/')[1]
    if (prefix === 'ja' || prefix === 'zh' || prefix === 'en')
      return prefix
    return isWolfxMc.value ? 'zh' : 'ja'
  })

  function sitePath(path: string) {
    return publicPath(path, displayLocale.value, route.path === '/zh' || route.path.startsWith('/zh/'))
  }

  function tr(key: string, values: Record<string, string | number> = {}) {
    return t(key, values, { locale: displayLocale.value })
  }

  return {
    basePath,
    displayLocale,
    isWolfxMc,
    sitePath,
    tr,
  }
}
