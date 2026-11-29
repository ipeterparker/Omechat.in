import type { MetadataRoute } from 'next'
import { GUIDES } from '@/lib/guides'
import { PAGES, SITE_URL } from '@/lib/seo'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date('2026-11-28')
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    ...PAGES.map((p) => ({ url: `${SITE_URL}/${p.slug}`, lastModified: p.slug === 'omegle-alternative' ? new Date('2026-11-29') : now, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: new Date('2026-11-29'), changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...['about', 'contact', 'guides', 'safety', 'faq', 'guidelines', 'privacy', 'terms'].map((s) => ({ url: `${SITE_URL}/${s}`, lastModified: now, changeFrequency: 'yearly' as const, priority: 0.3 })),
  ]
}
