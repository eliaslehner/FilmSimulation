import type { MetadataRoute } from 'next'

import { hasOperatorDetails, siteUrl as BASE_URL } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  if (!BASE_URL) return []
  const pages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ]
  if (hasOperatorDetails) {
    pages.push({
      url: `${BASE_URL}/imprint`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    })
  }
  return pages
}
