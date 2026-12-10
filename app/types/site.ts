import type { Collections } from '@nuxt/content'

export type WolfxContentPage = Collections['pages']
export type { WolfxLocale } from '~~/shared/site-routes'
export type TocLink = NonNullable<WolfxContentPage['body']['toc']>['links'][number]
