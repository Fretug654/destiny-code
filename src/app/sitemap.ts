import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/siteUrl';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: '2026-12-19',
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/methodology`,
      lastModified: '2026-12-19',
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: '2026-12-19',
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: '2026-12-19',
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];
}