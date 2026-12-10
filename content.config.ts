import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

export default defineContentConfig({
  collections: {
    pages: defineCollection({
      type: 'page',
      source: '**/*.md',
      schema: z.object({
        locale: z.enum(['ja', 'zh', 'en']),
        layout: z.enum(['landing', 'docs', 'legal', 'mc']),
        description: z.string(),
        updated: z.string().optional(),
        source: z.string().optional(),
      }),
    }),
  },
})
