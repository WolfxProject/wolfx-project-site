export const siteLocales = [
  { code: 'ja', language: 'ja-JP', name: '日本語', file: 'ja.json' },
  { code: 'zh', language: 'zh-CN', name: '简体中文', file: 'zh.json' },
  { code: 'en', language: 'en-US', name: 'English', file: 'en.json' },
] as const

export type WolfxLocale = typeof siteLocales[number]['code']

export function unlocalize(path: string) {
  return path.replace(/^\/(?:ja|zh|en)(?=\/|$)/, '') || '/'
}

export function isMcPath(path: string) {
  return path === '/mc' || path.startsWith('/mc/')
}

// Accept a site-relative path without a locale prefix.
export function publicPath(path: string, locale: WolfxLocale, explicitChinese = false) {
  const defaultLocale = isMcPath(path) ? 'zh' : 'ja'
  if (locale === defaultLocale && !(explicitChinese && locale === 'zh'))
    return path
  return path === '/' ? `/${locale}` : `/${locale}${path}`
}
