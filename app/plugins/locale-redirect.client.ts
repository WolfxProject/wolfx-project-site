import { publicPath, unlocalize } from '~~/shared/site-routes'

export default defineNuxtPlugin((nuxtApp) => {
  const locale = readLocalePreference()
  if (!locale || nuxtApp.payload.error)
    return

  const { pathname, search, hash } = window.location
  if (unlocalize(pathname) !== pathname)
    return

  const target = publicPath(pathname, locale)
  if (target !== pathname)
    window.location.replace(`${target}${search}${hash}`)
})
