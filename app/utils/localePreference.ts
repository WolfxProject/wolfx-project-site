import type { WolfxLocale } from '~/types/site'

const localeStorageKey = 'wolfx-locale'

export function readLocalePreference(): WolfxLocale | undefined {
  try {
    const value = localStorage.getItem(localeStorageKey)
    if (value === 'ja' || value === 'zh' || value === 'en')
      return value
  }
  catch {
    return undefined
  }
}

export function writeLocalePreference(locale: WolfxLocale) {
  try {
    localStorage.setItem(localeStorageKey, locale)
  }
  catch {
    // Language navigation must still work when storage is unavailable.
  }
}
